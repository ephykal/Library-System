import mongoose, { Document, Schema } from "mongoose";

export interface IBorrowBook extends Document {
  user: mongoose.Types.ObjectId;
  book: mongoose.Types.ObjectId;
  borrowDate: Date;
  dueDate: Date;
  returnedAt: Date;
  isReturned: boolean;
  status: "borrowed" | "returned" | "overdue";
  fine: number;
  isOverdue: boolean;
}

const borrowBookSchema: Schema<IBorrowBook> = new Schema<IBorrowBook>(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Book",
      required: true,
    },
    borrowDate: { type: Date, default: Date.now },
    dueDate: { type: Date, required: true },
    returnedAt: { type: Date },
    isReturned: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["borrowed", "returned", "overdue"],
      default: "borrowed",
    },
    fine: {
      type: Number,
      default: 0,
    },
    // isOverdue: {
    //   type: Boolean,
    //   default: false,
    // },
  },
  { timestamps: true }
);

const Borrow = mongoose.model<IBorrowBook>("Borrow", borrowBookSchema);

export default Borrow;
