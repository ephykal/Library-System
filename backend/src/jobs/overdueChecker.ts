import cron from "node-cron";
import Borrow from "../model/borrowBookModel";
import { Logger } from "../utils/logger";
// import { updateOverdueBooks } from "./updateOverdueStatus";


export const checkOverdueBooks = cron.schedule(
  "0 0 * * *", 
  async () => {
    try {
      // updateOverdueBooks();
      Logger.info("⏰ Running scheduled overdue book check...");

      const now = new Date();

      const result = await Borrow.updateMany(
        { dueDate: { $lt: now }, status: "borrowed" },
        { $set: { status: "overdue" } }
      );

      Logger.info(`📚 ${result.modifiedCount} book(s) marked as overdue.`);
    } catch (error) {
      Logger.error("🚨 Error checking for overdue books", error);
    }
  },
  {
    scheduled: true,
    timezone: "Africa/Lagos", // or whatever your server uses
  }
);
