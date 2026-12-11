
import "dotenv/config";

import express from "express";
import cors from "cors";

import sql from "../api-service/src/config/db.js";
import postRoutes from "../api-service/src/routes/postRoute.js";
import { connectRabbitMQ } from "./src/config/rabbitmq.js";

const app = express();

// Middlewares
app.use(cors({ origin: process.env.FRONTEND_URL }));

app.use(express.json());

// Health check
app.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "LinkedIn Scheduler API is running",
  });
});

app.use("/api/posts", postRoutes);

const PORT = Number(process.env.PORT);

const startServer = async (): Promise<void> => {
  try {

    await connectRabbitMQ();

    await sql`SELECT 1`;

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Database connection failed:", error);
    process.exit(1);
  }
};

startServer();
