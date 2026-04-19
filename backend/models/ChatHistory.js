import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
  role:      { type: String, enum: ["user", "bot"], required: true },
  content:   { type: String, required: true },
  source:    { type: String, enum: ["faq", "gemini", "user", "error"], default: "user" },
  timestamp: { type: Date, default: Date.now },
});

const chatHistorySchema = new mongoose.Schema(
  {
    userId:       { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    messages:     [messageSchema],
    sessionTitle: { type: String, default: "New Chat" },
  },
  { timestamps: true }
);

export default mongoose.model("ChatHistory", chatHistorySchema);
