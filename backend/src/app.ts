import express, { Request, Response } from "express";
import rateLimit from "express-rate-limit";
import cors from "cors";
import helmet from "helmet";
import passport from "passport";
import session from "express-session";
import config from "./config/config";
import "./config/passportConfig";

import userRouter from "./routes/userRoutes";
import oauthRoutes from "./routes/oauthRoute";
import bookRoutes from "./routes/bookRoutes";
import borrowBookRoutes from "./routes/borrowBookRoutes";
import fineRoutes from "./routes/fineRoutes";
import paymentRoutes from "./routes/paymentRoutes";
import webhookRoutes from "./routes/webhookRoutes";
import { updateOverdueBooks } from "./jobs/updateOverdueStatus";

const api = config.API_URL;

const app = express();
app.use(
  cors({
    origin: "http://localhost:5173", // Match your Vite dev server
    credentials: true, // if you're using cookies
  })
);

// app.use(cors());
app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  session({
    secret: config.SESSION_SECRET,
    resave: false,
    saveUninitialized: true,
  })
);

app.use(passport.initialize());
app.use(passport.session());

// app.use(cors({ origin: config.CLIENT_URL }));
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
  })
);

app.use("/auth", oauthRoutes);
app.use(`${api}/users`, userRouter);
app.use(`${api}/books`, bookRoutes);
app.use(`${api}/borrow`, borrowBookRoutes);
app.use(`${api}/fine`, fineRoutes);
app.use(`${api}/payments`, paymentRoutes);
app.use(`${api}/webhook`, webhookRoutes);
app.get("/", (req: Request, res: Response) => {
  res.status(200).send("Welcome to our book-lib api");
});

app.get(`${api}/payments/thank-you`, async (req: Request, res: Response) => {
  try {
    res.send("✅ Thank you, your payment was successful");
  } catch (error) {
    res
      .status(500)
      .json({ error: "Failed to run thank you message", details: error });
  }
});

app.get("/test/overdue", async (req: Request, res: Response) => {
  try {
    await updateOverdueBooks();
    res.send("✅ Overdue checker ran successfully");
  } catch (error) {
    res
      .status(500)
      .json({ error: "Failed to run overdue checker", details: error });
  }
});

export default app;
