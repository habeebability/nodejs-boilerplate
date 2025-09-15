import { Router } from "express";
import { 
  getCurrentUserController, 
  createUserController, 
  updateUserController,
  getUserProfileController,
  updatePasswordController,
} from "../controllers/user.controller";

const userRoutes = Router();

// Get current authenticated user profile
userRoutes.get("/me", getCurrentUserController);

// Get public user profile by ID
userRoutes.get("/profile/:id", getUserProfileController);

// Create new user (usually this would be in auth routes, but included as example)
userRoutes.post("/", createUserController);

// Update user profile
userRoutes.patch("/profile", updateUserController);

// Update user password
userRoutes.patch("/password", updatePasswordController);

export default userRoutes;
