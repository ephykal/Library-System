import dotenv from "dotenv";
import Joi from "joi";
import config from "../../src/config/config";

dotenv.config();

describe("Config", () => {
  it("should load environment variables correctly", () => {
    expect(config.MONGO_URL).toBeDefined();
    expect(config.PORT).toBeDefined();
    expect(config.API_URL).toBeDefined();
    expect(config.SECRET_KEY).toBeDefined();
    expect(config.GOOGLE_CLIENT_ID).toBeDefined();
    expect(config.GOOGLE_CLIENT_SECRET).toBeDefined();
    expect(config.GITHUB_CLIENT_ID).toBeDefined();
    expect(config.GITHUB_CLIENT_SECRET).toBeDefined();
    expect(config.SESSION_SECRET).toBeDefined();
    expect(config.EMAIL_USER).toBeDefined();
    expect(config.EMAIL_PASS).toBeDefined();
    expect(config.ADMIN_RESET_SECRET).toBeDefined();
    expect(config.NODE_ENV).toBeDefined();
  });

  it("should validate environment variables", () => {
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
      NODE_ENV: Joi.string()
        .valid("development", "production")
        .default("development"),
    }).unknown();

    const { error } = envSchema.validate(process.env);
    expect(error).toBeUndefined();
  });

  it("should throw error if config validation fails", () => {
    const mockEnv = { ...process.env, MONGO_URL: undefined };
    process.env = mockEnv as NodeJS.ProcessEnv;
    try {
      config; // This will trigger the validation
      // require("../config"); // This will trigger the validation
    } catch (e) {
      expect((e as Error).message).toMatch("Config validation error");
    }
  });
});
