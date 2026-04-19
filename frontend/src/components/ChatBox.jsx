import React, { useEffect, useRef } from "react";
import ChatMessage from "./ChatMessage.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";

const ChatBox = ({ messages, isLoading, onSuggestionClick, sessionId }) => {
  const bottomRef = useRef(null);
  const { t } = useLanguage();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  return (
    <div style={styles.chatBox}>
      {messages.length === 0 && (
        <div style={styles.welcome}>
          <div style={styles.welcomeIcon}>🏛️</div>
          <h3 style={styles.welcomeTitle}>{t.welcomeTitle}</h3>
          <p style={styles.welcomeText}>{t.welcomeText}</p>
          <div style={styles.suggestions}>
            {t.suggestions.map((s) => (
              <button key={s} style={styles.suggestion} onClick={() => onSuggestionClick && onSuggestionClick(s)}>
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {messages.map((msg, index) => {
        const prevUserMsg =
          msg.role === "bot" && index > 0 && messages[index - 1].role === "user"
            ? messages[index - 1].content : "";
        return (
          <ChatMessage
            key={index}
            role={msg.role}
            content={msg.content}
            source={msg.source}
            sessionId={sessionId}
            userQuestion={prevUserMsg}
          />
        );
      })}

      {isLoading && (
        <div style={styles.typingWrapper}>
          <div style={styles.typingAvatar}>🏛️</div>
          <div style={styles.typingBubble}>
            <span style={{ ...styles.dot, animationDelay: "0s" }} />
            <span style={{ ...styles.dot, animationDelay: "0.18s" }} />
            <span style={{ ...styles.dot, animationDelay: "0.36s" }} />
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
};

const styles = {
  chatBox: { flex: 1, overflowY: "auto", padding: "1.25rem 1rem", display: "flex", flexDirection: "column", background: "#f0f4ff" },
  welcome: { textAlign: "center", padding: "2.5rem 1rem", maxWidth: "500px", margin: "auto" },
  welcomeIcon: { fontSize: "3.5rem", marginBottom: "0.75rem" },
  welcomeTitle: { fontFamily: "Sora, sans-serif", color: "#1a3a6b", fontSize: "1.2rem", marginBottom: "0.6rem", fontWeight: 700 },
  welcomeText: { color: "#555577", fontSize: "0.88rem", lineHeight: 1.7, marginBottom: "1.5rem" },
  suggestions: { display: "flex", flexWrap: "wrap", gap: "0.5rem", justifyContent: "center" },
  suggestion: { background: "white", border: "1.5px solid #c8d4ee", borderRadius: "20px", padding: "0.42rem 0.9rem", fontSize: "0.78rem", color: "#1a3a6b", cursor: "pointer", fontFamily: "Noto Sans, sans-serif", transition: "all 0.18s" },
  typingWrapper: { display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.85rem" },
  typingAvatar: { width: "34px", height: "34px", borderRadius: "50%", background: "#1a3a6b", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1rem", border: "2px solid #dde3f5", flexShrink: 0 },
  typingBubble: { background: "white", borderRadius: "4px 18px 18px 18px", padding: "0.75rem 1.1rem", display: "flex", gap: "5px", alignItems: "center", boxShadow: "0 2px 10px rgba(0,0,0,0.08)" },
  dot: { display: "inline-block", width: "7px", height: "7px", background: "#1a3a6b", borderRadius: "50%", animation: "dotPulse 1.2s ease-in-out infinite" },
};

export default ChatBox;
