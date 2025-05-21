import { Request, Response } from "express";
import { Logger } from "../utils/logger";
// import { stripe } from "../config/stripe"; // Assuming you have stripe configured
import Fine from "../model/fineModel";
import Borrow from "../model/borrowBookModel";
import Stripe from "stripe";
import config from "../config/config";
const stripe = new Stripe(config.STRIPE_SECRET_KEY!, {
  // apiVersion: "2023-10-16",
  apiVersion: "2025-03-31.basil",
});

export const createStripeCheckoutSession = async (
  fineId: string,
  amount: number,
  userEmail: string
) => {
  const session = await stripe.checkout.sessions.create({
    payment_method_types: ["card"],
    customer_email: userEmail,
    line_items: [
      {
        price_data: {
          currency: "NGN",
          product_data: { name: "Library Fine Payment" },
          unit_amount: amount * 100,
        },
        quantity: 1,
      },
    ],
    mode: "payment",
    success_url: `${config.CLIENT_URL}${config.API_URL}/payments/stripe/success?fineId=${fineId}`,
    cancel_url: `${config.CLIENT_URL}${config.API_URL}/payments/stripe/cancel`,
    metadata: { fineId },
  });
  return session.url;
};

export const verifyStripePayment = async (req: Request, res: Response) => {
  try {
    const { session_id } = req.query;
    const session = await stripe.checkout.sessions.retrieve(
      session_id as string
    );

    if (!session || session.payment_status !== "paid") {
      Logger.error("Stripe payment failed or not completed");
      return res.status(400).json({ message: "Payment verification failed" });
    }

    const fineId = session.metadata.fineId;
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
      // borrow.book.isAvailable = true; 
      await borrow.save();
    }

    Logger.info(
      `Stripe payment confirmed for fine ${fineId} and book returned`
    );

    return res
      .status(200)
      .json({ message: "Payment confirmed and book returned" });
  } catch (error) {
    Logger.error("Error verifying Stripe payment", error);
    return res.status(500).json({
      message: "Error verifying Stripe payment",
      details: (error as Error).message,
    });
  }
};
