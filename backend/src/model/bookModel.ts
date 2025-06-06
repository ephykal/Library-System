import mongoose, { Schema, Document, Model } from "mongoose";

export interface IBook extends Document {
  title: string;
  authors: string[];
  genre: string;
  isbn: string;
  description: string;
  publicationDate: Date;
  availableCopies: number;
  coverImage?: string;
  addedBy?: mongoose.Schema.Types.ObjectId;
  isAvailable: boolean;
  pages?: number;
  subjects?: string[];
  publisher?: string;
  records?: string[];
}

const bookSchema: Schema<IBook> = new Schema<IBook>(
  {
    title: {
      type: String,
      required: [true, "Please add a book title"],
      trim: true,
      maxlength: [500, "Max length can not exceed 500 characters"],
      minlengh: [3, "Minimum length can not be less than 3 characters"],
    },
    isbn: {
      type: String,
      required: [true, "please add an isbn"],
      trim: true,
      unique: true,
      maxlength: [50, "Max length can not exceed 50 characters"],
      minlength: [3, "Minimum length can not be less than 3 characters"],
    },
    authors: {
      type: [String],
      required: [true, "please add at leaset one author"],
      trim: true,
      maxlength: [500, "Max length can not exceed 500 characters"],
      minlength: [3, "Minimum length can not be less than 3 characters"],
      validate: [
        (val: string[]) => val.length > 0,
        "At least one author is required",
      ],
    },
    genre: {
      type: String,
      required: [true, "Please add the type of genre"],
      trim: true,
      maxlength: [20, "Maxlength can not exceed 20 characters"],
      minlength: [3, "minimum length can not be less than 3 characters"],
    },
    description: {
      type: String,
      required: [true, "Please add book description"],
      trim: true,
      maxlength: [5000, "Maxlength can not exceed 5000 characters"],
      minlength: [3, "minimum length can not be less than 3 characters"],
    },
    coverImage: {
      type: String,
    },
    availableCopies: {
      type: Number,
      default: 5,
      required: [true, "please add the number of available copies"],
    },
    publicationDate: { type: Date, required: true },
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      // required: true,
    },
    isAvailable: { type: Boolean, default: true },
    pages: {
      type: Number,
      required: [true, "Please the number of book pages"],
    },
    publisher: { type: String },
    subjects: {
      type: [String],
    },
    records: { type: [String] },
  },
  { timestamps: true }
);

const Book: Model<IBook> = mongoose.model<IBook>("Book", bookSchema);

export default Book;
