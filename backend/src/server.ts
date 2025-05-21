import app from "./app";
import config from "./config/config";
import { Logger } from "./utils/logger";
import connectDB from "./config/database";
import { checkOverdueBooks } from "./jobs/overdueChecker";
// import { updateOverdueBooks } from "./cron/updateOverdueStatus";

const port = config.PORT;

connectDB();

checkOverdueBooks.start();
// updateOverdueBooks();
console.log("✅ Overdue book checker cron job started.");

app.listen(port, () => {
  Logger.info(`App running on ${port}`);
});
