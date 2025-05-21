import * as crypto from "crypto";
import { Request, Response } from "express";
import User from "../../src/model/userModel";
import { registerUser } from "../../src/controllers/userController";
import { hashToken } from "../../src/utils/hashToken";
import { sendVerificationEmail } from "../../src/config/sendEmail";

jest.mock("../../src/model/userModel");
jest.mock("../../src/utils/hashToken");
jest.mock("../../src/utils/logger");
jest.mock("../../src/config/sendEmail");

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

describe("registerUser", () => {
  it("should register a user and send a verification email", async () => {
    (User.findOne as jest.Mock).mockResolvedValue(null);
    (User.exists as jest.Mock).mockResolvedValue(false);
    (hashToken as jest.Mock).mockReturnValue("hashedToken123");
    (sendVerificationEmail as jest.Mock).mockResolvedValue(true);
    mockUserSave.mockResolvedValue(true);

    const req = mockReq({
      name: "Test user",
      email: "test@example.com",
      password: "@hashedPassword1",
      role: "user",
    });
    const res = mockRes();

    await registerUser(req as Request, res as Response);

    expect(User.findOne).toHaveBeenCalledWith({ email: "test@example.com" });
    expect(hashToken).toHaveBeenCalledWith();
    expect(sendVerificationEmail).toHaveBeenCalledWith(
      "test@example.com",
      expect.any(String),
      "Test User"
    );

    expect(mockUserSave).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(201);

    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "Test User",
        email: "test@example.com",
        role: "user",
        message: expect.arrayContaining([
          "User successfully registered",
          "Registered! Please verify your email",
        ]),
      })
    );
  });

  it("should not register an existing user", async () => {
    (User.findOne as jest.Mock).mockResolvedValue(fakeUser);

    const req = mockReq({
      name: "Test User",
      email: "test@example.com",
      password: "@Password1234",
      role: "user",
    });
    const res = mockRes();

    await registerUser(req as Request, res as Response);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: "User already exists" });
  });
});
