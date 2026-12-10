
import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";

import connectDB from "./config/db_connection.js";
import router from "./routes/index.js";
import Advance from "./models/advance.js";
import Deposit from "./models/deposits.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  cors({
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    origin: [
      "http://localhost:8000",
      "http://localhost:8001",
      "http://localhost:5173",
      process.env.FRONTEND_URL,
    ],
  })
);

app.use("/api", router);

const startServer = async () => {
  try {
    // Establish database connection
    await connectDB();

    // Ensure required indexes are created
    await Advance.createIndexes();
    await Deposit.createIndexes();

    console.log("Database indexes created successfully");

    // Start the server
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Error starting server:", error);
    process.exit(1);
  }
};

startServer();
