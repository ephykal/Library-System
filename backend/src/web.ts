// import { Request, Response } from "express";
// import { createStripeCheckoutSession } from "../payments/stripe";
// import { createPayPalPayment } from "../payments/paypal";
// import { initiateFlutterwavePayment } from "../payments/flutterwave";
// import Fine from "../model/fineModel";
// import { sendFinePaymentSuccessEmail } from "../utils/emailTemplates";
// import { Logger } from "../utils/logger";
// import config from "../config/config";
// import User from "../model/userModel";

// const payFine = async (req: Request, res: Response) => {
//   try {
//     const { fineId, method } = req.body;

//     const fine = await Fine.findById(fineId).populate("borrower");
//     if (!fine) {
//       Logger.error("Fine not found");
//       return res.status(404).json({ message: "Fine not found" });
//     }
//     if (fine && fine.isPaid === true) {
//       Logger.error("Fine already paid");
//       return res.status(404).json({ message: "Fine already paid" });
//     }
//     const userEmail = (fine.borrower as any).email;
//     const amount = fine.amount;

//     let paymentUrl = "";

//     switch (method) {
//       case "stripe":
//         paymentUrl = await createStripeCheckoutSession(
//           fineId,
//           amount,
//           userEmail
//         );
//         break;
//       case "paypal":
//         paymentUrl = (await createPayPalPayment(amount, fineId)) as string;
//         break;
//       case "flutterwave":
//         paymentUrl = await initiateFlutterwavePayment(
//           amount,
//           fineId,
//           userEmail
//         );
//         break;
//       default:
//         return res.status(400).json({ message: "Invalid payment method" });
//     }
//     res.status(200).json({ message: "Payment initiated", paymentUrl });
//   } catch (error) {
//     Logger.error("Fine payment failed", error);
//     res.status(500).json({
//       details: (error as Error).message,
//       errMessage: "Fine payment failed",
//     });
//   }
// };

// const markFineAsPaid = async (req: Request, res: Response) => {
//   try {
//     const { fineId } = req.query;
//     const fine = await Fine.findById(fineId);
//     if (!fine) {
//       Logger.warn("Fine id not found");
//       return res.status(404).json({ message: "Fine id not found" });
//     }

//     if (fine && fine.isPaid === true) {
//       Logger.error("Fine already paid");
//       return res.status(404).json({ message: "Fine already paid" });
//     }

//     const userEmail = (fine.borrower as any).email;

//     await Fine.findByIdAndUpdate(fineId, { isPaid: true });

//     await sendFinePaymentSuccessEmail(userEmail, fineId);

//     Logger.info("Fine has been sucessfully paid");

//     res.redirect(
//       `${process.env.CLIENT_URL}${config.API_URL}/payments/thank-you`
//     );
//   } catch (error) {
//     Logger.error("Failed to update fine payment", error);
//     res.status(500).json({
//       message: "Failed to update fine payment",
//       error: (error as Error).message,
//     });
//   }
// };

// const getUserPaymentHistory = async (req: Request, res: Response) => {
//   try {
//     const { userId } = req.body;
//     const user = await User.findById(userId);
//     if (!user) {
//       Logger.warn("User not found");
//       return res.status(404).json({ message: "User not found" });
//     }

//     const fines = await Fine.find({ borrower: user, isPaid: true })
//       .populate("borrowRecord")
//       .populate("borrower", "name email");
//     if (!fines) {
//       Logger.warn("Fines record not found");
//       return res.status(404).json({ message: "Fines record not found" });
//     }

//     res.status(200).json({ message: "Payment history retrieved", fines });
//   } catch (error) {
//     Logger.error("Failded to fetch user payment history", error);
//     res.status(500).json({
//       message: "Failed to fetch payment history",
//       error: (error as Error).message,
//     });
//   }
// };

// export { payFine, markFineAsPaid, getUserPaymentHistory };

// import axios from "axios";
// import config from "../config/config";

