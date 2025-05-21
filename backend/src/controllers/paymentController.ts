import { Request, Response, NextFunction } from "express";
import {
  initiateFlutterwavePayment,
  verifyFlutterwavePayment,
} from "../payments/flutterwave";
import {
  initiatePaystackPayment,
  verifyPaystackPayment,
} from "../payments/paystack";
import Fine from "../model/fineModel";
import { sendFinePaymentSuccessEmail } from "../config/sendEmail";
import { Logger } from "../utils/logger";
import config from "../config/config";
import User from "../model/userModel";
import Borrow from "../model/borrowBookModel";
import Book from "../model/bookModel";

const checkAuthorization = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { userId, fineId } = req.body;
  const fine = await Fine.findById(fineId).populate("borrower");

  if (!fine) return res.status(404).json({ message: "Fine not found" });

  if (fine.borrower._id.toString() !== userId)
    return res
      .status(403)
      .json({ message: "You are not authorized to pay for this fine" });

  next();
};

const payFine = async (req: Request, res: Response) => {
  try {
    const { fineId, method } = req.body;

    const fine = await Fine.findById(fineId).populate("borrower");
    if (!fine) return res.status(404).json({ message: "Fine not found" });

    if (fine.isPaid)
      return res.status(409).json({ message: "Fine already paid" });

    const userEmail = (fine.borrower as any).email;
    const amount = fine.amount;

    let paymentUrl = "";

    switch (method) {
      case "flutterwave":
        paymentUrl = await initiateFlutterwavePayment(
          amount,
          fineId,
          userEmail
        );
        break;
      case "paystack":
        paymentUrl = await initiatePaystackPayment(amount, fineId, userEmail);
        break;
      default:
        return res.status(400).json({ message: "Invalid payment method" });
    }

    res.status(200).json({ message: "Payment initiated", paymentUrl });
  } catch (error) {
    Logger.error("Fine payment failed", error);
    res.status(500).json({
      errMessage: "Fine payment failed",
      details: (error as Error).message,
    });
  }
};

const verifyPaymentAndReturnBook = async (
  paymentId: string,
  paymentMethod: string,
  fineId: string
): Promise<boolean> => {
  let paymentVerified = false;

  try {
    switch (paymentMethod) {
      case "flutterwave":
        paymentVerified = await verifyFlutterwavePayment(paymentId);
        break;
      case "paystack":
        paymentVerified = await verifyPaystackPayment(paymentId);
        break;
      default:
        throw new Error("Unsupported payment method");
    }

    if (!paymentVerified) {
      Logger.warn(`Payment could not be verified for method: ${paymentMethod}`);
      return false;
    }

    const fine = await Fine.findByIdAndUpdate(
      fineId,
      { isPaid: true },
      { new: true }
    ).populate("borrower borrowRecord");

    if (!fine) {
      throw new Error("Fine not found after verification");
    }

    const borrow = await Borrow.findById(fine.borrowRecord);
    if (borrow && !borrow.isReturned) {
      borrow.isReturned = true;
      borrow.status = "returned";
      borrow.returnedAt = new Date();
      await borrow.save();

      if (borrow.book) {
        await Book.findByIdAndUpdate(borrow.book, { isAvailable: true });
      }
    }

    const userEmail = (fine.borrower as any)?.email;
    const userName = (fine.borrower as any)?.name;
    if (userEmail || userName) {
      await sendFinePaymentSuccessEmail(userEmail, userName, fineId);
    }

    Logger.info(`Fine paid and book returned for fineId: ${fineId}`);
    return true;
  } catch (err) {
    Logger.error("Error in verifyPaymentAndReturnBook", err);
    return false;
  }
};

const markFineAsPaid = async (req: Request, res: Response) => {
  try {
    const { fineId, paymentMethod } = req.query;
    const method = (paymentMethod as string)?.toLowerCase();

    if (!["flutterwave", "paystack"].includes(method)) {
      return res.status(400).json({ message: "Unsupported payment method" });
    }

    const paymentId =
      (req.query.transaction_id as string) || // Flutterwave
      (req.query.reference as string); // Paystack

    Logger.info("Mark fine as paid initiated with query:", {
      fineId,
      method,
      paymentId,
      tx_ref: req.query.tx_ref,
      status: req.query.status,
    });

    if (!paymentId || !fineId) {
      return res.status(400).json({ message: "Missing required parameters" });
    }

    const fine = await Fine.findById(fineId);
    if (!fine) return res.status(404).json({ message: "Fine not found" });

    if (fine.isPaid)
      return res.status(409).json({ message: "Fine already paid" });

    let verified = await verifyPaymentAndReturnBook(
      paymentId,
      method,
      fineId as string
    );

    if (!verified) {
      Logger.warn("Initial verification failed, retrying once...");
      await new Promise((res) => setTimeout(res, 1500));
      verified = await verifyPaymentAndReturnBook(
        paymentId,
        method,
        fineId as string
      );
    }

    if (!verified) {
      return res.status(400).json({ message: "Payment verification failed" });
    }

    Logger.info("Fine paid and book returned successfully");
    return res.redirect(`${config.API_URL}/payments/thank-you`);
  } catch (error) {
    Logger.error("Failed to update fine payment", error);
    res.status(500).json({
      message: "Failed to update fine payment",
      error: (error as Error).message,
    });
  }
};

const getUserPaymentHistory = async (req: Request, res: Response) => {
  try {
    const { userId } = req.body;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    const fines = await Fine.find({ borrower: user._id, isPaid: true })
      .populate("borrowRecord")
      .populate("borrower", "name email");

    res.status(200).json({ message: "Payment history retrieved", fines });
  } catch (error) {
    Logger.error("Failed to fetch user payment history", error);
    res.status(500).json({
      message: "Failed to fetch payment history",
      error: (error as Error).message,
    });
  }
};

export { payFine, markFineAsPaid, getUserPaymentHistory, checkAuthorization };
