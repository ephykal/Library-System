import Borrow from "../model/borrowBookModel";
import Fine from "../model/fineModel";
import { calculateFine } from "../utils/calculateFine";
import { Logger } from "../utils/logger";

export const generateFinesForOverdueBorrows = async () => {
  try {
    const overdueBorrows = await Borrow.find({ status: "overdue" });

    const overdueIds = overdueBorrows.map((b) => b._id);
    const existingFines = await Fine.find({
      borrowRecord: { $in: overdueIds },
    }).distinct("borrowRecord");

    const overdueWithoutFines = overdueBorrows.filter(
      (borrow) => !existingFines.includes(borrow._id.toString())
    );

    for (const borrow of overdueWithoutFines) {
      const dueDate = borrow.dueDate;
      const today = new Date();
      const daysLate = Math.floor(
        (today.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24)
      );

      if (daysLate <= 0) continue;

      const fineAmount = calculateFine(daysLate);

      const fine = new Fine({
        dueDate: borrow.dueDate,
        borrowRecord: borrow._id,
        borrower: borrow.user, 
        amount: fineAmount,
        isPaid: false,
      });

      await fine.save();
      Logger.info(
        `✅ Fine created for borrow ID ${borrow._id}: ₦${fineAmount}`
      );
    }

    Logger.info("✅ Fine generation job complete");
  } catch (error) {
    Logger.error("❌ Error generating fines", error);
  }
};
