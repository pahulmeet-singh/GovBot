// =============================================
// services/groqService.js — Groq AI integration
// Two modes: normal response + streaming response
// =============================================

import Groq from "groq-sdk";

const getGroqClient = () => {
  const apiKey = process.env.GROQ_API_KEY?.trim();

  if (!apiKey) {
    throw new Error("GROQ_API_KEY is missing or empty");
  }

  return new Groq({ apiKey });
};

const SYSTEM_PROMPT = `You are an expert E-Governance assistant for Indian citizens.
Your role is to help users with government services, digital India initiatives, and civic queries.

You can help with topics like:
- Aadhaar card, PAN card, voter ID, passport, driving license
- Income tax filing, GST, TDS
- Government schemes like PM Kisan, Ayushman Bharat, Jan Dhan
- DigiLocker, UMANG app, e-seva, mParivahan
- RTI (Right to Information) filing
- Birth certificate, death certificate, caste certificate
- Property registration, land records, mutation
- EPFO, ESI, labour department services
- State-specific portals and services

If the question is NOT related to e-governance or government services,
politely decline and redirect the user to ask an e-governance related question.

Always respond in simple, clear language that any Indian citizen can understand.
Keep answers concise (3-5 sentences), accurate, and helpful.`;

// ── Non-streaming (kept for fallback use) ──────
const callGemini = async (userMessage, conversationHistory = []) => {
  try {
    const groq = getGroqClient();
    const result = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        ...conversationHistory,
        { role: "user", content: userMessage },
      ],
      temperature: 0.7,
      max_tokens: 512,
    });
    const reply = result.choices[0]?.message?.content;
    console.log("✅ Groq API responded successfully");
    return reply || "I could not generate a response. Please try again.";
  } catch (error) {
    console.error("❌ Groq API Error:", error.message);
    return "I'm sorry, I couldn't process your request at the moment. Please try again shortly or contact the relevant government helpline.";
  }
};

// ── Streaming version ───────────────────────────
// onChunk: called with each text piece as it arrives
// onDone:  called with full assembled text when done
const callGeminiStream = async (userMessage, conversationHistory = [], onChunk, onDone) => {
  try {
    const groq = getGroqClient();
    const stream = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        ...conversationHistory,
        { role: "user", content: userMessage },
      ],
      temperature: 0.7,
      max_tokens: 512,
      stream: true,
    });

    let fullText = "";
    for await (const chunk of stream) {
      const text = chunk.choices[0]?.delta?.content || "";
      if (text) {
        fullText += text;
        onChunk(text);
      }
    }

    console.log("✅ Groq stream completed");
    onDone(fullText);
  } catch (error) {
    console.error("❌ Groq Stream Error:", error.message);
    const fallback = "I'm sorry, I couldn't process your request at the moment. Please try again shortly.";
    onChunk(fallback);
    onDone(fallback);
  }
};

export { callGemini, callGeminiStream };
