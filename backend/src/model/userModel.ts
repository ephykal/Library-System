import mongoose, { Schema, Document, Model } from "mongoose";
import bcrypt from "bcrypt";
const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

const emailRegex =
  /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  role: "user" | "admin";
  facebookId?: string;
  githubId?: string;
  googleId?: string;
  isVerified: boolean;
  verificationToken: string;
  verificationTokenExpiresIn: Date;
  resetPasswordToken?: string;
  resetPasswordExpires?: Date;
  resetPasswordOTP?: string;
  resetPasswordOTPExpires?: Date;
  authProvider: "local" | "google" | "github";

  comparePassword(password: string): Promise<boolean>;
}

const userSchema: Schema<IUser> = new mongoose.Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "minimum length is 2 characters "],
      maxlength: [255, "Please note name should not exceed 50 characters"],
    },
    email: {
      type: String,
      required: [true, "username is required"],
      trim: true,
      unique: true,
      minlength: [3, "please not minimum characters should not be less than 3"],
      maxlength: [255, "maxlength should not exceed 50 characters"],
      match: [emailRegex, "Please enter a valid email"],
    },
    password: {
      type: String,
      required: function (this: IUser) {
        return !this.googleId || !this.githubId;
      },
      trim: true,
      minlength: [8, "password length should not be less than 8 characters"],
      maxlength: [255, "password length should not exceed 255 characters"],
      validate: {
        validator: function (value: string) {
          return passwordRegex.test(value);
        },
        message:
          "Password must be at least 8 characters long, include at least one uppercase letter, one lowercase letter, one number, and one special character.",
      },
    },
    role: {
      type: String,
      required: true,
      default: "user",
      enum: ["user", "admin"],
      trim: true,
    },

    facebookId: { type: String, unique: true, sparse: true },
    githubId: { type: String, unique: true, sparse: true },
    googleId: { type: String, unique: true, sparse: true },
    isVerified: { type: Boolean, default: false },
    verificationToken: { type: String },
    verificationTokenExpiresIn: { type: Date },
    resetPasswordToken: { type: String },
    resetPasswordExpires: { type: Date },
    resetPasswordOTP: { type: String },
    resetPasswordOTPExpires: { type: Date },

    authProvider: {
      type: String,
      enum: ["local", "google", "github"],
      default: "local",
    },
  },
  { timestamps: true }
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password") || this.password === undefined)
    return next();

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);

  next();
});

userSchema.methods.comparePassword = async function (password: string) {
  return bcrypt.compare(password, this.password);
};

const User: Model<IUser> = mongoose.model<IUser>("User", userSchema);

export default User;
