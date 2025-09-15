import { prisma } from "../config/database.config";
import { BadRequestException } from "../utils/appError";
import { UserUtils, UserCreateInput, UserUpdateInput, userSelectBasic, userSelectProfile } from "../models/user.model";

export const getCurrentUserService = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: userSelectProfile,
  });

  if (!user) {
    throw new BadRequestException("User not found");
  }

  return {
    user,
  };
};

// Example service for creating a user
export const createUserService = async (data: UserCreateInput) => {
  const existingUser = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (existingUser) {
    throw new BadRequestException("User with this email already exists");
  }

  // Hash password if provided
  const userData = { ...data };
  if (userData.password) {
    userData.password = await UserUtils.hashPassword(userData.password);
  }

  const user = await prisma.user.create({
    data: userData,
    select: userSelectBasic,
  });

  return { user };
};

// Example service for updating a user
export const updateUserService = async (
  userId: string,
  data: UserUpdateInput
) => {
  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      ...data,
      lastLogin: data.lastLogin || new Date(), // Update last login if provided
    },
    select: userSelectProfile,
  });

  return { user };
};

// Get user by email (for authentication)
export const getUserByEmailService = async (email: string) => {
  const user = await prisma.user.findUnique({
    where: { email },
    // Include password for authentication
  });

  return user;
};

// Get user public profile
export const getUserPublicProfileService = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      profilePicture: true,
      bio: true,
      jobTitle: true,
      company: true,
      website: true,
      createdAt: true,
    },
  });

  if (!user) {
    throw new BadRequestException("User not found");
  }

  return {
    user: {
      ...user,
      fullName: UserUtils.getFullName(user as any),
      initials: UserUtils.getInitials(user as any),
    },
  };
};

// Update user password
export const updateUserPasswordService = async (
  userId: string,
  newPassword: string
) => {
  const hashedPassword = await UserUtils.hashPassword(newPassword);
  
  await prisma.user.update({
    where: { id: userId },
    data: {
      password: hashedPassword,
      passwordResetToken: null, // Clear reset token
      passwordResetExpires: null,
    },
  });

  return { success: true };
};
