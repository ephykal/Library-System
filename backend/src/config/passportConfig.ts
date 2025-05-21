import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { Strategy as GitHubStrategy } from "passport-github2";
import config from "./config";
import User from "../model/userModel";

passport.serializeUser((user: any, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id: string, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});

passport.use(
  new GoogleStrategy(
    {
      clientID: config.GOOGLE_CLIENT_ID!,
      clientSecret: config.GOOGLE_CLIENT_SECRET!,
      callbackURL: "http://localhost:2300/auth/google/callback",
    },
    async (_accessToken, _refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0].value;
        if (!email) return done(new Error("No email provided"));

        let user = await User.findOne({ email });

        if (!user) {
          user = new User({
            name: profile.displayName,
            email: profile.emails[0].value,
            // email: profile.emails?.[0]?.value || "",
            googleId: profile.id,
            role: "user",
            authProvider: "google",
            // password: "@defaultPassword1",
            isVerified: true,
          });
          await user.save();
        }

        return done(null, user);
      } catch (error) {
        done(error, null);
      }
    }
  )
);

passport.use(
  new GitHubStrategy(
    {
      clientID: config.GITHUB_CLIENT_ID!,
      clientSecret: config.GITHUB_CLIENT_SECRET!,
      callbackURL: "http://localhost:2300/auth/github/callback",
    },
    async (
      _accessToken: string,
      _refreshToken: string,
      profile: passport.Profile,
      done: (error: any, user?: any) => void
    ) => {
      try {
        const email = profile.emails?.[0].value;
        if (!email) return done(new Error("No email provided by GitHub"), null);

        let user = await User.findOne({ email });

        if (!user) {
          user = new User({
            name: profile.displayName || profile.username,
            email: profile.emails[0].value,
            githubId: profile.id,
            authProvider: "github",
            // password: "@defaultPassword1",
            role: "user",
            isVerified: true,
          });
          await user.save();
        }

        return done(null, user);
      } catch (error) {
        done(error, null);
      }
    }
  )
);
