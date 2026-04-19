import express from "express";
import { getAllFAQs, addFAQ, deleteFAQ } from "../controllers/faqController.js";
import protect from "../middleware/authMiddleware.js";
const router = express.Router();
router.get("/", getAllFAQs);
router.post("/", protect, addFAQ);
router.delete("/:id", protect, deleteFAQ);
export default router;
