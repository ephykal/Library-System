import mongoose from "mongoose";
import { Request, Response, NextFunction } from "express";

const validateObjectId = (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, borrowId, bookId, userId } = req.params;

    if (id && !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).send("Invalid ID");
    }
    if (borrowId && !mongoose.Types.ObjectId.isValid(borrowId)) {
      return res.status(400).send("Invalid ID");
    }
    if (bookId && !mongoose.Types.ObjectId.isValid(bookId)) {
      return res.status(400).send("Invalid ID");
    }
    if (userId && !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).send("Invalid ID");
    }

    next();
  } catch (error) {
    res.status(500).json({
      message: "Internal server error",
      details: (error as Error).message,
    });
    next(error);
  }
};

export default validateObjectId;
