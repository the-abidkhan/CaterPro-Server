
import dotenv from "dotenv";

dotenv.config();

import app from "./app";
import { connectDB } from "./config/database";
import { validateEnv } from "./config/env";

const config = validateEnv();
const PORT = config.port;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`CaterPro server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();
