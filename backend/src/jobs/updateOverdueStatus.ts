import Borrow from "../model/borrowBookModel";
import { sendOverdueReminderEmail } from "../config/sendEmail";
import Fine from "../model/fineModel";
import { calculateFine } from "../utils/calculateFine";
import { Logger } from "../utils/logger";

export const updateOverdueBooks = async () => {
  try {
    Logger.info("Running overdue book check...");

    const now = new Date();

    const overdueBorrows = await Borrow.find({
      dueDate: { $lt: now },
      status: "overdue",
    })
      .populate<{
        user: { _id: string; name: string; email: string };
        book: { title: string };
      }>("user", "_id name email")
      .populate("book");

    Logger.info(`Found ${overdueBorrows.length} overdue borrow records.`);

    for (const borrow of overdueBorrows) {
      if (!borrow.user || typeof borrow.user !== "object") {
        Logger.warn(`User details missing for borrow record ${borrow._id}`);
        continue;
      }

      const daysLate = Math.floor(
        (now.getTime() - borrow.dueDate.getTime()) / (1000 * 60 * 60 * 24)
      );

      const fineAmount = calculateFine(daysLate);

      borrow.status = "overdue";
      borrow.fine = fineAmount;
      borrow.isReturned = false;
      await borrow.save();

      const existingFine = await Fine.findOne({ borrowRecord: borrow._id });

      if (!existingFine) {
        await Fine.create({
          borrower: borrow.user._id,
          borrowRecord: borrow._id,
          amount: fineAmount,
          dueDate: borrow.dueDate,
        });
      }

      if (!borrow.user.email) {
        Logger.warn(`No email found for user in borrow record: ${borrow._id}`);
        continue;
      }

      Logger.info(`Sending reminder to: ${borrow.user.email}`);

      try {
        await sendOverdueReminderEmail(
          borrow.user.email,
          borrow.user.name,
          borrow.book.title,
          fineAmount
        );

        Logger.info(`Reminder sent to: ${borrow.user.email}`);
      } catch (emailErr) {
        Logger.error("Failed to send overdue reminder", emailErr);
      }
    }

    Logger.info("Overdue update and reminders completed.");
  } catch (error) {
    Logger.error("Error updating overdue books", error);
  }
};
