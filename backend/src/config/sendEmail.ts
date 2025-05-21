import nodemailer from "nodemailer";
import {
  verifyEmailTemplate,
  verifyResetPasswordEmailTemplate,
  passwordChangedEmail,
  overdueEmailTemplate,
  successfulFinePaymntTemplate,
} from "../utils/emailTemplates";
import config from "./config";

const transporter = nodemailer.createTransport({
  service: "gmail",
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: config.EMAIL_USER,
    pass: config.EMAIL_PASS,
  },
});

export const sendVerificationEmail = async (
  email: string,
  token: string,
  username: string
) => {
  const api = config.API_URL;
  const verificationUrl = `http://localhost:2300${api}/users/verify-email?emailToken=${token}&email=${encodeURIComponent(email)}`;
  console.log(`Send this verification link to the user: ${verificationUrl}`);

  await transporter.sendMail({
    from: `Book-Lib-API <${config.EMAIL_USER}>`,
    to: email,
    subject: "Verify your email",
    html: verifyEmailTemplate(username, verificationUrl),
    // html: `<p>Click the link below to verify your email expires in 1hr:</p> <a href="${verificationUrl}">${verificationUrl}</a>`,
  });
};

export const sendResetPasswordEmail = async (
  email: string,
  token: string,
  name: string,
  otp: string
) => {
  const resetUrl = `http://localhost:2300${config.API_URL}/users/reset-password?token=${token}&email=${email}`;

  await transporter.sendMail({
    from: `Book-Lib-API <${config.EMAIL_USER}>`,
    to: email,
    subject: "Reset Your Password",
    html: verifyResetPasswordEmailTemplate(name, otp, resetUrl),
  });
};

export const successfulPasswordResetEmail = async (
  email: string,
  name: string
) => {
  await transporter.sendMail({
    from: `Book-Lib API <${config.EMAIL_USER}>`,
    to: email,
    subject: "Successful password reset",
    html: passwordChangedEmail(name),
  });
};

export const sendOverdueReminderEmail = async (
  email: string,
  name: string,
  title: string,
  fine: number
) => {
  await transporter.sendMail({
    from: `Book-Lib API <${config.EMAIL_USER}>`,
    to: email,
    subject: "📚 Overdue Book Reminder",
    html: overdueEmailTemplate(name, title, fine),
  });
};

export const sendFinePaymentSuccessEmail = async (
  email: string,
  name: string,
  fineId: string
) => {
  await transporter.sendMail({
    from: `Book-Lib API <${config.EMAIL_USER}>`,
    to: email,
    subject: "Fine Payment Successful",
    html: successfulFinePaymntTemplate(name, fineId),
  });
};
