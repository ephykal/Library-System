import config from "./config";
import mongoose from "mongoose";
import { Logger } from "../utils/logger";

const url = config.MONGO_URL;
// const url1 = config.MONGO_URL1;

const connectDB = async () => {
  try {
    await mongoose.connect(url as string, { dbName: "book-lib-api" });
    Logger.info("Connected successfully");
  } catch (error) {
    if (error instanceof Error) {
      Logger.error(
        "Can not connect to database, please check your connection and try again",
        error.message
      );
    } else {
      Logger.error("An unknown error occured while connecting to the database");
    }
    process.exit(1);
  }
};

export default connectDB;
