import { Request, Response } from "express";
import { asyncHandler } from "../middlewares/asyncHandler.middleware";
import { HTTPSTATUS } from "../config/http.config";
import { 
  getCurrentUserService, 
  createUserService, 
  updateUserService,
  getUserPublicProfileService,
  updateUserPasswordService,
} from "../services/user.service";
import { updateUserSchema } from "../validation/auth.validation";
import { BadRequestException } from "../utils/appError";

// Get current authenticated user
export const getCurrentUserController = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = req.user?.id;

    if (!userId) {
      throw new BadRequestException("User not authenticated");
    }

    const { user } = await getCurrentUserService(userId);

    return res.status(HTTPSTATUS.OK).json({
      message: "User profile fetched successfully",
      user,
    });
  }
);

// Create a new user (example implementation - usually done via registration)
export const createUserController = asyncHandler(
  async (req: Request, res: Response) => {
    const userData = req.body;

    const { user } = await createUserService(userData);

    return res.status(HTTPSTATUS.CREATED).json({
      message: "User created successfully",
      user,
    });
  }
);

// Update user profile
export const updateUserController = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = req.user?.id;
    
    if (!userId) {
      throw new BadRequestException("User not authenticated");
    }

    const updateData = updateUserSchema.parse(req.body);

    const { user } = await updateUserService(userId, updateData);

    return res.status(HTTPSTATUS.OK).json({
      message: "Profile updated successfully",
      user,
    });
  }
);

// Get public user profile
export const getUserProfileController = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    const { user } = await getUserPublicProfileService(id);

    return res.status(HTTPSTATUS.OK).json({
      message: "User profile fetched successfully",
      user,
    });
  }
);

// Update user password
export const updatePasswordController = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = req.user?.id;
    const { newPassword } = req.body;

    if (!userId) {
      throw new BadRequestException("User not authenticated");
    }

    if (!newPassword || newPassword.length < 6) {
      throw new BadRequestException("Password must be at least 6 characters");
    }

    await updateUserPasswordService(userId, newPassword);

    return res.status(HTTPSTATUS.OK).json({
      message: "Password updated successfully",
    });
  }
);
