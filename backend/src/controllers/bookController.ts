import { Request, Response } from "express";
import Book from "../model/bookModel";
import { IUser } from "../model/userModel";
import { Logger } from "../utils/logger";

const createBook = async (req: Request, res: Response) => {
  try {
    const user = req.user as IUser;
    const {
      title,
      isbn,
      authors,
      genre,
      description,
      avaliableCopies,
      publishedDate,
      pages,
    } = req.body;

    const coverImage = req.file?.path;

    const newBook = new Book({
      title,
      isbn,
      authors,
      genre,
      description,
      avaliableCopies,
      publishedDate,
      pages,
      coverImage,
      addedBy: user._id,
    });

    const savedBook = await newBook.save();

    return res.status(201).json({
      success: true,
      message: "Book created successfully",
      data: savedBook,
    });
  } catch (error) {
    Logger.error("An error occured while creating a new book", error);
    res.status(500).json({
      details: (error as Error).message,
      errMessage: "An error occured while creating a new book",
    });
  }
};

const getAllBooks = async (req: Request, res: Response) => {
  try {
    const books = await Book.find().populate("addedBy", "email role");

    if (!books) {
      Logger.warn("No book found");
      return res.status(404).json({ message: "No book found" });
    }

    return res
      .status(200)
      .json({ success: true, count: books.length, data: books });
  } catch (error) {
    Logger.error("An error occurred while get all books", error);
    return res.status(500).json({
      details: (error as Error).message,
      errMessage: "An error occured while get all books",
    });
  }
};

const getBookById = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;

    const book = await Book.findById(id).populate("addedBy", "email role");

    if (!book) {
      Logger.warn("Book with the given ID not found");
      return res
        .status(404)
        .json({ message: "Book with the given ID not found" });
    }
    return res.status(200).json({
      success: true,
      data: book,
    });
  } catch (error) {
    Logger.error(
      "An error occurred while getting book with the given id",
      error
    );
    return res.status(500).json({
      details: (error as Error).message,
      errMessage: "An error occured while getting book with the given id",
    });
  }
};

const updateBook = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;
    const user = req.user as IUser;
    const book = await Book.findById(id);

    if (!book) {
      Logger.warn("Book not found");
      return res.status(404).json({ message: "Book not found" });
    }

    if (!user) {
      Logger.warn("User not found");
      return res.status(404).json({ message: "User not found" });
    }
    const coverImage = req.file?.path;

    const updatedBook = await Book.findByIdAndUpdate(
      id,
      { ...req.body, ...(coverImage && { coverImage }) },
      { new: true, runValidators: true }
    );

    if (!updatedBook) {
      Logger.warn("Book with the given ID not found");
      return res
        .status(404)
        .json({ message: "Book with the given ID not found" });
    }

    if (
      user.role !== "admin" &&
      book.addedBy.toString() !== user._id.toString()
    ) {
      return res
        .status(403)
        .json({ message: "Not authorized to update this book" });
    }

    return res.status(200).json({
      success: true,
      message: "Book successfully updated",
      data: updatedBook,
    });
  } catch (error) {
    Logger.error(
      "An error occurred while updating book with the given id",
      error
    );
    return res.status(500).json({
      details: (error as Error).message,
      errMessage: "An error occured while updating book with the given id",
    });
  }
};

const deleteBook = async (req: Request, res: Response) => {
  try {
    const deletedBook = await Book.findByIdAndDelete(req.params.id);

    if (!deletedBook) {
      return res.status(404).json({
        success: false,
        message: "Book not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Book deleted successfully",
    });
  } catch (error) {
    Logger.error(
      "An error occurred while deleting book with the given id",
      error
    );
    return res.status(500).json({
      details: (error as Error).message,
      errMessage: "An error occured while deleting book with the given id",
    });
  }
};

const searchByTitleAndAuthor = async (req: Request, res: Response) => {
  try {
    const { search, authors, genre, page = 1, limit = 10 } = req.query;
    const query: any = {};

    if (search) {
      const searchRegex = new RegExp(search as string, "i");
      query.$or = [
        { title: searchRegex },
        { authors: searchRegex },
        { genre: searchRegex },
        { isbn: searchRegex },
        { description: searchRegex },
        { subject: searchRegex },
      ];
    }

    // Apply genre filter if provided (in addition to search)
    if (genre) {
      if (query.$or) {
        query.$and = [{ $or: query.$or }, { genre }];
        delete query.$or;
      } else {
        query.genre = genre;
      }
    }
    if (authors) {
      if (query.$or) {
        query.$and = [{ $or: query.$or }, { authors }];
        delete query.$or;
      } else {
        query.authors = authors;
      }
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [books, total] = await Promise.all([
      Book.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit))
        .populate("addedBy", "email role"),
      Book.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      currentPage: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      totalItems: total,
      count: books.length,
      data: books,
    });
  } catch (error) {
    Logger.error("An error occurred while searching books", error);
    return res.status(500).json({
      details: (error as Error).message,
      errMessage: "An error occurred while searching books",
    });
  }
};

export {
  createBook,
  getBookById,
  getAllBooks,
  updateBook,
  deleteBook,
  searchByTitleAndAuthor,
};
