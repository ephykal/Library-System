import axios from "axios";
import config from "../config/config";
import { Logger } from "../utils/logger";
const generateTxRef = (fineId: string) => {
  const timestamp = Date.now();
  return `FINE-${fineId}-${timestamp}`;
};

// Initiate payment with Flutterwave
export const initiateFlutterwavePayment = async (
  amount: number,
  fineId: string,
  email: string
) => {
  const txRef = generateTxRef(fineId);

  const paymentData = {
    tx_ref: txRef,
    amount,
    currency: "NGN",
    redirect_url: `${config.SERVER_URL}${config.API_URL}/payments/flutterwave/success?fineId=${fineId}&paymentMethod=flutterwave`,
    customer: { email },
    customizations: {
      title: "Library Fine Payment",
      description: "Fine payment for overdue books",
    },
  };

  try {
    const response = await axios.post(
      "https://api.flutterwave.com/v3/payments",
      paymentData,
      {
        headers: {
          Authorization: `Bearer ${config.FLW_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    return response.data.data.link;
  } catch (error: any) {
    console.log(
      "Error initiating Flutterwave payment:",
      error?.response?.data || error.message
    );
    throw new Error("Payment initiation failed.");
  }
};

export const verifyFlutterwavePayment = async (transactionId: string) => {
  try {
    const response = await axios.get(
      `https://api.flutterwave.com/v3/transactions/${transactionId}/verify`,
      {
        headers: {
          Authorization: `Bearer ${config.FLW_SECRET_KEY}`,
        },
      }
    );

    const data = response.data;
    Logger.info("Flutterwave verification response:", data);

    if (data.status === "success" && data.data.status === "successful") {
      return true;
    }

    return false;
  } catch (error: any) {
    console.log(
      "Error verifying payment with Flutterwave:",
      error?.response?.data || error.message
    );
    return false;
  }
};
