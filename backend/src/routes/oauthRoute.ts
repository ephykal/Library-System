import express, { Request, Response } from "express";
import passport from "passport";
import config from "../config/config";
const api = config.API_URL;

const router = express.Router();

router.get(
  "/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

router.get(
  "/google/callback",
  passport.authenticate("google", { failureRedirect: `${api}/` }),
  (req: Request, res: Response) => {
    res.redirect(`${api}/book}`);
  }
);

router.get(
  "/github",
  passport.authenticate("github", { scope: ["user:email"] })
);

router.get(
  "/github/callback",
  passport.authenticate("github", {
    failureRedirect: `${api}/`,
    session: true,
  }),
  (req: Request, res: Response) => {
    res.redirect(`${api}/book`);
  }
);

router.get("/github/callback/failure", (req: Request, res: Response) => {
  console.log("Failed to authticate gihub");
  res.send("Failed to authenticate git hub");
});

export default router;
