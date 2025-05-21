import { Request, Response } from "express";
import axios from "axios";
import crypto from "crypto";
import config from "../../config/config";
import Fine from "../../model/fineModel";
import Borrow from "../../model/borrowBookModel";
import WebhookLog from "../../model/webhookLogModel";
import { sendFinePaymentSuccessEmail } from "../../config/sendEmail";
import { Logger } from "../../utils/logger";

const paystackWebhook = async (req: Request, res: Response) => {
  const rawBody = JSON.stringify(req.body);
  const signature = req.headers["x-paystack-signature"] as string;
  const secret = config.PAYSTACK_SECRET_KEY;

  const hash = crypto
    .createHmac("sha512", secret)
    .update(rawBody)
    .digest("hex");

  if (hash !== signature) {
    Logger.warn("Paystack webhook signature mismatch");
    return res
      .status(401)
      .json({ message: { message: "Invalid Paystack webhook signatur" } });
  }
  const { event, data } = req.body;
  const eventId = data.id;
  const txRef = data.reference;

  // 2) Prevent duplicate webhook processing
  const alreadyHandled = await WebhookLog.findOne({ eventId });
  if (alreadyHandled) {
    Logger.info(`Duplicate Paystack webhook ignored: ${eventId}`);
    return res
      .status(200)
      .json({ message: `Duplicate webhook ignored: ${eventId}` });
  }
  await WebhookLog.create({ eventId });

  // 3) Process charge.success event
  if (event === "charge.success" && data.status === "success") {
    try {
      const verifyRes = await axios.get(
        `https://api.paystack.co/transaction/verify/${data.reference}`,
        {
          headers: {
            Authorization: `Bearer ${config.PAYSTACK_SECRET_KEY}`,
          },
        }
      );

      const verification = verifyRes.data.data;
      if (verification.status !== "success") {
        Logger.error(`Paystack verification failed for ${data.reference}`);
        return res.status(400).json({ message: "Verification failed" });
      }

      const [, fineId] = txRef.split("-");
      const amountPaid = parseFloat(verification.amount) / 100;

      const fine = await Fine.findById(fineId).populate(
        "borrowRecord borrower"
      );
      if (!fine) {
        Logger.error(`No fine found for ID ${fineId}`);
      } else if (fine.amount !== amountPaid) {
        Logger.error(
          `Amount mismatch: expected ${fine.amount}, got ${amountPaid}`
        );
      } else {
        // Mark fine as paid
        fine.isPaid = true;
        fine.paidAt = new Date();
        await fine.save();

        // Auto-return book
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

        Logger.info(`✅ Fine ${fineId} paid via Paystack and book returned`);
      }
    } catch (error) {
      Logger.error("Error processing Paystack webhook", error);
      return res.status(500).json({
        message: "Error processing Paystack webhook",
        details: (error as Error).message,
      });
    }
  }

  res.status(200).json({ received: true });
};

export default paystackWebhook;
