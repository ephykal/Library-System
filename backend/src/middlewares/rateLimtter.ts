import rateLimit from "express-rate-limit";

export const resendVerificationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 3, // limit each IP/email to 3 requests per window
  message: {
    status: 429,
    message: "Too many requests. Please try again after 15 minutes.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

export const forgotPasswordLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 15 hour
  max: 3,
  message: {
    status: 429,
    message: "Too many password reset requests. Try again later.",
  },
});
