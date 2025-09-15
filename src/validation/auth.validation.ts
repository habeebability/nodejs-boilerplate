import { z } from "zod";

export const emailSchema = z
  .string()
  .trim()
  .email("Invalid email address")
  .min(1)
  .max(255);

export const passwordSchema = z.string().trim().min(6, "Password must be at least 6 characters");

export const nameSchema = z.string().trim().min(1, "Name is required").max(100);

export const phoneSchema = z
  .string()
  .trim()
  .regex(/^[\+]?[1-9][\d]{0,15}$/, "Invalid phone number")
  .optional();

export const registerSchema = z.object({
  firstName: nameSchema,
  lastName: nameSchema,
  email: emailSchema,
  password: passwordSchema,
  phone: phoneSchema,
});

export const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

// User update validation
export const updateUserSchema = z.object({
  firstName: nameSchema.optional(),
  lastName: nameSchema.optional(),
  bio: z.string().trim().max(500).optional(),
  phone: phoneSchema,
  dateOfBirth: z.string().datetime().transform((str) => new Date(str)).optional(),
  timezone: z.string().trim().max(50).optional(),
  language: z.string().trim().max(10).optional(),
  theme: z.enum(["light", "dark"]).optional(),
  jobTitle: z.string().trim().max(100).optional(),
  company: z.string().trim().max(100).optional(),
  website: z.string().url().optional(),
  street: z.string().trim().max(200).optional(),
  city: z.string().trim().max(100).optional(),
  state: z.string().trim().max(100).optional(),
  country: z.string().trim().max(100).optional(),
  zipCode: z.string().trim().max(20).optional(),
});
