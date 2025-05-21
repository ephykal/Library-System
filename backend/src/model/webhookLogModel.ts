import mongoose, { Document, Schema } from "mongoose";

export interface IWebhookLog extends Document {
  eventId: string;
  // event: String,
  payload: mongoose.Schema.Types.Mixed;
  status: string;
  message: string;
  timestamp: Date;
}

const webhookLogSchema: Schema<IWebhookLog> = new mongoose.Schema<IWebhookLog>(
  {
    eventId: { type: String },
    payload: { type: String },
    status: { type: String },
    message: { type: String },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const WebhookLog = mongoose.model("WebhookLog", webhookLogSchema);

export default WebhookLog;
