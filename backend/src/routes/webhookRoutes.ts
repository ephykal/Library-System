import express from "express";

import flutterwaveWebhook from "../payments/webhooks/flutterwaveWebhook";
import paystackWebhook from "../payments/webhooks/paystackWebhook";
import paypalWebhook from "../payments/webhooks/paypalWebhook";

const router = express.Router();

router.post("/paystack", express.json({ type: "*/*" }), paystackWebhook);

router.post("/flutterwave", express.json({ type: "*/*" }), flutterwaveWebhook);

router.post("/paypal", express.json(), paypalWebhook);

export default router;
