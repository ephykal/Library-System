import jwt from "jsonwebtoken";
import config from "../config/config";
const secret = config.SECRET_KEY as string;

const generateToken = (userId: string) => {
  return jwt.sign({ userId }, secret, {
    expiresIn: "1d",
  });
};

export default generateToken;
