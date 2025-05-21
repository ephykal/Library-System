import express from "express";
import {
  payFine,
  markFineAsPaid,
  getUserPaymentHistory,
} from "../controllers/paymentController";

const router = express.Router();

router.post("/pay", payFine);
router.get("/paypal/success", markFineAsPaid);
router.get("/stripe/success", markFineAsPaid);
router.get("/flutterwave/success", markFineAsPaid);
router.get("/paystack/success", markFineAsPaid);
router.get("/get-user", getUserPaymentHistory);

export default router;
