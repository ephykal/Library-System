import axios from "axios";
import Fine from "../model/fineModel";
import Borrow from "../model/borrowBookModel";
import { Logger } from "../utils/logger";
import config from "../config/config";

const generatePaystackTxRef = (fineId: string) => {
  const timestamp = Date.now();
  return `FINE-${fineId}-${timestamp}`;
};

export const initiatePaystackPayment = async (
  amount: number,
  fineId: string,
  email: string
) => {
  const txRef = generatePaystackTxRef(fineId);

  try {
    const response = await axios.post(
      "https://api.paystack.co/transaction/initialize",
      {
        amount: amount * 100,
        email,
        callback_url: `${config.SERVER_URL}${config.API_URL}/payments/paystack/success?fineId=${fineId}&paymentMethod=paystack`,
        tx_ref: txRef,
      },
      {
        headers: {
          Authorization: `Bearer ${config.PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );
    return response.data.data.authorization_url;
  } catch (error) {
    console.error(
      "Error initiating Paystack payment:",
      (error as Error).message
    );
    throw new Error("Payment initiation failed.");
  }
};

export const verifyPaystackPayment = async (
  reference: string
): Promise<boolean> => {
  try {
    const url = `https://api.paystack.co/transaction/verify/${reference}`;

    Logger.info(`Verifying Paystack payment with reference: ${reference}`);

    const response = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${config.PAYSTACK_SECRET_KEY}`,
      },
    });

    const result = response.data;
    Logger.info("Paystack verification response:", result);

    if (
      result.status &&
      result.data.status === "success" &&
      result.data.currency === "NGN"
    ) {
      return true;
    }

    Logger.warn("Paystack verification failed status check:", result.data);
    return false;
  } catch (error: any) {
    if (error.response) {
      Logger.error(
        "Error verifying payment with Paystack:",
        error.response.data
      );
    } else {
      Logger.error(
        "Unexpected error verifying payment with Paystack:",
        error.message
      );
    }
    return false;
  }
};
