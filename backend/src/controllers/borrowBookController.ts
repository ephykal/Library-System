import { Request, Response } from "express";
import Borrow from "../model/borrowBookModel";
import Book from "../model/bookModel";
import User from "../model/userModel";
import { Logger } from "../utils/logger";

const borrowBook = async (req: Request, res: Response) => {
  try {
    const { book, dueDate, user } = req.body;
    const bookDoc = await Book.findById(book);
    if (!bookDoc) {
      Logger.warn("Book not found");
      return res.status(404).json({ message: "Book not found" });
    }

    if (bookDoc.avaliableCopies < 1) {
      Logger.warn("Book not available");
      return res.status(400).json({ message: "Book not available" });
    }

    const userDoc = await User.findById(user);
    if (!userDoc) {
      Logger.warn("User not found");
      return res.status(404).json({ message: "User not found" });
    }

    if (userDoc.role === "admin") {
      Logger.warn("Admins are not allowed to borrow books");
      return res
        .status(400)
        .json({ message: "Admins are not allowed to borrow book" });
    }

    if (userDoc.isVerified === false) {
      Logger.warn("Unverified users can not borrow book");
      return res
        .status(400)
        .json({ message: "Unverified users can not borrow book" });
    }

    const existingBorrow = await Borrow.findOne({
      user,
      book,
      isReturned: false,
    });

    if (existingBorrow) {
      Logger.warn("User already borrowed this book and has not returned it");
      return res.status(400).json({
        message: "User already borrowed this book and has not returned it",
      });
    }

    if (new Date(dueDate).getTime() < Date.now()) {
      Logger.warn("Due date cannot be in the past");
      return res
        .status(400)
        .json({ message: "Due date cannot be in the past" });
    }

    const borrow = new Borrow({
      user,
      book,
      dueDate,
    });

    await borrow.save();
    bookDoc.avaliableCopies -= 1;

    if (bookDoc.avaliableCopies === 0) {
      bookDoc.isAvaliable = false;
    }

    await bookDoc.save();

    res
      .status(201)
      .json({ success: true, message: "Book borrowed", data: borrow });
  } catch (error) {
    Logger.error("Borrowing failed", error);
    res
      .status(500)
      .json({ message: "Borrowing failed", details: (error as Error).message });
  }
};

const returnBook = async (req: Request, res: Response) => {
  try {
    const borrowId = req.params.id;
    const borrow = await Borrow.findById(borrowId).populate("book");

    if (!borrow) {
      Logger.warn("Borrow record not found");
      return res.status(404).json({ message: "Borrow record not found" });
    }

    if (borrow.status === "returned") {
      Logger.warn("Book already returned");
      return res.status(400).json({ message: "Book already returned" });
    }

    if (borrow.status === "overdue") {
      Logger.warn("Book already overdue, pls pay ur fine");
      return res
        .status(400)
        .json({ message: "Book already overdue, pls pay ur fine" });
    }

    const now = new Date();
    let fine = 0;

    if (now > borrow.dueDate) {
      const lateDays = Math.ceil(
        (now.getTime() - borrow.dueDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      fine = lateDays * 100;
    }

    borrow.status = "returned";
    borrow.isReturned = true;
    borrow.returnedAt = now;
    borrow.fine = fine;

    await borrow.save();

    const book = await Book.findById((borrow.book as any)._id);
    if (book) {
      book.avaliableCopies += 1;
      book.isAvaliable = true;
      await book.save();
    } else {
      Logger.warn("Book not found while returning");
      return res
        .status(404)
        .json({ message: "Book not found while returning" });
    }

    if (book.avaliableCopies === 1) {
      book.isAvaliable = true;
    }

    res
      .status(200)
      .json({ success: true, message: "Book returned", data: borrow });
  } catch (error) {
    Logger.error("Returning failed", error);
    res
      .status(500)
      .json({ message: "Returning failed", details: (error as Error).message });
  }
};

const getUserBorrowHistory = async (req: Request, res: Response) => {
  try {
    const { user } = req.body;
    if (!user) {
      Logger.warn("User information is missing in the request");
      return res.status(400).json({ message: "User information is missing" });
    }

    // Optionally verify the user exists
    const userDoc = await User.findById(user);
    if (!userDoc) {
      Logger.warn("User not found");
      return res.status(404).json({ message: "User not found" });
    }

    // Use the 'user' field to filter Borrow records
    const records = await Borrow.find({
      user: userDoc._id,
    })
      .populate("book", "title authors genre")
      .sort({ borrowDate: -1 });

    if (records.length === 0) {
      Logger.warn("No records found for this user");
      return res
        .status(404)
        .json({ message: "No records found for this user" });
    }

    return res
      .status(200)
      .json({ success: true, count: records.length, data: records });
  } catch (error) {
    Logger.error("Failed to fetch borrow history", error);
    return res.status(500).json({
      message: "Failed to fetch borrow history",
      details: (error as Error).message,
    });
  }
};

const getAllBorrowedBooks = async (req: Request, res: Response) => {
  try {
    const borrowedBooks = await Borrow.find()
      .populate("user", "name email")
      .populate("book", "title authors");
    res.json(borrowedBooks);
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

const checkBookStatus = async (req: Request, res: Response) => {
  try {
    const { borrowId, bookId } = req.params;

    const book = await Book.findById(bookId);
    const borrow = await Borrow.findById(borrowId);

    if (!book) {
      Logger.error("Book not found");
      return res.status(400).json({ message: "Book not found" });
    }

    if (!borrow) {
      Logger.error("Borrowed book not found");
      return res.status(400).json({ message: "Borrowed book not found" });
    }

    res.status(200).json({
      status: borrow.status === "borrowed",
      bookStatus: borrow.status,
      borrowedBy: borrow.status === "borrowed" ? borrow.user : null,
      isBorrowed: book.isAvaliable,
      borrowedsBy: book.isAvaliable === true ? book.addedBy : null,
    });
  } catch (error) {
    Logger.error("Internal server error", error);
    res.status(500).json({
      message: "Internal server error",
      details: (error as Error).message,
    });
  }
};

const getOverdueBooks = async (req: Request, res: Response) => {
  try {
    const today = new Date();
    const overdueBooks = await Borrow.find({
      isReturned: false,
      dueDate: { $lt: today },
    })
      .populate("user", "name email")
      .populate("book", "title authors");

    // overdueBooks.isOverdue = true;
    res.status(203).json(overdueBooks);
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

export {
  borrowBook,
  returnBook,
  getUserBorrowHistory,
  getAllBorrowedBooks,
  checkBookStatus,
  getOverdueBooks,
};
