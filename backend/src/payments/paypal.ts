import { Request, Response } from "express";
import axios from "axios";
import Fine from "../model/fineModel";
import Borrow from "../model/borrowBookModel";
import { Logger } from "../utils/logger";

import paypal from "paypal-rest-sdk";
import config from "../config/config";
const api = config.API_URL;

paypal.configure({
  mode: "sandbox",
  client_id: config.PAYPAL_CLIENT_ID,
  client_secret: config.PAYPAL_CLIENT_SECRET,
});

export const createPayPalPayment = async (amount: number, fineId: string) => {
  const paymentData = {
    intent: "sale",
    payer: { payment_method: "paypal" },
    redirect_urls: {
      return_url: `${config.SERVER_URL}${api}/payments/paypal/success?fineId=${fineId}`,
      cancel_url: `${config.SERVER_URL}${api}/payments/paypal/cancel`,
    },
    transactions: [
      {
        amount: { total: amount.toFixed(2), currency: "NGN" },
        description: `Payment for library fine ${fineId}`,
      },
    ],
  };

  return new Promise((resolve, reject) => {
    paypal.payment.create(paymentData, function (error, payment) {
      if (error) return reject(error);
      const approvalUrl = payment.links?.find(
        (link) => link.rel === "approval_url"
      )?.href;
      resolve(approvalUrl);
    });
  });
};




export const verifyPayPalPayment = async (req: Request, res: Response) => {
  try {
    const { paymentId, PayerID } = req.query;

    const verifyRes = await axios.post(
      `https://api.sandbox.paypal.com/v1/payments/payment/${paymentId}/execute`,
      {
        payer_id: PayerID,
      },
      {
        headers: {
          Authorization: `Bearer ${config.PAYPAL_ACCESS_TOKEN}`,
        },
      }
    );

    const paymentDetails = verifyRes.data;

    if (paymentDetails.state !== "approved") {
      Logger.error("PayPal payment verification failed");
      return res.status(400).json({ message: "Payment verification failed" });
    }

    const fineId = paymentDetails.transactions[0].custom;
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
      borrow.isAvailable = true;  // Make the book available
      await borrow.save();
    }

    Logger.info(`PayPal payment confirmed for fine ${fineId} and book returned`);
    return res.status(200).json({ message: "Payment confirmed and book returned" });
  } catch (error) {
    Logger.error("Error verifying PayPal payment", error);
    return res.status(500).json({
      message: "Error verifying PayPal payment",
      details: (error as Error).message,
    });
  }
};

