import * as crypto from "crypto";
import { Request, Response } from "express";
import User from "../model/userModel";
import { hashToken, hashOtp } from "../utils/hashToken";
import { sendResetPasswordEmail } from "../config/sendEmail";
import { Logger } from "../utils/logger";
import config from "../config/config";

export const forgotPassword = async (req: Request, res: Response) => {
  try {
    const { email, adminSecret } = req.body;

    if (!email) {
      Logger.warn("Email is required");
      return res.status(400).json({ message: "Email is required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      Logger.warn("User with the given email not found");
      return res
        .status(404)
        .json({ message: "No user found with the given email" });
    }

    if (user.authProvider !== "local") {
      return res.status(400).json({
        message: `Password reset is not avaliable for ${user.authProvider} accounts.`,
      });
    }

    if (user.role === "admin") {
      if (!adminSecret || adminSecret !== config.ADMIN_RESET_SECRET) {
        Logger.warn("Invalid or missing admin reset secret");
        return res
          .status(403)
          .json({ message: "You are not authorize to reset admin password" });
      }
    }

    // const now = new Date();
    // if (user.resetPasswordOTPExpires && user.resetPasswordOTPExpires > now) {
    //   Logger.warn("OTP laready sent, Please wait a few minutes");
    //   return res
    //     .status(429)
    //     .json({ message: "OTP already sent, please wait a few minutes" });
    // }

    const rawOTP = Math.floor(100000 + Math.random() * 900000).toString();

    const rawToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = hashToken(rawToken);
    const hashedOTP = hashOtp(rawOTP);

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(Date.now() + 1000 * 60 * 15);
    user.resetPasswordOTP = hashedOTP;
    user.resetPasswordOTPExpires = new Date(Date.now() + 1000 * 60 * 15);

    await user.save({ validateBeforeSave: false });

    await sendResetPasswordEmail(user.email, rawToken, user.name, rawOTP);

    Logger.info("Password reset email sent", { email: user.email });
    return res
      .status(200)
      .json({ message: "Reset link sent. Please check your email." });
  } catch (error) {
    Logger.error("Forgot password failed", error);
    return res.status(500).json({
      details: (error as Error).message,
      errMessage: "Forgot password failed",
    });
  }
};
