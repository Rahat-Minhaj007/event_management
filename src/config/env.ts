import dotenv from "dotenv";
import { SignOptions } from "jsonwebtoken";
import path from "path";

dotenv.config({
  path: path.join(process.cwd(), ".env"),
});

const config = {
  port: process.env.PORT,
  connection_string: process.env.DATABASE_URL,
  JWT_SECRET: process.env.JWT_SECRET as string,
  JWT_EXPIRES_IN: (process.env.JWT_EXPIRES_IN || "1d") as NonNullable<
    SignOptions["expiresIn"]
  >,
};

if (!config.port) {
  throw new Error("Port is missing!");
}
if (!config.connection_string) {
  throw new Error("DATABASE_URL is missing in .env");
}
export default config;
