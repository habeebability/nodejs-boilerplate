import { User } from '@prisma/client';
import { compareValue, hashValue } from '../utils/bcrypt';

// Export Prisma-generated User type
export type { User } from '@prisma/client';

// Create custom types based on Prisma User model
export type UserWithoutPassword = Omit<User, 'password' | 'passwordResetToken' | 'emailVerificationToken'>;
export type UserWithoutSensitiveInfo = Omit<User, 'password' | 'passwordResetToken' | 'passwordResetExpires' | 'emailVerificationToken' | 'googleId' | 'facebookId' | 'githubId'>;

export type UserCreateInput = {
  firstName: string;
  lastName: string;
  email: string;
  password?: string;
  profilePicture?: string;
  phone?: string;
  bio?: string;
  role?: string;
};

export type UserUpdateInput = {
  firstName?: string;
  lastName?: string;
  profilePicture?: string;
  bio?: string;
  phone?: string;
  dateOfBirth?: Date;
  timezone?: string;
  language?: string;
  theme?: string;
  jobTitle?: string;
  company?: string;
  website?: string;
  street?: string;
  city?: string;
  state?: string;
  country?: string;
  zipCode?: string;
  lastLogin?: Date;
};

export type UserLoginInput = {
  email: string;
  password: string;
};

export type UserRegisterInput = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone?: string;
};

// User-related utility functions
export class UserUtils {
  static async hashPassword(password: string): Promise<string> {
    return hashValue(password);
  }

  static async comparePassword(inputPassword: string, hashedPassword: string): Promise<boolean> {
    return compareValue(inputPassword, hashedPassword);
  }

  static omitPassword(user: User): UserWithoutPassword {
    const { password, passwordResetToken, emailVerificationToken, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  static omitSensitiveFields(user: User): UserWithoutSensitiveInfo {
    const {
      password,
      passwordResetToken,
      passwordResetExpires,
      emailVerificationToken,
      googleId,
      facebookId,
      githubId,
      ...userWithoutSensitive
    } = user;
    return userWithoutSensitive;
  }

  static getFullName(user: User): string {
    return `${user.firstName} ${user.lastName}`.trim();
  }

  static getInitials(user: User): string {
    return `${user.firstName?.charAt(0) || ''}${user.lastName?.charAt(0) || ''}`.toUpperCase();
  }
}

// Example of how you might define selection objects for Prisma queries
export const userSelectBasic = {
  id: true,
  firstName: true,
  lastName: true,
  email: true,
  profilePicture: true,
  isActive: true,
  role: true,
  createdAt: true,
  updatedAt: true,
} as const;

export const userSelectPublic = {
  id: true,
  firstName: true,
  lastName: true,
  profilePicture: true,
  bio: true,
  jobTitle: true,
  company: true,
  website: true,
  createdAt: true,
} as const;

export const userSelectProfile = {
  id: true,
  firstName: true,
  lastName: true,
  email: true,
  emailVerified: true,
  profilePicture: true,
  bio: true,
  phone: true,
  dateOfBirth: true,
  timezone: true,
  language: true,
  theme: true,
  jobTitle: true,
  company: true,
  website: true,
  street: true,
  city: true,
  state: true,
  country: true,
  zipCode: true,
  isActive: true,
  role: true,
  lastLogin: true,
  createdAt: true,
  updatedAt: true,
} as const;

// Note: With Prisma, you don't need a model class like Mongoose.
// The Prisma Client provides all the database operations.
// This file serves as a place to define types and utility functions related to the User entity.
