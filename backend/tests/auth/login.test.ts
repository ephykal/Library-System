// import * as crypto from "crypto";
import { Request, Response } from "express";
import bcrypt from "bcrypt";
import User from "../../src/model/userModel";
import { loginUser } from "../../src/controllers/userController";
// import { hashToken } from "../../src/utils/hashToken";
// import { Logger } from "../../src/utils/logger";
// import { sendVerificationEmail } from "../../src/config/sendEmail";
import generateToken from "../../src/utils/generateToken";

jest.mock("../../src/model/userModel");
// jest.mock("../../src/utils/hashToken");
// jest.mock("../../src/utils/logger");
// jest.mock("../../src/config/sendEmail");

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

describe("loginUser", () => {
  it("should login a verified admin and return token", async () => {
    const mockToken = "jwt-token";
    const user = {
      _id: "adminId123",
      email: "admin@example.com",
      password: "@Password1234",
      role: "admin",
      isVerified: true,
    };

    (User.findOne as jest.Mock).mockResolvedValue(user);
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);
    jest.mocked(generateToken).default = jest.fn(() => mockToken);

    const req = mockReq({
      email: user.email,
      password: "correctPassword",
    });

    const res = mockRes();

    await loginUser(req as Request, res as Response);

    expect(User.findOne).toHaveBeenCalledWith({ email: user.email });
    expect(bcrypt.compare).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: "Admin logged in successfully",
      token: mockToken,
    });
  });

  it("should login a verified regular user", async () => {
    const user = {
      _id: "user123",
      email: "user@example.com",
      password: "hashedPassword",
      role: "user",
      isVerified: true,
    };

    (User.findOne as jest.Mock).mockResolvedValue(user);
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);

    const req = mockReq({
      email: user.email,
      password: "correctPasssword",
    });
    const res = mockRes();

    await loginUser(req as Request, res as Response);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: "User successufully logged in",
    });
  });

  it("should reject login with unverified email", async () => {
    const user = {
      email: "user@example.com",
      password: "hashedPassword",
      role: "user",
      isVerified: false,
    };

    (User.findOne as jest.Mock)
      .mockResolvedValue(user)(bcrypt.compare as jest.Mock)
      .mockResolvedValue(true);

    const req = mockReq({
      email: user.email,
      password: "correctPassword",
    });

    const res = mockRes();

    await loginUser(req as Request, res as Response);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      message:
        "User not yet verified, please verify your email before proceeding to login",
    });
  });

  it("should reject login with unverified admin", async () => {
    const user = {
      email: "user@example.com",
      password: "hashedPassword",
      role: "role",
      isVerified: false,
    };

    (User.findOne as jest.Mock)
      .mockResolvedValue(user)(bcrypt.compare as jest.Mock)
      .mockResolvedValue(true);

    const req = mockReq({
      email: user.email,
      password: "correctPassword",
    });

    const res = mockRes();

    await loginUser(req as Request, res as Response);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      message:
        "User not yet verified, please verify your email before proceeding to login",
    });
  });

  it("should reject login with invalid credentials", async () => {
    (User.findOne as jest.Mock).mockResolvedValue(null);

    const req = mockReq({
      email: "noexistent@example.com",
      password: "wrongpassword",
    });

    const res = mockRes();

    await loginUser(req as Request, res as Response);

    expect(res.status).toHaveBeenCalledWith(401);

    expect(res.json).toHaveBeenCalledWith({
      message: "Email and password are invalid",
    });
  });

  it("should reject if eamil or password is missing", async () => {
    const req = mockReq({});
    const res = mockRes();

    await loginUser(req as Request, res as Response);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "Email and password are required",
    });
  });
});
