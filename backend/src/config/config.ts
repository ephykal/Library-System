import dotenv from "dotenv";
import Joi from "joi";

dotenv.config();

interface EnvVars {
  MONGO_URL: string;
  MONGO_URL1: string;
  PORT: number;
  API_URL: string;
  SECRET_KEY: string;
  GOOGLE_CLIENT_ID: string;
  GOOGLE_CLIENT_SECRET: string;
  GITHUB_CLIENT_ID: string;
  GITHUB_CLIENT_SECRET: string;
  SESSION_SECRET: string;
  EMAIL_USER: string;
  EMAIL_PASS: string;
  ADMIN_RESET_SECRET: string;
  CLOUDINARY_CLOUD_NAME: string;
  CLOUDINARY_API_KEY: string;
  CLOUDINARY_API_SECRET: string;
  STRIPE_SECRET_KEY: string;
  PAYPAL_CLIENT_ID: string;
  PAYPAL_CLIENT_SECRET: string;
  FLW_SECRET_KEY: string;
  CLIENT_URL: string;
  SERVER_URL: string;
  PAYSTACK_SECRET_KEY: string;
  NODE_ENV: "development" | "production";
}

const envSchema = Joi.object({
  MONGO_URL: Joi.string().uri().required(),
  MONGO_URL1: Joi.string().uri().required(),
  PORT: Joi.number().default(2300).required(),
  API_URL: Joi.string().required(),
  SECRET_KEY: Joi.string().required(),
  GOOGLE_CLIENT_ID: Joi.string().required(),
  GOOGLE_CLIENT_SECRET: Joi.string().required(),
  GITHUB_CLIENT_ID: Joi.string().required(),
  GITHUB_CLIENT_SECRET: Joi.string().required(),
  SESSION_SECRET: Joi.string().required(),
  EMAIL_USER: Joi.string().required(),
  EMAIL_PASS: Joi.string().required(),
  ADMIN_RESET_SECRET: Joi.string().required(),
  CLOUDINARY_CLOUD_NAME: Joi.string().required(),
  CLOUDINARY_API_KEY: Joi.string().required(),
  CLOUDINARY_API_SECRET: Joi.string().required(),
  STRIPE_SECRET_KEY: Joi.string().required(),
  PAYPAL_CLIENT_ID: Joi.string().required(),
  PAYPAL_CLIENT_SECRET: Joi.string().required(),
  FLW_SECRET_KEY: Joi.string().required(),
  CLIENT_URL: Joi.string().required(),
  SERVER_URL: Joi.string().required(),
  PAYSTACK_SECRET_KEY: Joi.string().required(),
  NODE_ENV: Joi.string()
    .valid("development", "production")
    .default("development"),
}).unknown();

const { error, value: envVars } = envSchema.validate(process.env);
if (error) {
  throw new Error(`Config validation error:${error.message}`);
}

const config: EnvVars = {
  MONGO_URL: envVars.MONGO_URL,
  MONGO_URL1: envVars.MONGO_URL1,
  PORT: envVars.PORT,
  NODE_ENV: envVars.NODE_ENV,
  API_URL: envVars.API_URL,
  SECRET_KEY: envVars.SECRET_KEY,
  GOOGLE_CLIENT_ID: envVars.GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET: envVars.GOOGLE_CLIENT_SECRET,
  GITHUB_CLIENT_ID: envVars.GITHUB_CLIENT_ID,
  GITHUB_CLIENT_SECRET: envVars.GITHUB_CLIENT_SECRET,
  SESSION_SECRET: envVars.SESSION_SECRET,
  EMAIL_USER: envVars.EMAIL_USER,
  EMAIL_PASS: envVars.EMAIL_PASS,
  ADMIN_RESET_SECRET: envVars.ADMIN_RESET_SECRET,
  CLOUDINARY_CLOUD_NAME: envVars.CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_API_KEY: envVars.CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET: envVars.CLOUDINARY_API_SECRET,
  STRIPE_SECRET_KEY: envVars.STRIPE_SECRET_KEY,
  PAYPAL_CLIENT_ID: envVars.PAYPAL_CLIENT_ID,
  PAYPAL_CLIENT_SECRET: envVars.PAYPAL_CLIENT_SECRET,
  FLW_SECRET_KEY: envVars.FLW_SECRET_KEY,
  CLIENT_URL: envVars.CLIENT_URL,
  SERVER_URL: envVars.SERVER_URL,
  PAYSTACK_SECRET_KEY: envVars.PAYSTACK_SECRET_KEY,
};

export default config;
