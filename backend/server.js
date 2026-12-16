import http from "http";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import { initSocket } from "./config/socket.js";
import authRoutes from "./routes/authRoutes.js";
import itemRoutes from "./routes/itemRoutes.js";
import errorHandler from "./middleware/errorHandler.js";

// Load environment variables from .env file (if present)
dotenv.config();

const app = express();
const httpServer = http.createServer(app);
const PORT = process.env.PORT || 5000;

// Trust first reverse proxy (required on Render for secure cookies over HTTPS)
app.set("trust proxy", 1);

// Support comma-separated allowed origins for development and production
const configuredOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const allowedOrigins = Array.from(
  new Set([
    ...configuredOrigins,
    "http://localhost:5173",
    "http://127.0.0.1:5173",
  ])
);

// Middleware
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no Origin header (e.g., curl, Postman, server-to-server)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS policy blocked origin: ${origin}`));
    },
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
    experiment: "Experiment 7 - Real-Time Web Application using WebSockets",
    endpoints: {
      health: "/api/health",
      auth: "/api/auth",
      items: "/api/items",
      websocket: "/socket.io",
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
    websocket: "enabled",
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

// Attach Socket.IO to the existing HTTP server
initSocket(httpServer, allowedOrigins);

// Connect to MongoDB Atlas, then start the HTTP + Socket.IO server
const startServer = async () => {
  try {
    await connectDB();
    httpServer.listen(PORT, () => {
      console.log(`Server and Socket.IO are running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();
