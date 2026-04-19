import React, { useState, useEffect, useRef } from "react";
import { useLanguage } from "../context/LanguageContext.jsx";

const MAX_CHARS = 500;

const InputBar = ({ onSendMessage, isLoading }) => {
  const { t, lang } = useLanguage();
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      setVoiceSupported(true);
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = lang === "hi" ? "hi-IN" : "en-IN";
      recognition.onresult = (event) => {
        let transcript = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setInput(transcript);
      };
      recognition.onend = () => setListening(false);
      recognition.onerror = () => setListening(false);
      recognitionRef.current = recognition;
    }
  }, [lang]);

  const handleMicClick = () => {
    if (!recognitionRef.current) return;
    if (listening) {
      recognitionRef.current.stop();
      setListening(false);
    } else {
      setInput("");
      recognitionRef.current.lang = lang === "hi" ? "hi-IN" : "en-IN";
      recognitionRef.current.start();
      setListening(true);
    }
  };

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed || isLoading || input.length > MAX_CHARS) return;
    if (listening && recognitionRef.current) { recognitionRef.current.stop(); setListening(false); }
    onSendMessage(trimmed);
    setInput("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const charCount = input.length;
  const canSend = charCount > 0 && charCount <= MAX_CHARS && !isLoading;
  const getCounterColor = () => charCount >= 480 ? "#c0392b" : charCount >= 400 ? "#e67e22" : "#aaaacc";

  return (
    <div style={styles.container}>
      <div style={styles.inputRow}>
        {voiceSupported && (
          <button
            style={{ ...styles.micBtn, background: listening ? "#c0392b" : "#f0f4ff", color: listening ? "white" : "#1a3a6b", borderColor: listening ? "#c0392b" : "#c8d4ee", animation: listening ? "micPulse 1s ease-in-out infinite" : "none" }}
            onClick={handleMicClick} type="button" title={listening ? "Stop recording" : "Speak your question"}
          >
            {listening ? "🔴" : "🎙️"}
          </button>
        )}
        <textarea
          style={styles.textarea}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={listening ? t.listening : t.inputPlaceholder}
          rows={1} disabled={isLoading} maxLength={MAX_CHARS + 1}
        />
        <button
          style={{ ...styles.sendBtn, background: canSend ? "#1a3a6b" : "#8899bb", cursor: canSend ? "pointer" : "not-allowed" }}
          onClick={handleSend} disabled={!canSend} type="button"
        >
          {isLoading ? <span style={styles.loadingDots}>···</span> : <span>➤</span>}
        </button>
      </div>

      <div style={styles.hintRow}>
        <p style={styles.hint}>
          {listening ? (
            <span style={{ color: "#c0392b", fontWeight: 600 }}>{t.recordingHint}</span>
          ) : (
            <>
              {t.enterToSend} <kbd style={styles.kbd}>{t.enterKey}</kbd> {t.toSend} &nbsp;·&nbsp; {t.shiftEnter}
              {voiceSupported && <span style={{ color: "#9999bb" }}> &nbsp;·&nbsp; {t.micHint}</span>}
            </>
          )}
        </p>
        <span style={{ ...styles.counter, color: getCounterColor(), fontWeight: charCount >= 400 ? 600 : 400 }}>
          {charCount}/{MAX_CHARS}
        </span>
      </div>
    </div>
  );
};

const styles = {
  container: { padding: "0.75rem 1rem 0.9rem", borderTop: "1.5px solid #dde3f5", background: "#ffffff", flexShrink: 0 },
  inputRow: { display: "flex", gap: "0.5rem", alignItems: "flex-end", background: "#f0f4ff", borderRadius: "12px", padding: "0.45rem 0.45rem 0.45rem 0.85rem", border: "1.5px solid #c8d4ee" },
  micBtn: { border: "1.5px solid", borderRadius: "9px", width: "40px", height: "40px", fontSize: "1.1rem", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0, transition: "all 0.2s" },
  textarea: { flex: 1, border: "none", outline: "none", background: "transparent", fontFamily: "Noto Sans, sans-serif", fontSize: "0.92rem", color: "#1a1a2e", resize: "none", lineHeight: 1.55, maxHeight: "110px", overflowY: "auto", padding: "0.3rem 0" },
  sendBtn: { color: "white", border: "none", borderRadius: "9px", width: "40px", height: "40px", fontSize: "1.1rem", display: "flex", alignItems: "center", justifyContent: "center", transition: "background 0.2s", flexShrink: 0 },
  loadingDots: { fontSize: "1.3rem", letterSpacing: "1px" },
  hintRow: { display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "0.4rem", paddingLeft: "0.2rem", paddingRight: "0.2rem" },
  hint: { fontSize: "0.68rem", color: "#aaaacc" },
  counter: { fontSize: "0.68rem", fontFamily: "Sora, sans-serif", transition: "color 0.2s" },
  kbd: { background: "#e8eaf0", borderRadius: "3px", padding: "1px 5px", fontSize: "0.65rem", fontFamily: "monospace", border: "1px solid #ccc" },
};

export default InputBar;
