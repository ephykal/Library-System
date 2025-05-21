import { Request, Response } from "express";
import axios from "axios";
import crypto from "crypto";
import config from "../../config/config";
import Fine from "../../model/fineModel";
import Borrow from "../../model/borrowBookModel";
import WebhookLog from "../../model/webhookLogModel";
import { sendFinePaymentSuccessEmail } from "../../config/sendEmail";
import { Logger } from "../../utils/logger";

const flutterwaveWebhook = async (req: Request, res: Response) => {
  const receivedHash = req.headers["verif-hash"] as string;
  const secretHash = config.FLW_SECRET_KEY;

  //HMAC verification of payload
  const computedHash = crypto
    .createHash("sha256")
    .update(JSON.stringify(req.body) + secretHash)
    .digest("hex");

  if (receivedHash !== computedHash) {
    Logger.warn("Flutterwave webhook HMAC mismatch");
    return res
      .status(401)
      .json({ message: "Flutterwave webhook HMAX mismatch" });
  }

  const { event, data } = req.body;
  const txRef = data.tx_ref;
  const eventId = data.id;

  const already = await WebhookLog.findOne({ eventId });
  if (already) {
    Logger.info(`Duplicate Flutterwave webhook ignored: ${eventId}`);
    return res
      .status(200)
      .json({ message: `Duplicate Flutterwave webhook ignored: ${eventId}` });
  }
  await WebhookLog.create({ eventId });
  if (event === "charge.completed" && data.staus === "successful") {
    try {
      const verifyRes = await axios.get(
        `https://api.flutterwave.com/v3/transactions/${data.id}/verify`,
        { headers: { Authorization: `Bearer ${config.FLW_SECRET_KEY}` } }
      );

      const verification = verifyRes.data.data;

      if (verification.status !== "successful") {
        Logger.error(`Flutterwave verify failed for ${data.ed}`);
        return res
          .status(400)
          .json({ message: `Flutterwave verify failed for ${data.ed}` });
      }
      const [, fineId] = txRef.split("-");
      const amountPaid = parseFloat(verification.amount);

      const fine = await Fine.findById(fineId).populate(
        "borrowRecord borrower"
      );
      if (!fine) {
        Logger.error(`No fine found for ID ${fineId}`);
      } else if (fine.amount !== amountPaid) {
        Logger.error(
          `Amount mismatch for fine ${fineId}: expected ${fine.amount}, got ${amountPaid}`
        );
      } else {
        // 5) Mark as paid
        fine.isPaid = true;
        fine.paidAt = new Date();
        await fine.save();

        const borrow = await Borrow.findById(fine.borrowRecord);
        if (borrow && !borrow.isReturned) {
          borrow.isReturned = true;
          borrow.status = "returned";
          borrow.returnedAt = new Date();

          await borrow.save();
        }
        const userEmail = (fine.borrower as any).email;
        const userName = (fine.borrower as any).name;
        await sendFinePaymentSuccessEmail(userEmail, userName, fineId);

        Logger.info(`✅ Fine ${fineId} paid & book returned.`);
      }
    } catch (error) {
      Logger.error("Error in Flutterwave webhook processing", error);
      return res.status(500).json({
        message: `Error in Flutterwave webhook processing`,
        details: (error as Error).message,
      });
    }
  }
};

export default flutterwaveWebhook;

// const flutterwaveWebhook = async (req: Request, res: Response) => {
//   const hash = req.headers["verif-hash"];
//   const secretHash = config.FLW_SECRET_KEY;

//   if (!hash || hash !== secretHash) {
//     Logger.warn("Invalid hash");
//     return res.status(401).json({ message: "Invaalid hash" });
//   }

//   const payload = req.body;

//   if (
//     payload.event === "charge.completed" &&
//     payload.data.status === "successful"
//   ) {
//     const transactionId = payload.data.id;

//     try {
//       const verificationResponse = await axios.get(
//         `https://api.flutterwave.com/v3/transactions/${transactionId}/verify`,
//         { headers: { Authorization: `Bearer ${config.FLW_SECRET_KEY}` } }
//       );

//       const verificationData = verificationResponse.data.data;

//       if (verificationData.status === "successful") {
//         const fineId = verificationData.tx_ref.split("-")[1];

//         await Fine.findByIdAndUpdate(fineId, { isPaid: true });
//         Logger.info(`Fine ${fineId} confirmed and marked as paid`);
//       } else {
//         Logger.error(
//           "Transaction verification failed or status not successful"
//         );
//       }
//     } catch (error) {
//       Logger.error("Error verifying transaction with Flutterwave", error);
//     }
//   }
//   res.status(200).send("Webhook received");
// };
