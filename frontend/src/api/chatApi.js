import axios from "axios";

const API_ROOT = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");
const BASE_URL = API_ROOT ? `${API_ROOT}/api` : "/api";

export const registerAPI = async (name, email, password) => {
  const res = await axios.post(`${BASE_URL}/auth/register`, { name, email, password });
  return res.data;
};

export const loginAPI = async (email, password) => {
  const res = await axios.post(`${BASE_URL}/auth/login`, { email, password });
  return res.data;
};

// Streaming-capable sendMessage using fetch + ReadableStream
// onChunk: called for every text piece as it streams in
// onDone:  called with { sessionId, source } when complete
// onError: called with error message string
// Returns abort function
export const sendMessageAPI = (message, sessionId, token, onChunk, onDone, onError) => {
  const controller = new AbortController();

  fetch(`${BASE_URL}/chat/message`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ message, sessionId }),
    signal: controller.signal,
  })
    .then(async (response) => {
      const contentType = response.headers.get("content-type") || "";

      // FAQ response = normal JSON, not streamed
      if (contentType.includes("application/json")) {
        const data = await response.json();
        onChunk(data.reply);
        onDone({ sessionId: data.sessionId, source: data.source });
        return;
      }

      // Groq stream = SSE text/event-stream
      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const text = decoder.decode(value, { stream: true });
        const lines = text.split("\n\n").filter(Boolean);

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const json = JSON.parse(line.replace("data: ", ""));
            if (json.type === "chunk") onChunk(json.text);
            else if (json.type === "done") onDone({ sessionId: json.sessionId, source: json.source });
            else if (json.type === "error") onError(json.text);
          } catch { /* skip malformed chunk */ }
        }
      }
    })
    .catch((err) => {
      if (err.name !== "AbortError") onError(err.message || "Connection failed");
    });

  return () => controller.abort();
};

export const getChatHistoryAPI = async (token) => {
  const res = await axios.get(`${BASE_URL}/chat/history`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

export const getSessionAPI = async (sessionId, token) => {
  const res = await axios.get(`${BASE_URL}/chat/session/${sessionId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

export const deleteSessionAPI = async (sessionId, token) => {
  const res = await axios.delete(`${BASE_URL}/chat/session/${sessionId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

export const getAllFAQsAPI = async () => {
  const res = await axios.get(`${BASE_URL}/faq`);
  return res.data;
};

export const addFAQAPI = async (payload, token) => {
  const res = await axios.post(`${BASE_URL}/faq`, payload, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

export const deleteFAQAPI = async (id, token) => {
  const res = await axios.delete(`${BASE_URL}/faq/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

export const submitFeedbackAPI = async (sessionId, messageContent, userQuestion, rating, source, token) => {
  const res = await axios.post(
    `${BASE_URL}/feedback`,
    { sessionId, messageContent, userQuestion, rating, source },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return res.data;
};
