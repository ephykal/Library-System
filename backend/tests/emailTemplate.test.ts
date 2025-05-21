import {
  verifyEmailTemplate,
  verifyResetPasswordEmailTemplate,
  passwordChangedEmail,
} from "../src/utils/emailTemplates";

describe("Email Template Utilities", () => {
  it("should generate a verification email with username and URL", () => {
    const name = "John";
    const url = "https://example.com/verify";

    const html = verifyEmailTemplate(name, url);

    expect(html).toContain(name);
    expect(html).toContain(url);
    expect(html).toContain("Verify Email");
    expect(html).toContain("<a href=");
  });

  it("should generate a reset password email with name, otp and URL", () => {
    const name = "Alice";
    const otp = "123456";
    const url = "https://example.com/verify";

    const html = verifyResetPasswordEmailTemplate(name, otp, url);

    expect(html).toContain(name);
    expect(html).toContain(otp);
    expect(html).toContain(url);
    expect(html).toContain("Reset Password");
  });

  it("Shoulg generate a password changed notification email", () => {
    const name = "Emily";
    const html = passwordChangedEmail(name);

    expect(html).toContain(name);
    expect(html).toContain("Password Changed Successfully");
    expect(html).toContain("Your password has just been changed");
  });
});
