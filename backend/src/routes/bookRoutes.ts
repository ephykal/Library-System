import { Router } from "express";
import {
  createBook,
  deleteBook,
  getAllBooks,
  getBookById,
  searchByTitleAndAuthor,
  updateBook,
  getBookByISBN,
} from "../controllers/bookController";
import { authUser } from "../middlewares/authMiddleware";
import { upload } from "../middlewares/upload";
import {
  validateBook,
  validateBookUpdateInput,
} from "../middlewares/inputValidationMiddleware";
import validateObjectId from "../middlewares/validateObjectId.middleware";

const router = Router();

router.post(
  "/create-book",
  authUser,
  upload.single("coverImage"),
  validateBook,
  createBook
);

router.get("/", getAllBooks);
router.get("/search", searchByTitleAndAuthor);
router.get("/:id", validateObjectId, getBookById);
router.get("/isbn/:isbn", getBookByISBN);
router.put(
  "/update-book/:id",
  authUser,
  upload.single("coverImage"),
  validateObjectId,
  validateBookUpdateInput,
  updateBook
);
router.delete("/delete-book/:id", authUser, validateObjectId, deleteBook);

export default router;
