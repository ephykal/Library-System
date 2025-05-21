// import * as crypto from "crypto";
import { Request, Response } from "express";
// import bcrypt from "bcrypt";
import User from "../../src/model/userModel";
import { verifyEmail } from "../../src/controllers/userController";
import { hashToken } from "../../src/utils/hashToken";
// import { Logger } from "../../src/utils/logger";
// import { sendVerificationEmail } from "../../src/config/sendEmail";

jest.mock("../../src/model/userModel");
jest.mock("../../src/utils/hashToken");
// jest.mock("../../src/utils/logger");
// jest.mock("../../src/config/sendEmail");

const mockUserSave = jest.fn();

const fakeUser = {
  name: "Test user",
  email: "test@example.com",
  password: "@hashedPassword1",
  role: "user",
  save: mockUserSave,
  isVerified: false,
  verificationToken: "hashed",
  verificationTokenExpiresIn: Date.now() + 3600000,
};

// const mockReq = (body: any): Partial<Request> => ({ body });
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

describe("verifyEmail", () => {
  it("should verify email with valid token", async () => {
    (hashToken as jest.Mock).mockReturnValue("hashed123");
    (User.findOne as jest.Mock).mockResolvedValue({
      ...fakeUser,
      save: jest.fn().mockResolvedValue(true),
    });

    const req: Partial<Request> = {
      query: { email: "test@example.com", emailToken: "rawToken123" },
    };

    const res = mockRes();

    await verifyEmail(req as Request, res as Response);

    expect(hashToken).toHaveBeenCalledWith("rawToken123");
    expect(User.findOne).toHaveBeenLastCalledWith({
      email: "test@example.com",
      verificationToken: "rawToken123",
      verificationTokenExpiresIn: expect.any(Object),
    });

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.send).toHaveBeenCalledWith(
      expect.stringContaining("Email verified successfully")
    );
  });

  it("should fail on missing token or email", async () => {
    const req = {
      query: {},
    } as Request;

    const res = mockRes();

    await verifyEmail(req, res as Response);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "Missing token or email",
    });
  });
});
