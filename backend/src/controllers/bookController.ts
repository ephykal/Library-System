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
      availableCopies,
      publicationDate,
      pages,
    } = req.body;

    const coverImage = req.file?.path;

    const newBook = new Book({
      title,
      isbn,
      authors,
      genre,
      description,
      availableCopies,
      publicationDate,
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

const getBookByISBN = async (req: Request, res: Response) => {
  try {
    const isbn = req.params.isbn;
    const book = await Book.findOne({ isbn }).populate("addedBy", "email role");
    if (!book) return res.status(404).json({ message: "Book not found" });
    return res.status(200).json({ success: true, data: book });
  } catch (error) {
    Logger.error("Error fetching book by ISBN", error);
    return res.status(500).json({ errMessage: "Failed to fetch book by ISBN" });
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
      (!book.addedBy || book.addedBy.toString() !== user._id.toString())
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
    const {
      title,
      author,
      genre,
      isbn,
      subject,
      description,
      page = 1,
      limit = 30,
    } = req.query;

    const query: any = {};

    if (title) {
      query.title = { $regex: title as string, $options: "i" };
    }

    if (author) {
      // Match within the authors array
      query.authors = { $regex: author as string, $options: "i" };
    }

    if (genre) {
      query.genre = { $regex: genre as string, $options: "i" };
    }

    if (isbn) {
      query.isbn = { $regex: isbn as string, $options: "i" };
    }

    if (subject) {
      query.subject = { $regex: subject as string, $options: "i" };
    }

    if (description) {
      query.description = { $regex: description as string, $options: "i" };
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
  getBookByISBN,
};
