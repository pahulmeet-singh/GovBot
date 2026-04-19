// =============================================
// server.js — Entry point of the Express backend
// Load environment variables before importing app modules
// =============================================

import "dotenv/config";

import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import { isAllowedOrigin } from "./config/allowedOrigins.js";
import authRoutes from "./routes/authRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import faqRoutes from "./routes/faqRoutes.js";
import feedbackRoutes from "./routes/feedbackRoutes.js";

// Connect to MongoDB Atlas
connectDB();

const app = express();

// ── Middleware ─────────────────────────────────
// Allow requests from configured frontend origins
app.use(cors({
  origin: (origin, callback) => {
    if (isAllowedOrigin(origin)) return callback(null, true);
    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
}));

// Parse incoming JSON request bodies
app.use(express.json());

// ── Routes ─────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/faq", faqRoutes);
app.use("/api/feedback", feedbackRoutes);

// ── Health Check ───────────────────────────────
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", message: "E-Governance Chatbot backend is running" });
});

// ── Start Server ───────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
