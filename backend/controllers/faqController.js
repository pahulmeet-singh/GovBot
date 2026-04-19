import FAQ from "../models/FAQ.js";

const getAllFAQs = async (req, res) => {
  try {
    const faqs = await FAQ.find().sort({ createdAt: -1 });
    res.status(200).json({ count: faqs.length, faqs });
  } catch (error) {
    res.status(500).json({ message: "Could not fetch FAQs" });
  }
};

const addFAQ = async (req, res) => {
  const { question, answer, keywords, category } = req.body;
  if (!question || !answer)
    return res.status(400).json({ message: "Question and answer are required" });
  try {
    const newFAQ = await FAQ.create({
      question,
      answer,
      keywords: keywords || [],
      category: category || "general",
    });
    res.status(201).json({ message: "FAQ added successfully", faq: newFAQ });
  } catch (error) {
    res.status(500).json({ message: "Could not add FAQ" });
  }
};

const deleteFAQ = async (req, res) => {
  try {
    await FAQ.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "FAQ deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Could not delete FAQ" });
  }
};

export { getAllFAQs, addFAQ, deleteFAQ };
