import express from "express";
import {
  getAllUsers,
  registerUser,
  loginUser,
  verifyEmail,
  resendVerificationEmail,
  getUserById,
} from "../controllers/userController";

import { forgotPassword } from "../controllers/forgotPasswordController.ts";

import { resetPassword } from "../controllers/resetPasswordController";
import {
  validateUserRegInput,
  validateLoginInput,
} from "../middlewares/inputValidationMiddleware";
import { authUser } from "../middlewares/authMiddleware";
import {
  resendVerificationLimiter,
  forgotPasswordLimiter,
} from "../middlewares/rateLimtter";
import validateObjectId from "../middlewares/validateObjectId.middleware";

const router = express.Router();

router.get("/", getAllUsers);

router.get("/verify-email", verifyEmail);

router.get("/:userId", validateObjectId, getUserById);

router.post("/register", validateUserRegInput, registerUser);
router.post("/register/admin", validateUserRegInput, authUser, registerUser);
router.post("/login", validateLoginInput, loginUser);
router.post(
  "/resend-verification",
  resendVerificationLimiter,
  resendVerificationEmail
);

router.post("/forgot-password", forgotPasswordLimiter, forgotPassword);

router.post("/reset-password", resetPassword);

export default router;
