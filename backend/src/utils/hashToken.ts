import * as crypto from "crypto";

export const hashToken = (token: string) =>
  crypto.createHash("sha256").update(token).digest("hex");

export const hashOtp = (otp: string) =>
  crypto.createHash("sha256").update(otp).digest("hex");
