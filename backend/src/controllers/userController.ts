import * as crypto from "crypto";
import { Request, Response } from "express";
import bcrypt from "bcrypt";
import User, { IUser } from "../model/userModel";
import generateToken from "../utils/generateToken";
import { sendVerificationEmail } from "../config/sendEmail";
import { hashToken } from "../utils/hashToken";
import { Logger } from "../utils/logger";
interface AuthRequest extends Request {
  user?: any;
}

const getAllUsers = async (
  req: Request,
  res: Response
): Promise<Response | void> => {
  try {
    const user = await User.find();
    if (!user) {
      Logger.warn("No user found");
      return res.status(404).json({ message: "No user found" });
    }

    return res.status(200).json(user);
  } catch (error) {
    Logger.error("No user found", error);
    res.status(500).json({
      details: (error as Error).message,
      errMessage: "No user found",
    });
  }
};

const getUserById = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);
    if (!user) {
      Logger.warn("User not found");
      return res.status(404).json({ message: "No user found" });
    }

    return res.status(200).json(user);
  } catch (error) {
    Logger.error("No user found", error);
    res.status(500).json({
      details: (error as Error).message,
      errMessage: "No user found",
    });
  }
};

const registerUser = async (req: AuthRequest, res: Response) => {
  try {
    const { name, email, password, role } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      Logger.warn("User already exists");
      return res.status(400).json({ message: "User already exists" });
    }

    if (role === "admin") {
      const adminExists = await User.exists({ role: "admin" });

      if (adminExists) {
        if (!req.user || req.user.role !== "admin") {
          return res
            .status(403)
            .json({ message: "Only an admin can create another admin" });
        }
      }
    }

    const rawToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = hashToken(rawToken);

    // const emailToken = crypto.randomBytes(32).toString("hex");

    const newUser = new User({
      name,
      email,
      password,
      role,
      verificationToken: hashedToken,
      verificationTokenExpiresIn: Date.now() + 1000 * 60 * 60,
    });
    await newUser.save();
    await sendVerificationEmail(email, rawToken, newUser.name);

    const successMessage =
      role === "admin"
        ? "Admin successfully registered"
        : "User successfully registered";
    Logger.info(successMessage, { userID: newUser._id });

    return res.status(201).json({
      _id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      // token:generateToken(newUser._id),
      message: [successMessage, "Registered! Please verify your email"],
    });
  } catch (error) {
    Logger.error("An error occured while registering user", error);
    return res.status(500).json({
      details: (error as Error).message,
      errMessage: "An error occured whle registering user",
    });
  }
};

const verifyEmail = async (req: Request, res: Response) => {
  try {
    const { emailToken, email } = req.query;

    if (!emailToken || !email) {
      Logger.warn("Missing token or email");
      return res.status(400).json({ message: "Missing token or email" });
    }

    const hashedToken = hashToken(emailToken as string);

    const user = await User.findOne({
      email,
      verificationToken: hashedToken,
      verificationTokenExpiresIn: { $gt: Date.now() },
    });

    if (!user) {
      Logger.warn("Invalid or expired verification token");
      return res
        .status(400)
        .json({ message: "Invalid or expired verification token" });
    }

    user.isVerified = true;
    user.verificationToken = "";
    user.verificationTokenExpiresIn = undefined as any;

    await user.save({ validateBeforeSave: false });

    return res
      .status(200)
      .send(`<h1>Email verified successfully!</h1><p>You may now log in.</p>`);
  } catch (error) {
    Logger.error("Email verification failed", error);
    return res.status(500).json({
      details: (error as Error).message,
      errMessage: "Email verification failed",
    });
  }
};

const loginUser = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      Logger.warn("Email and password are required");
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    const user = (await User.findOne({ email })) as IUser;

    if (!user) {
      Logger.warn("Invalid credential");
      return res.status(401).json({ message: "Invalid credentials" });
    }
    const isPasswordValid = await bcrypt.compare(
      String(password),
      String(user.password)
    );

    if (!user || !isPasswordValid) {
      Logger.warn("Invalid credentials");
      return res.status(401).json({ message: "Invalid credentials" });
    }

    if (!user.isVerified) {
      Logger.warn(
        "User not yet verified, pleased verify your email before proceeding to login"
      );
      return res.status(401).json({
        message:
          "User not yet verified, pleased verify your email before proceeding to login",
      });
    }

    if (user.role === "admin") {
      const token = generateToken(String(user._id));
      Logger.info("Admin logged in successfully", { userID: user._id });
      return res
        .status(200)
        .json({ message: "Admin logged in successfully", token: token, user });
    } else {
      Logger.info("User logged in successfully", { userID: user._id });
      return res
        .status(200)
        .json({ message: "User logged in successfully", user });
    }
  } catch (error) {
    Logger.error("An error occured while logging  user", error);
    return res.status(500).json({
      details: (error as Error).message,
      errMessage: "An error occured whle logging user",
    });
  }
};

const resendVerificationEmail = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });

    if (user.isVerified) {
      return res.status(400).json({ message: "User already verified" });
    }

    const rawToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = hashToken(rawToken);
    user.verificationToken = hashedToken;
    user.verificationTokenExpiresIn = new Date(Date.now() + 1000 * 60 * 60);
    await user.save({ validateBeforeSave: false });

    await sendVerificationEmail(email, rawToken, user.name);

    res.status(200).json({ message: "Verification email resent" });
  } catch (error) {
    Logger.error("Resending email failed", error);
    return res.status(500).json({
      details: (error as Error).message,
      errMessage: "Resending email failed",
    });
  }
};

export {
  getAllUsers,
  getUserById,
  registerUser,
  loginUser,
  verifyEmail,
  resendVerificationEmail,
};
