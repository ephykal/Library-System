import jwt from "jsonwebtoken";
import generateToken from "../src/utils/generateToken";
import config from "../src/config/config";

describe("generateToken", () => {
  it("should generate a valid JWT with correct payload", () => {
    const userId = "12345";
    const token = generateToken(userId);

    const decoded: any = jwt.verify(token, config.SECRET_KEY as string);
    expect(decoded.userId).toBe(userId);
  });

  it("should expire in 1 day", () => {
    const token = generateToken("user123");
    const decoded: any = jwt.decode(token) as jwt.JwtPayload;

    const now = Math.floor(Date.now() / 1000);
    const expectedExp = now + 60 * 60 * 24; // 1 day in seconds

    expect(decoded.exp).toBeGreaterThan(now);
    expect(decoded.exp).toBeLessThanOrEqual(expectedExp + 5); // account for execution delay
  });
});
