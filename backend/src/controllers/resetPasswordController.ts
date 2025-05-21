import { Request, Response } from "express";
import bcrypt from "bcrypt";
import User from "../model/userModel";
import config from "../config/config";
import { hashToken, hashOtp } from "../utils/hashToken";
import { Logger } from "../utils/logger";
import { successfulPasswordResetEmail } from "../config/sendEmail";

const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

export const resetPassword = async (req: Request, res: Response) => {
  try {
    const { email, token } = req.query;
    const { otp, newPassword, confirmPassword, adminSecret } = req.body;

    if (!email || !token) {
      Logger.warn("Invalid reset link");
      return res.status(400).json({ message: "Invalid reset link" });
    }

    if (!newPassword || !confirmPassword || !otp) {
      Logger.warn("Missing required fileds");
      return res.status(400).json({ message: "Missing required fields" });
    }

    if (newPassword !== confirmPassword) {
      Logger.warn("Passwords do not match");
      return res.status(400).json({ message: "Passwords do not match" });
    }

    const hashedToken = hashToken(token as string);
    const hashedOtp = hashOtp(otp);

    const user = await User.findOne({
      email,
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
      resetPasswordOTP: hashedOtp,
      resetPasswordOTPExpires: { $gt: Date.now() },
    });

    if (!user) {
      Logger.warn("Invalid or expired password reset token");
      return res
        .status(400)
        .json({ message: "Invalid or expired password reset token or otp" });
    }

    const hashedEnteredOtp = hashOtp(req.body.otp);

    if (hashedEnteredOtp !== user.resetPasswordOTP) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    if (user.authProvider !== "local") {
      return res.status(400).json({
        message: `Password reset is not available for ${user.authProvider} accounts.`,
      });
    }

    if (user.role === "admin") {
      if (adminSecret !== config.ADMIN_RESET_SECRET) {
        Logger.warn(
          "Admin reset password failed due to missing/invalid secret"
        );
        return res.status(403).json({
          message:
            "Admin reset password failed due to missing or invalid secret, you are not authorized to reset admin password",
        });
      }
    }

    if (!passwordRegex.test(newPassword)) {
      return res.status(400).json({
        message:
          "Password must be at least 8 characters long and include uppercase, lowercase, number, and special character.",
      });
    }

    const isSamePassword = await bcrypt.compare(newPassword, user.password);
    if (isSamePassword) {
      Logger.warn("New password must be different from previous password");
      return res.status(400).json({
        message: "New password must be different from previous password",
      });
    }

    user.password = newPassword;
    user.resetPasswordToken = "";
    user.resetPasswordExpires = undefined as any;
    user.resetPasswordOTP = "";
    user.resetPasswordOTPExpires = undefined as any;

    await user.save();
    await successfulPasswordResetEmail(user.email, user.name);

    Logger.info("Password reset successful", { userID: user._id });
    res.status(200).json({ message: "Password has been reset successfully" });
  } catch (error) {
    Logger.error("Reset password failed", error);
    res.status(500).json({
      details: (error as Error).message,
      errMessage: "Reset password failed",
    });
  }
};
