import mongoose from "mongoose";

const faqSchema = new mongoose.Schema(
  {
    question: { type: String, required: true, trim: true },
    answer:   { type: String, required: true },
    keywords: { type: [String], default: [] },
    category: { type: String, default: "general" },
  },
  { timestamps: true }
);

export default mongoose.model("FAQ", faqSchema);
