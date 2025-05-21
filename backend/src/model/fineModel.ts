import mongoose, { Document, Schema } from "mongoose";

export interface IFine extends Document {
  borrower: mongoose.Types.ObjectId;
  borrowRecord: mongoose.Types.ObjectId;
  amount: number;
  isPaid: boolean;
  dueDate: Date;
  paidAt?: Date;
  method: "stripe" | "paypal" | "flutterwave";
}

const fineSchema: Schema<IFine> = new mongoose.Schema<IFine>(
  {
    borrower: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    borrowRecord: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Borrow",
      required: true,
    },
    amount: { type: Number, required: true },
    dueDate: { type: Date, required: true },
    isPaid: { type: Boolean, default: false },
    paidAt: { type: Date },
    method: {
      type: String,
      enum: ["stripe", "paypal", "flutterwave"],
    },
  },
  { timestamps: true }
);

const Fine = mongoose.model<IFine>("Fine", fineSchema);

export default Fine;
