import { Request, Response, NextFunction } from "express";
import Borrow from "../model/borrowBookModel";
import User from "../model/userModel";
import { Logger } from "../utils/logger";

export const overdueChecker = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // const userId = req.user._id;
    const { userId } = req.body;
    const user = await User.findById(userId);
    if (!user) {
      Logger.warn("User not found");
      return res.status(404).json({ message: "User not found" });
    }

    const hasOverdue = await Borrow.exists({
      user: user._id,
      status: "overdue",
    });

    if (hasOverdue) {
      return res.status(403).json({
        success: false,
        message:
          "You have overdue books. Please return them before borrowing more.",
      });
    }

    next();
  } catch (error) {
    return res.status(500).json({
      message: "Error checking overdue status",
      details: (error as Error).message,
    });
  }
};
