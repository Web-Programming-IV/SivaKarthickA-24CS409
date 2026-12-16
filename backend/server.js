import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import itemRoutes from "./routes/itemRoutes.js";
import errorHandler from "./middleware/errorHandler.js";

// Load environment variables from .env file (if present)
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

// Middleware
app.use(
  cors({
    origin: [CLIENT_URL, "http://127.0.0.1:5173"],
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

// Root welcome route
app.get("/", (req, res) => {
  res.status(200).json({
    project: "Campus Lost and Found Portal",
    message: "Welcome to the Campus Lost and Found Portal API",
    experiment: "Experiment 4 - User Authentication with JWT",
    endpoints: {
      health: "/api/health",
      auth: "/api/auth",
      items: "/api/items",
    },
  });
});

// Health check route (reports both API and MongoDB status)
app.get("/api/health", (req, res) => {
  const dbStates = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
  };
  const dbStatus = dbStates[mongoose.connection.readyState] || "unknown";

  res.status(200).json({
    status: "OK",
    service: "Campus Lost and Found Portal API",
    database: dbStatus,
    message: "Backend server is running and connected successfully!",
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/items", itemRoutes);

// 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Centralized error handler
app.use(errorHandler);

// Connect to MongoDB Atlas, then start the Express server
const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();
