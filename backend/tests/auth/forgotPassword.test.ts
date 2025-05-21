import { forgotPassword } from "../../src/controllers/forgotPasswordController.ts";
import { Request, Response } from "express";
import User from "../../src/model/userModel";
import { hashToken, hashOtp } from "../../src/utils/hashToken";
import { sendResetPasswordEmail } from "../../src/config/sendEmail";
import { Logger } from "../../src/utils/logger";

import config from "../../src/config/config";

jest.mock("../../src/model/userModel");
jest.mock("../../src/utils/logger");
jest.mock("../../src/config/sendEmail");
jest.mock("../../src/utils/hashToken");

describe("forgotPassword", () => {
  const mockRequest = (body: any): Partial<Request> => ({ body });

  const mockResponse = (): Partial<Response> => {
    const res: Partial<Response> = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);

    return res;
  };

  const mockUser = {
    email: "test@example.com",
    name: "Test User",
    role: "user",
    authProvider: "local",
    save: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should return 400 if email is not provided", async () => {
    const req = mockRequest({}) as Request;
    const res = mockResponse() as Response;

    await forgotPassword(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: "Email is required" });
  });

  it("should return 404 if user is not found", async () => {
    (User.findOne as jest.Mock).mockResolvedValue(null);

    const req = mockRequest({ email: "notfound@example.com" }) as Request;

    const res = mockResponse() as Response;

    await forgotPassword(req, res);

    expect(res.status).toHaveBeenCalledWith(404);

    expect(res.json).toHaveBeenCalledWith({
      message: "No user found with the given email",
    });
  });

  it("should reject non-local auth provider", async () => {
    const user = { ...mockUser, authProvider: "google" };
    (User.findOne as jest.Mock).mockResolvedValue(user);

    const req = mockRequest({ email: user.email }) as Request;

    const res = mockResponse() as Response;

    await forgotPassword(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "Password reset is not avaliable for google accounts",
    });
  });

  it("should reject admin reset without secret", async () => {
    const adminUser = { ...mockUser, role: "admin", authProvider: "local" };
    (User.findOne as jest.Mock).mockResolvedValue(adminUser);

    const req = mockRequest({ email: adminUser.email }) as Request;

    const res = mockResponse() as Response;

    await forgotPassword(req, res);

    expect(res.status).toHaveBeenCalledWith(403);

    expect(res.json).toHaveBeenCalledWith({
      message: "You are not authorize to reset admin password",
    });
  });

  it("should send reset email for valid request", async () => {
    const user = { ...mockUser, save: jest.fn() };

    (User.findOne as jest.Mock).mockResolvedValue(user);
    (hashToken as jest.Mock).mockReturnValue("hashedToken");
    (hashOtp as jest.Mock).mockReturnValue("hashedOtp");
    (sendResetPasswordEmail as jest.Mock).mockResolvedValue(true);

    const req = mockRequest({
      email: user.email,
      adminSecret: config.ADMIN_RESET_SECRET,
    }) as Request;

    const res = mockResponse() as Response;

    await forgotPassword(req, res);

    expect(res.status).toHaveBeenCalledWith(200);

    expect(user.save).toHaveBeenCalledWith({ validateBeforeSave: false });
    expect(sendResetPasswordEmail).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: "Reset link sent. Please check your email.",
    });
  });

  it("should handle internal errors", async () => {
    (User.findOne as jest.Mock).mockImplementation(() => {
      throw new Error("DB error");
    });

    const req = mockRequest({ email: "test@example.com" }) as Request;
    const res = mockResponse() as Response;

    await forgotPassword(req, res);

    expect(Logger.error).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      details: "DB error",
      errMessage: "Forgot password failed",
    });
  });
});
