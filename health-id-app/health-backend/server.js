import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import healthIDRoutes from "./routes/healthids.js";

dotenv.config();

const app = express();

// Middleware
// app.use(cors());
app.use(cors({ origin: "http://localhost:5173" }));  // allow frontend
app.use(express.json({ limit: "12mb" }));
app.use(express.json());

// Routes
app.use("/api/healthids", healthIDRoutes);

// Start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  } catch (err) {
    console.error("Failed to start server:", err);
  }
};

startServer();
