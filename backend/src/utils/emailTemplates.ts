export const verifyEmailTemplate = (
  username: string,
  verificationUrl: string
) => `
  <div style="font-family: Arial, sans-serif; line-height: 1.6;">
    <h2>Welcome, ${username}!</h2>
    <p>Thank you for registering. Please verify your email address by clicking the button below:</p>
    <a href="${verificationUrl}" style="
      display: inline-block;
      padding: 10px 20px;
      color: white;
      background-color: #007BFF;
      text-decoration: none;
      border-radius: 5px;
    ">
      Verify Email
    </a>
    <p>This link will expire in 1 hour.</p>
    <p>If you didn’t request this, you can ignore this email.</p>
    <hr />
    <small>This is an automated email from Book Library API.</small>
  </div>
`;

export const verifyResetPasswordEmailTemplate = (
  name: string,
  otp: string,
  resetUrl: string
) =>
  `
      <div style="font-family: sans-serif; line-height: 1.5; color: #333;">
        <h2>Hi ${name},</h2>
        <p>You requested to reset your password.</p>
        <p><strong>OTP:</strong>${otp}</p>
        <p>Please click the button below to proceed:</p>
        <a href="${resetUrl}" style="display: inline-block; padding: 10px 15px; background-color: #007bff; color: white; text-decoration: none; border-radius: 4px;">Reset Password</a>
        <p>If you did not request this, please ignore this email.</p>
        <p>Best regards,<br/>Book Library Team</p>
      </div>
    `;

export const passwordChangedEmail = (name: string) => `
    <div style="font-family: sans-serif; line-height: 1.5; color: #333;">
      <h2>Password Changed Successfully</h2>
      <p>Hello ${name},</p>
      <p>Your password has just been changed. If this wasn't you, please contact support or reset your password immediately.</p>
      <br />
      <p>— Your Book Library Team</p>
    </div>
  `;

export const overdueEmailTemplate = (
  name: string,
  // email: string,
  title: string,
  fine: number
) => `

  <div style="font-family: sans-serif; line-height: 1.5; color: #333;">
      <h2>Reminder: Book Overdue</h2>
      <p>Hello ${name},</p>
      <p>The book <strong>${title}</strong> is overdue.</p>
      <p>You have incurred a fine of <strong>₦${fine.toFixed(2)}</strong>.</p>
    
      <p>Please return the book as soon as possible to avoid more fines.</p>
      <br />
      <p>— Your Book Library Team</p>
    </div>
`;


export const successfulFinePaymntTemplate = (
  // email: string,
  name:string,
  fineId: string,
) => `

  <div style="font-family: sans-serif; line-height: 1.5; color: #333;">
      <h2>Overdue Fine Successfull Payment</h2>
      <p>Hello ${name},</p>
      <h2>Payment Received</h2><p>Thank you for paying your fine (ID: ${fineId}).</p>
      <br />
      <p>— Your Book Library Team</p>
    </div>
`;
