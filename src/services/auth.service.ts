import { prisma } from "../config/database.config";
import { UserUtils, UserWithoutPassword, UserRegisterInput } from "../models/user.model";
import { ProviderEnum } from "../enums/account-provider.enum";
import {
  BadRequestException,
  NotFoundException,
  UnauthorizedException,
} from "../utils/appError";

// Simplified OAuth/social login service
export const loginOrCreateUserService = async (data: {
  provider: string;
  providerId: string;
  email: string;
  firstName: string;
  lastName: string;
  profilePicture?: string;
}) => {
  const { providerId, provider, email, firstName, lastName, profilePicture } = data;

  try {
    let user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      // Create a new user if it doesn't exist
      user = await prisma.user.create({
        data: {
          email,
          firstName,
          lastName,
          profilePicture: profilePicture || null,
          isEmailVerified: true, // Social login emails are pre-verified
          // Store the social provider ID in the appropriate field
          ...(provider === 'google' && { googleId: providerId }),
          ...(provider === 'facebook' && { facebookId: providerId }),
          ...(provider === 'github' && { githubId: providerId }),
        },
      });
    } else {
      // Update last login for existing user
      user = await prisma.user.update({
        where: { id: user.id },
        data: { lastLogin: new Date() },
      });
    }

    return { user: UserUtils.omitPassword(user) };
  } catch (error) {
    console.error("Social login failed:", error);
    throw error;
  }
};

// Register new user with email/password
export const registerUserService = async (userData: UserRegisterInput) => {
  const { email, firstName, lastName, password, phone } = userData;

  // Check if user already exists
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    throw new BadRequestException("User with this email already exists");
  }

  // Hash password
  const hashedPassword = await UserUtils.hashPassword(password);

  // Create user
  const user = await prisma.user.create({
    data: {
      email,
      firstName,
      lastName,
      password: hashedPassword,
      phone,
    },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      phone: true,
      isActive: true,
      role: true,
      createdAt: true,
    },
  });

  return {
    user: {
      ...user,
      fullName: UserUtils.getFullName(user as any),
    },
  };
};

// Verify user credentials for login
export const verifyUserService = async ({
  email,
  password,
}: {
  email: string;
  password: string;
}): Promise<UserWithoutPassword> => {
  // Find user by email (include password for comparison)
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    throw new NotFoundException("Invalid email or password");
  }

  if (!user.password) {
    throw new UnauthorizedException("Please use social login for this account");
  }

  if (!user.isActive) {
    throw new UnauthorizedException("Account is deactivated");
  }

  // Compare password
  const isMatch = await UserUtils.comparePassword(password, user.password);
  if (!isMatch) {
    throw new UnauthorizedException("Invalid email or password");
  }

  // Update last login
  await prisma.user.update({
    where: { id: user.id },
    data: { lastLogin: new Date() },
  });

  return UserUtils.omitPassword(user);
};
