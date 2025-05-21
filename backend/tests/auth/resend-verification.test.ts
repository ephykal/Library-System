// import * as crypto from "crypto";
import { Request, Response } from "express";
// import bcrypt from "bcrypt";
import User from "../../src/model/userModel";
import { resendVerificationEmail } from "../../src/controllers/userController";
import { hashToken } from "../../src/utils/hashToken";
// import { Logger } from "../../src/utils/logger";
import { sendVerificationEmail } from "../../src/config/sendEmail";
// import generateToken from "../../src/utils/generateToken";

jest.mock("../../src/model/userModel");
jest.mock("../../src/utils/hashToken");
// jest.mock("../../src/utils/logger");
jest.mock("../../src/config/sendEmail");

// const mockUserSave = jest.fn();

const mockReq = (body: any): Partial<Request> => ({ body });
const mockRes = (): Partial<Response> => {
  const res: any = {};
  res.status = jest.fn(() => res);
  res.json = jest.fn(() => res);
  res.send = jest.fn(() => res);
  return res;
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe("resendVerificationEmail", async () => {
  const user = {
    name: "Unverified User",
    email: "user@example.com",
    isVerified: false,
    save: jest.fn(),
  };
  (User.findOne as jest.Mock).mockResolvedValue(user);
  (sendVerificationEmail as jest.Mock).mockResolvedValue(true);
  (hashToken as jest.Mock).mockReturnValue("newHashedToken");

  const req = mockReq({ email: user.email });
  const res = mockRes();

  await resendVerificationEmail(req as Request, res as Response);

  expect(user.save).toHaveBeenCalled();
  expect(sendVerificationEmail).toHaveBeenCalledWith(
    user.email,
    expect.any(String),
    user.name
  );

  expect(res.status).toHaveBeenCalledWith(200);

  expect(res.json).toHaveBeenCalledWith({
    message: "Verification email resent",
  });

  it("should return error if user is already verified", async () => {
    const user = {
      email: "verified@example.com",
      isVerified: true,
    };

    (User.findOne as jest.Mock).mockResolvedValue(user);

    const req = mockReq({ email: user.email });
    const res = mockRes();

    await resendVerificationEmail(req as Request, res as Response);

    expect(res.status).toHaveBeenCalledWith(400);

    expect(res.json).toHaveBeenCalledWith({ message: "User already verified" });
  });

  it("should return error if user not found", async () => {
    (User.findOne as jest.Mock).mockResolvedValue(user);

    const req = mockReq({ email: "nonexistent@example.com" });
    const res = mockRes();

    await resendVerificationEmail(req as Request, res as Response);

    expect(res.status).toHaveBeenCalledWith(404);

    expect(res.json).toHaveBeenCalledWith({
      message: "User with the email not found",
    });
  });
});
