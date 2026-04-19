import FAQ from "../models/FAQ.js";

const searchFAQ = async (userMessage) => {
  const lowerMessage = userMessage.toLowerCase();
  const words = lowerMessage.split(/\s+/).filter((w) => w.length > 2);

  // Strategy 1: keyword match
  const keywordMatch = await FAQ.findOne({
    keywords: { $elemMatch: { $in: words } },
  });
  if (keywordMatch) {
    console.log("✅ FAQ matched via keywords:", keywordMatch.question);
    return keywordMatch.answer;
  }

  // Strategy 2: regex match on question
  const regexPattern = new RegExp(words.join("|"), "i");
  const regexMatch = await FAQ.findOne({ question: { $regex: regexPattern } });
  if (regexMatch) {
    console.log("✅ FAQ matched via regex:", regexMatch.question);
    return regexMatch.answer;
  }

  console.log("ℹ️ No FAQ match found, will use Groq API");
  return null;
};

export { searchFAQ };
