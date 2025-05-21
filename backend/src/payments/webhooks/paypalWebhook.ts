import { Request, Response } from "express";
import axios from "axios";
import config from "../../config/config";
import Fine from "../../model/fineModel";
import Borrow from "../../model/borrowBookModel";
import WebhookLog from "../../model/webhookLogModel";
import { sendFinePaymentSuccessEmail } from "../../config/sendEmail";
import { Logger } from "../../utils/logger";

const paypalWebhook = async (req: Request, res: Response) => {
  const eventBody = req.body;

  // 1) Event type and transaction info
  const eventType = eventBody.event_type;
  const resource = eventBody.resource;
  const eventId = eventBody.id;
  const txRef = resource.invoice_id; // This should be something like "paypal-<fineId>"

  // 2) Idempotency check
  const alreadyHandled = await WebhookLog.findOne({ eventId });
  if (alreadyHandled) {
    Logger.info(`Duplicate PayPal webhook ignored: ${eventId}`);
    return res
      .status(200)
      .json({ message: `Duplicate webhook ignored: ${eventId}` });
  }
  await WebhookLog.create({ eventId });

  // 3) Handle the payment event
  if (
    eventType === "CHECKOUT.ORDER.APPROVED" ||
    eventType === "PAYMENT.CAPTURE.COMPLETED"
  ) {
    try {
      // Optional: verify using PayPal API if needed
      const accessTokenRes = await axios.post(
        `https://api-m.paypal.com/v1/oauth2/token`,
        new URLSearchParams({ grant_type: "client_credentials" }),
        {
          headers: {
            Authorization:
              "Basic " +
              Buffer.from(
                `${config.PAYPAL_CLIENT_ID}:${config.PAYPAL_CLIENT_SECRET}`
              ).toString("base64"),
            "Content-Type": "application/x-www-form-urlencoded",
          },
        }
      );

      const accessToken = accessTokenRes.data.access_token;

      const verifyRes = await axios.get(
        `https://api-m.paypal.com/v2/checkout/orders/${resource.id}`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );

      const verification = verifyRes.data;

      if (verification.status !== "COMPLETED") {
        Logger.error(`PayPal verification failed for ${resource.id}`);
        return res.status(400).json({ message: "PayPal verification failed" });
      }

      const [, fineId] = txRef.split("-");
      const amountPaid = parseFloat(resource.amount?.value || "0");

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

        Logger.info(`✅ Fine ${fineId} paid via PayPal and book returned`);
      }
    } catch (error) {
      Logger.error("Error in PayPal webhook processing", error);
      return res.status(500).json({
        message: "Error processing PayPal webhook",
        details: (error as Error).message,
      });
    }
  }

  res.status(200).json({ received: true });
};

export default paypalWebhook;
