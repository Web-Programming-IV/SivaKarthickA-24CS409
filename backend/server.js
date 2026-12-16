import express from "express";
import cors from "cors";
import dotenv from "dotenv";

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

// Root welcome route
app.get("/", (req, res) => {
  res.status(200).json({
    project: "Campus Lost and Found Portal",
    message: "Welcome to the Campus Lost and Found Portal API",
    experiment: "Experiment 1 - Introduction to MERN Stack",
    healthEndpoint: "/api/health",
  });
});

// Health check route (used by React frontend to verify connection)
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    service: "Campus Lost and Found Portal API",
    message: "Backend server is running and connected successfully!",
    timestamp: new Date().toISOString(),
  });
});

// 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({
    status: "ERROR",
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Start the Express server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
