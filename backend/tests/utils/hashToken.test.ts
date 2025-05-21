import { hashToken, hashOtp } from "../../src/utils/hashToken";

describe("hashToken", () => {
  it("Should return a SHA256 hash of a token", () => {
    const token = "my-secret-token";
    const hashed = hashToken(token);

    expect(typeof hashed).toBe("string");
    expect(hashed).toHaveLength(64);
  });

  it("should return consistent hash for the same token", () => {
    const token = "consistent-token";
    const firstToken = hashToken(token);
    const secondToken = hashToken(token);

    expect(firstToken).toBe(secondToken);
  });
});

describe("hashOTP", () => {
  it("should return a SHA256 hash of a OTP", () => {
    const otp = "123456";
    const hashed = hashOtp(otp);

    expect(typeof hashed).toBe("string");
    expect(hashed).toHaveLength(64);
  });

  it("should return consistent hash for the same otp", () => {
    const otp = "consistent otp";
    const hashed = hashOtp(otp);
    const firstOTP = hashed;
    const secondOTP = hashed;

    expect(firstOTP).toBe(secondOTP);
  });
});
