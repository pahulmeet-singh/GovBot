import React, { useState } from "react";
import { submitFeedbackAPI } from "../api/chatApi.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";

const FeedbackIcon = ({ type }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    width="15"
    height="15"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {type === "up" ? (
      <path d="M7 10v10H4a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1h3Zm3 10h6.2a2 2 0 0 0 1.94-1.53l1.47-5.88A2 2 0 0 0 17.67 10H14V6.5A2.5 2.5 0 0 0 11.5 4L10 10Z" />
    ) : (
      <path d="M7 14V4H4a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h3Zm3-10h6.2a2 2 0 0 1 1.94 1.53l1.47 5.88A2 2 0 0 1 17.67 14H14v3.5A2.5 2.5 0 0 1 11.5 20L10 14Z" />
    )}
  </svg>
);

const getThumbBtnStyle = ({ hovered, selected, muted, disabled }) => ({
  ...styles.thumbBtn,
  background: selected ? "#e8edf5" : hovered ? "#f5f7fb" : "transparent",
  color: selected ? "#4b5563" : hovered ? "#5f6b7a" : "#98a2b3",
  borderColor: selected || hovered ? "#d7deea" : "transparent",
  opacity: muted ? 0.38 : 1,
  cursor: disabled ? "default" : "pointer",
  transform: hovered && !disabled ? "translateY(-1px)" : "translateY(0)",
});

const ChatMessage = ({ role, content, source, sessionId, userQuestion }) => {
  const isUser = role === "user";
  const { getToken } = useAuth();
  const { t } = useLanguage();
  const [hovered, setHovered] = useState(false);
  const [copied, setCopied] = useState(false);
  const [rating, setRating] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(content).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleFeedback = async (value) => {
    if (submitting || !sessionId) return;
    setSubmitting(true);
    try {
      const data = await submitFeedbackAPI(sessionId, content, userQuestion || "", value, source, getToken());
      setRating(data.rating || null);
    } catch (err) {
      console.error("Feedback failed:", err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{ ...styles.wrapper, justifyContent: isUser ? "flex-end" : "flex-start", animation: "fadeInUp 0.25s ease" }}
    >
      {!isUser && <div style={styles.botAvatar}>🏛️</div>}

      <div
        style={{ maxWidth: "72%", display: "flex", flexDirection: "column", alignItems: isUser ? "flex-end" : "flex-start" }}
        onMouseEnter={() => !isUser && setHovered(true)}
        onMouseLeave={() => !isUser && setHovered(false)}
      >
        <div style={{
          ...styles.bubble,
          background: isUser ? "#1a3a6b" : "#ffffff",
          color: isUser ? "#ffffff" : "#1a1a2e",
          borderRadius: isUser ? "18px 18px 4px 18px" : "4px 18px 18px 18px",
          boxShadow: isUser ? "0 2px 10px rgba(26,58,107,0.22)" : "0 2px 10px rgba(0,0,0,0.08)",
        }}>
          {content}
        </div>

        {!isUser && (
          <div style={styles.bottomRow}>
            {source && source !== "user" && (
              <span style={styles.sourceBadge}>
                {source === "faq" ? t.faqBadge : t.aiBadge}
              </span>
            )}
            <div style={styles.actions}>
              {hovered && (
                <button
                  style={{ ...styles.actionBtn, background: copied ? "#138808" : "#f0f4ff", color: copied ? "white" : "#1a3a6b", borderColor: copied ? "#138808" : "#c8d4ee" }}
                  onClick={handleCopy}
                >
                  {copied ? t.copied : t.copyBtn}
                </button>
              )}
              {hovered && sessionId && (
                <div style={styles.feedbackBtns}>
                  <button
                    style={getThumbBtnStyle({
                      hovered,
                      selected: rating === "up",
                      muted: rating === "down",
                      disabled: submitting,
                    })}
                    onClick={() => handleFeedback("up")} disabled={submitting} title="Helpful"
                  >
                    <FeedbackIcon type="up" />
                  </button>
                  <button
                    style={getThumbBtnStyle({
                      hovered,
                      selected: rating === "down",
                      muted: rating === "up",
                      disabled: submitting,
                    })}
                    onClick={() => handleFeedback("down")} disabled={submitting} title="Not helpful"
                  >
                    <FeedbackIcon type="down" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {isUser && <div style={styles.userAvatar}>👤</div>}
    </div>
  );
};

const styles = {
  wrapper: { display: "flex", alignItems: "flex-end", gap: "0.5rem", marginBottom: "0.85rem" },
  botAvatar: { width: "34px", height: "34px", borderRadius: "50%", background: "#1a3a6b", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1rem", flexShrink: 0, border: "2px solid #dde3f5" },
  userAvatar: { width: "34px", height: "34px", borderRadius: "50%", background: "#ff6b00", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1rem", flexShrink: 0 },
  bubble: { padding: "0.72rem 1rem", fontSize: "0.92rem", lineHeight: 1.6, wordBreak: "break-word", whiteSpace: "pre-wrap" },
  bottomRow: { display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", marginTop: "0.28rem", paddingLeft: "0.15rem", minHeight: "26px", gap: "0.5rem" },
  sourceBadge: { fontSize: "0.68rem", color: "#9999bb", flexShrink: 0 },
  actions: { display: "flex", alignItems: "center", gap: "0.4rem", marginLeft: "auto" },
  actionBtn: { border: "1.5px solid", borderRadius: "5px", padding: "0.15rem 0.55rem", fontSize: "0.68rem", cursor: "pointer", fontFamily: "Sora, sans-serif", fontWeight: 600, transition: "all 0.2s" },
  feedbackBtns: { display: "flex", gap: "0.22rem" },
  thumbBtn: {
    border: "1px solid",
    borderRadius: "8px",
    width: "28px",
    height: "28px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "background 0.18s ease, color 0.18s ease, border-color 0.18s ease, transform 0.18s ease, opacity 0.18s ease",
    padding: 0,
  },
};

export default ChatMessage;
