import express from "express";
import {
  borrowBook,
  returnBook,
  getUserBorrowHistory,
  getAllBorrowedBooks,
  checkBookStatus,
  getOverdueBooks,
} from "../controllers/borrowBookController";
import {
  validateBorrowBookInput,
  validateBorrowBookUpdateInput,
} from "../middlewares/inputValidationMiddleware";
import { overdueChecker } from "../middlewares/overdueChecker";

import { authUser } from "../middlewares/authMiddleware";
import validateObjectId from "../middlewares/validateObjectId.middleware";

const router = express.Router();

router.post("/", validateBorrowBookInput, borrowBook);

router.get("/user-borrow-history", authUser, getUserBorrowHistory);
router.get("/", authUser, getAllBorrowedBooks);
router.get("/overdue", authUser, getOverdueBooks);
router.get(
  "/status/:borrowId/:bookId",
  authUser,
  validateObjectId,
  checkBookStatus
);

router.put("/return/:id", validateObjectId, returnBook);

export default router;
