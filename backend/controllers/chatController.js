// =============================================
// chatController.js — Core chatbot logic
// 1. FAQ lookup first
// 2. If no FAQ → stream from Groq via SSE
// SSE = Server-Sent Events: server pushes data
// to the browser over an open HTTP connection
// =============================================

import { searchFAQ } from "../services/faqService.js";
import { callGeminiStream } from "../services/groqService.js";
import { getResponseOrigin } from "../config/allowedOrigins.js";
import ChatHistory from "../models/ChatHistory.js";

// POST /api/chat/message
const sendMessage = async (req, res) => {
  const { message, sessionId } = req.body;
  const userId = req.user._id;

  if (!message || message.trim() === "")
    return res.status(400).json({ message: "Message cannot be empty" });

  try {
    // ── Step 1: FAQ lookup ──────────────────────
    const faqAnswer = await searchFAQ(message);

    if (faqAnswer) {
      // FAQ match — respond with normal JSON (no streaming)
      let chatSession;
      if (sessionId) chatSession = await ChatHistory.findById(sessionId);
      if (!chatSession) {
        chatSession = new ChatHistory({
          userId,
          messages: [],
          sessionTitle: message.substring(0, 40),
        });
      }
      chatSession.messages.push({ role: "user", content: message, source: "user" });
      chatSession.messages.push({ role: "bot", content: faqAnswer, source: "faq" });
      await chatSession.save();

      return res.status(200).json({
        reply: faqAnswer,
        source: "faq",
        sessionId: chatSession._id,
        streamed: false,
      });
    }

    // ── Step 2: No FAQ match → stream from Groq ─
    // Set SSE headers — keeps HTTP connection open
    // so server can push chunks as they arrive
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("Access-Control-Allow-Origin", getResponseOrigin(req.headers.origin));
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.flushHeaders();

    // Build conversation history for context awareness
    let conversationHistory = [];
    if (sessionId) {
      const existingSession = await ChatHistory.findById(sessionId);
      if (existingSession) {
        conversationHistory = existingSession.messages.map((msg) => ({
          role: msg.role === "bot" ? "assistant" : "user",
          content: msg.content,
        }));
      }
    }

    // Helper: write SSE event in correct format
    const sendEvent = (data) => res.write(`data: ${JSON.stringify(data)}\n\n`);

    await callGeminiStream(
      message,
      conversationHistory,
      // onChunk: fires for every piece of text from Groq
      (chunk) => sendEvent({ type: "chunk", text: chunk }),
      // onDone: fires when full response is assembled
      async (fullText) => {
        let chatSession;
        if (sessionId) chatSession = await ChatHistory.findById(sessionId);
        if (!chatSession) {
          chatSession = new ChatHistory({
            userId,
            messages: [],
            sessionTitle: message.substring(0, 40),
          });
        }
        chatSession.messages.push({ role: "user", content: message, source: "user" });
        chatSession.messages.push({ role: "bot", content: fullText, source: "gemini" });
        await chatSession.save();

        sendEvent({ type: "done", sessionId: chatSession._id.toString(), source: "gemini" });
        res.end();
      }
    );
  } catch (error) {
    console.error("Chat Error:", error.message);
    if (res.headersSent) {
      res.write(`data: ${JSON.stringify({ type: "error", text: "Error processing request." })}\n\n`);
      res.end();
    } else {
      res.status(500).json({ message: "Error processing your message" });
    }
  }
};

// GET /api/chat/history
const getChatHistory = async (req, res) => {
  try {
    const sessions = await ChatHistory.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .select("sessionTitle createdAt");
    res.status(200).json({ sessions });
  } catch (error) {
    res.status(500).json({ message: "Could not retrieve chat history" });
  }
};

// GET /api/chat/session/:sessionId
const getSessionById = async (req, res) => {
  try {
    const session = await ChatHistory.findOne({ _id: req.params.sessionId, userId: req.user._id });
    if (!session) return res.status(404).json({ message: "Session not found" });
    res.status(200).json({ session });
  } catch (error) {
    res.status(500).json({ message: "Could not retrieve session" });
  }
};

// DELETE /api/chat/session/:sessionId
const deleteSession = async (req, res) => {
  try {
    const deleted = await ChatHistory.findOneAndDelete({
      _id: req.params.sessionId,
      userId: req.user._id,
    });

    if (!deleted) return res.status(404).json({ message: "Session not found" });
    res.status(200).json({ message: "Session deleted" });
  } catch (error) {
    res.status(500).json({ message: "Could not delete session" });
  }
};

export { sendMessage, getChatHistory, getSessionById, deleteSession };
