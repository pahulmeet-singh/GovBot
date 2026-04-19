import mongoose from "mongoose";

const feedbackSchema = new mongoose.Schema(
  {
    userId:         { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    sessionId:      { type: mongoose.Schema.Types.ObjectId, ref: "ChatHistory", required: true },
    messageContent: { type: String, required: true },
    userQuestion:   { type: String, default: "" },
    rating:         { type: String, enum: ["up", "down"], required: true },
    source:         { type: String, enum: ["faq", "gemini", "error", "user"], default: "gemini" },
  },
  { timestamps: true }
);

export default mongoose.model("Feedback", feedbackSchema);
