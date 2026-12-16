import mongoose from "mongoose";

/**
 * Connects the Express server to MongoDB Atlas using Mongoose.
 * Credentials are read strictly from process.env.MONGODB_URI and never logged.
 */
const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("MONGODB_URI is not configured in environment variables.");
  }

  const conn = await mongoose.connect(uri);
  console.log(`MongoDB connected: ${conn.connection.host} (db: ${conn.connection.name})`);
  return conn;
};

export default connectDB;
