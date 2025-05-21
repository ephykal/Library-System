import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { Logger } from "../utils/logger";
import User, { IUser } from "../model/userModel";
const secret = process.env.SECRET_KEY as string;

interface AuthRequest extends Request {
  user?: IUser;
}

export const authUser = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const adminExists = await User.exists({ role: "admin" });

    if (
      !adminExists &&
      req.method === "POST" &&
      req.path === "/register/admin"
    ) {
      Logger.info("No admin found. Allowing open admin registration");
      return next();
    }
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      Logger.warn("Unauthorized: No token provided");
      return res
        .status(400)
        .json({ message: "Unauthorized: No token provided" });
    }

    const token = authHeader.split(" ")[1];

    try {
      const decoded = jwt.verify(token, secret) as JwtPayload;
      const userId = decoded.userId;

      const user: IUser | null = await User.findById(userId);
      if (!user) {
        Logger.warn("Unauthorized ID");
        return res.status(400).json({ message: "Unauthorized ID" });
      }

      req.user = user; // Attach user to request

      if (user.role === "admin") {
        next(); // Allow admin users to proceed
      } else {
        Logger.warn("Admin access is required");
        return res.status(401).json({ message: "Admin access is required" });
      }
    } catch (error) {
      Logger.error("Token verification failed", error);
      return res.status(401).json({
        errMessage: "Invalid or Expired Token",
        err: (error as Error).message,
      });
    }
  } catch (error) {
    Logger.error("Failed to authenticate user", error);
    return res.status(500).json({
      err: (error as Error).message,
      errMessage: "Failed to authenticate",
    });
  }
};
