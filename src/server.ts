import app from "./app";
import { initDB } from "./config/db";
import config from "./config/env";

const startServer = () => {
  try {
    initDB();
    app.listen(config.port, () => {
      console.log(`This server is running on http://localhost:${config.port}/`);
    });
  } catch (error) {
    console.log("Failed to connect server", error);
  }
};

startServer();
