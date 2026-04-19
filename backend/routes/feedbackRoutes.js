import express from "express";
import protect from "../middleware/authMiddleware.js";
import Feedback from "../models/Feedback.js";
const router = express.Router();

router.post("/", protect, async (req, res) => {
  const { sessionId, messageContent, userQuestion, rating, source } = req.body;
  if (!sessionId || !messageContent || !rating)
    return res.status(400).json({ message: "sessionId, messageContent and rating are required" });
  if (!["up", "down"].includes(rating))
    return res.status(400).json({ message: "Rating must be 'up' or 'down'" });
  try {
    const query = {
      userId: req.user._id,
      sessionId,
      messageContent,
      userQuestion: userQuestion || "",
      source: source || "gemini",
    };

    const existing = await Feedback.findOne(query).sort({ createdAt: -1 });

    if (existing?.rating === rating) {
      await Feedback.deleteMany(query);
      return res.status(200).json({ message: "Feedback removed", cleared: true, rating: null });
    }

    const feedback = existing
      ? await Feedback.findByIdAndUpdate(existing._id, { rating }, { new: true })
      : await Feedback.create({ ...query, rating });

    res.status(existing ? 200 : 201).json({
      message: existing ? "Feedback updated" : "Feedback saved",
      cleared: false,
      rating: feedback.rating,
      feedback,
    });
  } catch (error) {
    res.status(500).json({ message: "Could not save feedback" });
  }
});

router.get("/", protect, async (req, res) => {
  try {
    const all = await Feedback.find().sort({ createdAt: -1 }).populate("userId", "name email");
    res.status(200).json({ count: all.length, feedback: all });
  } catch (error) {
    res.status(500).json({ message: "Could not fetch feedback" });
  }
});

export default router;
