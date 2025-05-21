import Fine from "../model/fineModel";
// import Borrow from "../model/borrowBookModel";
import User from "../model/userModel";
import { Request, Response } from "express";

export const getAllFines = async (req: Request, res: Response) => {
  try {
    const fines = await Fine.find()
      .populate("borrower", "name email")
      .populate({
        path: "borrowRecord",
        populate: {
          path: "book",
          select: "title authors",
        },
      });
    res.status(200).json({ message: "All fines retrieved", fines });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch fines", error });
  }
};

export const getUserFines = async (req: Request, res: Response) => {
  try {
    const { userId } = req.body;
    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const fines = await Fine.find({ borrower: userId }).populate({
      path: "borrowRecord",
      populate: {
        path: "book",
        select: "title authors",
      },
    });

    return res.status(200).json({ message: "User fines retrieved", fines });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch user fines",
      details: (error as Error).message,
    });
  }
};

export const getFineByBorrowId = async (req: Request, res: Response) => {
  try {
    const { borrowId } = req.params;

    const fine = await Fine.findOne({ borrowRecord: borrowId }).populate(
      "borrower",
      "name email"
    );

    if (!fine) {
      return res
        .status(404)
        .json({ message: "Fine not found for this borrow record" });
    }

    res.status(200).json({ message: "Fine found", fine });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch fine", error });
  }
};

export const payFine = async (req: Request, res: Response) => {
  try {
    const { fineId } = req.params;

    const fine = await Fine.findById(fineId);
    if (!fine) {
      return res.status(404).json({ message: "Fine not found" });
    }

    if (fine.isPaid) {
      return res.status(400).json({ message: "Fine already paid" });
    }

    fine.isPaid = true;
    await fine.save();

    res.status(200).json({ message: "Fine marked as paid", fine });
  } catch (error) {
    res.status(500).json({ message: "Failed to pay fine", error });
  }
};
