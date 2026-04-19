import "dotenv/config";

import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import { isAllowedOrigin } from "./config/allowedOrigins.js";
import authRoutes from "./routes/authRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import faqRoutes from "./routes/faqRoutes.js";
import feedbackRoutes from "./routes/feedbackRoutes.js";

connectDB();

const app = express();

app.use(cors({
  origin: (origin, callback) => {
    if (isAllowedOrigin(origin)) return callback(null, true);
    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
}));

app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/faq", faqRoutes);
app.use("/api/feedback", feedbackRoutes);

app.get("/api/health", (req, res) => {
  res.json({ status: "OK", message: "E-Governance Chatbot backend is running" });
});

export default app;
