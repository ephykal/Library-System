
import express from "express";
import {
  getAllFines,
  getUserFines,
  getFineByBorrowId,
  payFine,
} from "../controllers/fineController";

import { generateFinesForOverdueBorrows } from "../jobs/fineJobs";
import validateObjectId from "../middlewares/validateObjectId.middleware";

const router = express.Router();

router.get("/", getAllFines);
router.get("/user", getUserFines);
router.get("/borrow/:borrowId", validateObjectId, getFineByBorrowId);
router.patch("/:fineId/pay", payFine);

router.post("/generate", async (req, res) => {
  await generateFinesForOverdueBorrows();
  res.status(200).json({ message: "Fine generation triggered" });
});

export default router;

