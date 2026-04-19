import express from "express";
import { sendMessage, getChatHistory, getSessionById, deleteSession } from "../controllers/chatController.js";
import protect from "../middleware/authMiddleware.js";
const router = express.Router();
router.post("/message", protect, sendMessage);
router.get("/history", protect, getChatHistory);
router.get("/session/:sessionId", protect, getSessionById);
router.delete("/session/:sessionId", protect, deleteSession);
export default router;
