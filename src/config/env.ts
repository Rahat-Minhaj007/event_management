import dotenv from "dotenv";
import path from "path";

dotenv.config({
  path: path.join(process.cwd(), ".env"),
});

const config = {
  port: process.env.PORT,
};

console.log("port ", config.port);


if (!config.port) {
  throw new Error("Port is missing!");
}
export default config;
