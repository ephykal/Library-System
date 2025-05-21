import { Request, Response } from "express";
import { resetPassword } from "../../src/controllers/resetPasswordController";
import User from "../../src/model/userModel";
import { hashToken, hashOtp } from "../../src/utils/hashToken";
import { successfulPasswordResetEmail } from "../../src/config/sendEmail";

jest.mock("../../src/model/userModel.ts");
jest.mock("../../src/utils/hashToken.ts");
jest.mock("../../src/config/sendEmail.ts");

const mockRequest = (query: any, body: any): Partial<Request> => ({
  query,
  body,
});

const mockResponse = (): Partial<Response> => {
  const res: Partial<Response> = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

const mockUser = {
  email: "test@example.com",
  name: "John",
  role: "user",
  password: "OldPassword123!",
  resetPasswordToken: "hashedToken",
  resetPasswordExpires: new Date(Date.now() + 3600000),
  resetPasswordOTP: "hashedOtp",
  resetPasswordOTPExpires: new Date(Date.now() + 3600000),
  comparePassword: jest.fn(),
  save: jest.fn(),
};

describe("resetPassword", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should return 400 if reset link is invalid (missing email or token)", async () => {
    const req = mockRequest({}, {}) as Request;
    const res = mockResponse() as Response;

    await resetPassword(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: "Invalid reset link" });
  });

  it("should return 400 if required fields are missing", async () => {
    const req = mockRequest(
      { email: "test@example.com", token: "someToken" },
      { otp: "", newPassword: "", confirmPassword: "" }
    ) as Request;
    const res = mockResponse() as Response;

    await resetPassword(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "Missing required fields",
    });
  });

  it("should return 404 if user not found", async () => {
    (hashToken as jest.Mock).mockReturnValue("hashedToken");
    (User.findOne as jest.Mock).mockResolvedValue(null);

    const req = mockRequest(
      { email: "notfound@example.com", token: "token" },
      {
        otp: "123456",
        newPassword: "NewPass123!",
        confirmPassword: "NewPass123!",
      }
    ) as Request;
    const res = mockResponse() as Response;

    await resetPassword(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "Invalid or expired password reset token or otp",
    });
  });

  it("should return 400 if OTP is incorrect", async () => {
    (hashToken as jest.Mock).mockReturnValue("hashedToken");
    (hashOtp as jest.Mock).mockReturnValue("hashedOtpWrong");
    (User.findOne as jest.Mock).mockResolvedValue(mockUser);

    const req = mockRequest(
      { email: "test@example.com", token: "token" },
      {
        otp: "123456",
        newPassword: "NewPass123!",
        confirmPassword: "NewPass123!",
      }
    ) as Request;

    const res = mockResponse() as Response;
    await resetPassword(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: "Invalid OTP" });
  });

  it("should return 400 if passwords do not match", async () => {
    (hashToken as jest.Mock).mockReturnValue("hashedToken");
    (hashOtp as jest.Mock).mockReturnValue("hashedOtp");
    (User.findOne as jest.Mock).mockResolvedValue(mockUser);

    const req = mockRequest(
      { email: "test@example.com", token: "token" },
      {
        otp: "123456",
        newPassword: "NewPass123!",
        confirmPassword: "Mismatch123!",
      }
    ) as Request;

    const res = mockResponse() as Response;
    await resetPassword(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "Passwords do not match",
    });
  });

  it("should return 400 if new password is same as old password", async () => {
    (hashToken as jest.Mock).mockReturnValue("hashedToken");
    (hashOtp as jest.Mock).mockReturnValue("hashedOtp");

    (User.findOne as jest.Mock).mockResolvedValue({
      ...mockUser,
      email: "test@example.com", // make sure this matches
      resetPasswordToken: "hashedToken", // make sure this matches
      resetPasswordOTP: "hashedOtp",
      comparePassword: jest.fn().mockResolvedValue(true), // password is same
    });

    const req = mockRequest(
      { email: "test@example.com", token: "token" },
      {
        otp: "123456",
        newPassword: "OldPassword123!",
        confirmPassword: "OldPassword123!",
      }
    ) as Request;

    const res = mockResponse() as Response;
    await resetPassword(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "New password must be different from the previous password",
    });
  });

  it("should return 403 for admin without valid secret", async () => {
    (hashToken as jest.Mock).mockReturnValue("hashedToken");
    (hashOtp as jest.Mock).mockReturnValue("hashedOtp");

    const adminUser = {
      ...mockUser,
      email: "test@example.com",
      role: "admin",
      resetPasswordToken: "hashedToken",
      resetPasswordOTP: "hashedOtp",
      comparePassword: jest.fn().mockResolvedValue(false),
    };

    (User.findOne as jest.Mock).mockResolvedValue(adminUser);

    const req = mockRequest(
      { email: "test@example.com", token: "token" },
      {
        otp: "123456",
        newPassword: "AdminPass123!",
        confirmPassword: "AdminPass123!",
        adminSecret: "wrongSecret",
      }
    ) as Request;

    const res = mockResponse() as Response;
    await resetPassword(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message:
        "Admin reset password failed due to missing or invalid secret, you are not authorized to reset admin password",
    });
  });

  it("should return 400 if password doesn't meet complexity", async () => {
    (hashToken as jest.Mock).mockReturnValue("hashedToken");
    (hashOtp as jest.Mock).mockReturnValue("hashedOtp");

    (User.findOne as jest.Mock).mockResolvedValue({
      ...mockUser,
      email: "test@example.com",
      resetPasswordToken: "hashedToken",
      resetPasswordOTP: "hashedOtp",
      comparePassword: jest.fn().mockResolvedValue(false),
    });

    const req = mockRequest(
      { email: "test@example.com", token: "token" },
      {
        otp: "123456",
        newPassword: "short",
        confirmPassword: "short",
      }
    ) as Request;

    const res = mockResponse() as Response;
    await resetPassword(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message:
        "Password must be at least 8 characters long and include uppercase, lowercase, number, and special character.",
    });
  });

  it("should successfully reset password", async () => {
    (hashToken as jest.Mock).mockReturnValue("hashedResetToken");
    (hashOtp as jest.Mock).mockReturnValue("hashedOtp");

    const mockSave = jest.fn();

    (User.findOne as jest.Mock).mockResolvedValue({
      ...mockUser,
      email: "user@example.com",
      name: "John",
      resetPasswordToken: "hashedResetToken",
      resetPasswordOTP: "hashedOtp",
      comparePassword: jest.fn().mockResolvedValue(false),
      save: mockSave,
    });

    const req = mockRequest(
      { email: "user@example.com", token: "resetToken" },
      {
        otp: "123456",
        newPassword: "NewPassword1@",
        confirmPassword: "NewPassword1@",
      }
    ) as Request;

    const res = mockResponse() as Response;

    await resetPassword(req, res);

    expect(User.findOne).toHaveBeenCalledWith({
      email: "user@example.com",
      resetPasswordToken: "hashedResetToken",
      resetPasswordExpires: expect.any(Date),
      resetPasswordOTP: "hashedOtp",
      resetPasswordOTPExpires: expect.any(Date),
    });

    expect(successfulPasswordResetEmail).toHaveBeenCalledWith(
      "user@example.com",
      "John"
    );
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: "Password has been reset successfully",
    });
  });

  it("should handle internal server error", async () => {
    (User.findOne as jest.Mock).mockImplementation(() => {
      throw new Error("DB error");
    });

    const req = mockRequest(
      { email: "test@example.com", token: "token" },
      {
        otp: "123456",
        newPassword: "NewPass123!",
        confirmPassword: "NewPass123!",
      }
    ) as Request;

    const res = mockResponse() as Response;
    await resetPassword(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      errMessage: "Reset password failed",
      details: "DB error",
    });
  });
});