// export const initiateFlutterwavePayment = async (
//   amount: number,
//   fineId: string,
//   email: string
// ) => {
//   const response = await axios.post(
//     "https://api.flutterwave.com/v3/payments",
//     {
//       tx_ref: `FINE-${fineId}-${Date.now()}`,
//       amount,
//       currency: "NGN",
//       redirect_url: `${config.SERVER_URL}${config.API_URL}/payments/flutterwave/success?fineId=${fineId}`,
//       customer: { email },
//       customizations: {
//         title: "Library Fine Payment",
//         description: "Fine payment for overude books",
//       },
//     },
//     {
//       headers: {
//         Authorization: `Bearer ${config.FLW_SECRET_KEY}`,
//       },
//     }
//   );
//   return response.data.data.link;
// };

// export const verifyFlutterwavePayment = async (transactionId: string) => {
//   try {
//     const verifyRes = await axios.get(
//       `https://api.flutterwave.com/v3/transactions/${transactionId}/verify`,
//       {
//         headers: {
//           Authorization: `Bearer ${config.FLW_SECRET_KEY}`,
//         },
//       }
//     );

//     const verification = verifyRes.data.data;

//     if (verification.status !== "successful") {
//       Logger.error(
//         `Flutterwave payment verification failed for ${transactionId}`
//       );
//     }

//     const fineId = verification.tx_ref.split("-")[1];
//     const fine = await Fine.findById(fineId).populate("borrower");

//     if (!fine) {
//       Logger.error(`Fine not found for id ${fineId}`);
//     }

//     // Mark fine as paid
//     if (fine) {
//       fine.isPaid = true;
//       fine.paidAt = new Date();
//       await fine.save();
//     }

//     const borrow = fine ? await Borrow.findById(fine.borrowRecord) : null;
//     if (borrow && !borrow.isReturned) {
//       borrow.isReturned = true;
//       borrow.status = "returned";
//       borrow.returnedAt = new Date();
//       // borrow.isAvailable = true; // Make the book available
//       await borrow.save();
//     }

//     Logger.info(
//       `Paystack payment confirmed for fine ${fineId} and book returned`
//     );
//   } catch (error) {
//     Logger.error("Error verifying Paystack payment", error);
//   }
// };

// export const verifyPaystackPayment = async (
//   reference: string
// ): Promise<boolean> => {
//   try {
//     const verificationResponse = await axios.get(
//       `https://api.paystack.co/transaction/verify/${reference}`,
//       {
//         headers: {
//           Authorization: `Bearer ${config.PAYSTACK_SECRET_KEY}`,
//         },
//       }
//     );

//     const verificationData = verificationResponse.data.data;

//     if (verificationData.status === "success") {
//       Logger.info("Payment verified successfully!");
//       return true;
//     } else {
//       Logger.error("Payment verification failed.");
//       return false;
//     }
//   } catch (error) {
//     Logger.error(
//       "Error verifying payment with Paystack:",
//       (error as Error).message
//     );
//     throw new Error("Payment verification failed.");
//   }
// };

// export const verifyPaystackPayment = async (reference: string) => {
//   try {
//     const verifyRes = await axios.get(
//       `https://api.paystack.co/transaction/verify/${reference}`,
//       {
//         headers: {
//           Authorization: `Bearer ${config.PAYSTACK_SECRET_KEY}`,
//         },
//       }
//     );

//     const verification = verifyRes.data.data;

//     if (verification.status === "success") {
//       Logger.info("Payment verified successfully!");
//     } else {
//       Logger.error(`Paystack payment verification failed for ${reference}`);
//     }

//     const fineId = verification.metadata.custom_fields[0].value;
//     const fine = await Fine.findById(fineId).populate("borrower");

//     if (!fine) {
//       Logger.error(`Fine not found for id ${fineId}`);
//     }

//     // Mark fine as paid
//     if (fine) {
//       fine.isPaid = true;
//       fine.paidAt = new Date();
//       await fine.save();
//     }

//     const borrow = fine ? await Borrow.findById(fine.borrowRecord) : null;
//     if (borrow && !borrow.isReturned) {
//       borrow.isReturned = true;
//       borrow.status = "returned";
//       borrow.returnedAt = new Date();
//       // borrow.isAvailable = true; // Make the book available
//       await borrow.save();
//     }

//     Logger.info(
//       `Paystack payment confirmed for fine ${fineId} and book returned`
//     );
//   } catch (error) {
//     Logger.error("Error verifying Paystack payment", error);
//   }
// };
