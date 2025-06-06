import { Request, Response, NextFunction } from "express";
import Joi from "joi";
import { Logger } from "../utils/logger";

const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

const emailRegex =
  /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;

export const validateBook = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const validateBookSchema = Joi.object({
    title: Joi.string().required().min(3).max(500).trim(),
    authors: Joi.string().required().trim().min(3).max(500),
    genre: Joi.string().trim().required().max(50).min(3),
    isbn: Joi.string().required().trim().min(3).max(50),
    description: Joi.string().required().min(3).max(5000).trim(),
    publicationDate: Joi.date().required(),
    availableCopies: Joi.number().required().min(0).default(5),
    isAvailable: Joi.boolean().default(true),
    subjects: Joi.string().optional(),
    publisher: Joi.string().optional(),
    pages: Joi.number().required(),
    records: Joi.string().optional(),
    addedBy: Joi.string().optional(),
  });

  const { error } = validateBookSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });
  if (error) {
    Logger.error("Validation error", (error as Error).message);
    return res
      .status(400)
      .json({ message: "Validation error", details: error.details[0].message });
    next();
  }
};

export const validateBookUpdateInput = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const validateBookUpdateInputSchema = Joi.object({
    title: Joi.string().required().min(3).max(50).trim(),
    author: Joi.string().required().trim().min(3).max(50),
    genre: Joi.string().trim().required().max(50).min(3),
    isbn: Joi.string().required().trim().min(3).max(50),
    description: Joi.string().required().min(3).max(50).trim(),
    publicationDate: Joi.date().required(),
    availableCopies: Joi.number().required().min(0).default(5),
    isAvailable: Joi.boolean().default(true),
  }).min(1);

  const { error } = validateBookUpdateInputSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });
  if (error) {
    Logger.error("Validation error", (error as Error).message);
    return res
      .status(400)
      .json({ message: "Validation error", details: error.details[0].message });
  }
  next();
};

export const validateUserRegInput = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const validateUserRegInputSchema = Joi.object({
    name: Joi.string().trim().required().min(2).max(255),
    email: Joi.string()
      .trim()
      .required()
      .min(2)
      .max(255)
      .pattern(emailRegex)
      .messages({
        "string.pattern.base": "please enter a valid email address",
      }),
    password: Joi.string()
      .trim()
      .required()
      .min(8)
      .max(255)
      .pattern(passwordRegex)
      .messages({
        "string.pattern.base":
          "Password must be at least 8 characters long, include at least one uppercase letter, one lowercase letter, one number, and one special character.",
      }),
    role: Joi.string().valid("user", "admin").default("user"),
  });

  const { error } = validateUserRegInputSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });
  if (error) {
    Logger.error("Validation error", (error as Error).message);
    return res
      .status(400)
      .json({ message: "Validation error", details: error.details[0].message });
  }
  next();
};

export const validateLoginInput = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const validateLoginInputSchema = Joi.object({
    email: Joi.string().required().trim().email().pattern(emailRegex),
    password: Joi.string().required().trim().pattern(passwordRegex),
  });

  const { error } = validateLoginInputSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });
  if (error) {
    Logger.error("Validation error", (error as Error).message);
    return res
      .status(400)
      .json({ message: "Validation error", details: error.details[0].message });
  }
  next();
};

export const validateBorrowBookInput = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const validateBorrowBookInputSchema = Joi.object({
    user: Joi.string().required(),
    book: Joi.string().required(),
    borrowDate: Joi.date().default(Date.now),
    dueDate: Joi.date().required(),
    returnedAt: Joi.date().optional(),
    isReturned: Joi.boolean().default(false),
    status: Joi.string().default("borrowed"),
  });

  const { error } = validateBorrowBookInputSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });
  if (error) {
    Logger.error("Validation error", (error as Error).message);
    return res
      .status(400)
      .json({ message: "Validation error", details: error.details[0].message });
  }
  next();
};

export const validateBorrowBookUpdateInput = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const validateBorrowBookInputUpdateSchema = Joi.object({
    returnedAt: Joi.date().required(),
    isReturned: Joi.boolean().default(true),
    status: Joi.string().default("returned"),
  });

  const { error } = validateBorrowBookInputUpdateSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });
  if (error) {
    Logger.error("Validation error", (error as Error).message);
    return res
      .status(400)
      .json({ message: "Validation error", details: error.details[0].message });
  }
  next();
};

export const validateFineInput = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const validateFineInputSchema = Joi.object({
    borrower: Joi.string().trim().required().id(),
    borrowRecord: Joi.string().trim().required().id(),
    amount: Joi.number().required(),
    isPaid: Joi.boolean().default(false),
    paidAt: Joi.date(),
    dueDate: Joi.date(),
  });

  const { error } = validateFineInputSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });
  if (error) {
    Logger.error("Validation error", (error as Error).message);
    return res
      .status(400)
      .json({ message: "Validation error", details: error.details[0].message });
  }
  next();
};
