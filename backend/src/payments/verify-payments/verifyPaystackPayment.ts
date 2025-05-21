import { Request, Response } from "express";
import axios from "axios";
import Fine from "../../model/fineModel";
import Borrow from "../../model/borrowBookModel";
import { Logger } from "../../utils/logger";
import config from "../../config/config";

export const verifyPaystackPayment = async (req: Request, res: Response) => {
  try {
    const { reference } = req.query;

    const verifyRes = await axios.get(
      `https://api.paystack.co/transaction/verify/${reference}`,
      {
        headers: {
          Authorization: `Bearer ${config.PAYSTACK_SECRET_KEY}`,
        },
      }
    );

    const verification = verifyRes.data.data;

    if (verification.status !== "success") {
      Logger.error(`Paystack payment verification failed for ${reference}`);
      return res.status(400).json({ message: "Payment verification failed" });
    }

    const fineId = verification.metadata.custom_fields[0].value;
    const fine = await Fine.findById(fineId).populate("borrower");

    if (!fine) {
      Logger.error(`Fine not found for id ${fineId}`);
      return res.status(404).json({ message: "Fine not found" });
    }

    // Mark fine as paid
    fine.isPaid = true;
    fine.paidAt = new Date();
    await fine.save();

    const borrow = await Borrow.findById(fine.borrowRecord);
    if (borrow && !borrow.isReturned) {
      borrow.isReturned = true;
      borrow.status = "returned";
      borrow.returnedAt = new Date();
      // borrow.isAvailable = true; // Make the book available
      await borrow.save();
    }

    Logger.info(
      `Paystack payment confirmed for fine ${fineId} and book returned`
    );
    return res
      .status(200)
      .json({ message: "Payment confirmed and book returned" });
  } catch (error) {
    Logger.error("Error verifying Paystack payment", error);
    return res.status(500).json({
      message: "Error verifying Paystack payment",
      details: (error as Error).message,
    });
  }
};
