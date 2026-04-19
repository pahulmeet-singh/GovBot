import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import ChatBox from "../components/ChatBox.jsx";
import InputBar from "../components/InputBar.jsx";
import Sidebar from "../components/Sidebar.jsx";
import ExportPDF from "../components/ExportPDF.jsx";
import { sendMessageAPI } from "../api/chatApi.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";

const ChatPage = () => {
  const { user, getToken } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const abortStreamRef = useRef(null);

  useEffect(() => { if (!user) navigate("/login"); }, [user, navigate]);

  const handleSendMessage = (message) => {
    setMessages((prev) => [...prev, { role: "user", content: message, source: "user" }]);
    setIsLoading(true);
    setMessages((prev) => [...prev, { role: "bot", content: "", source: "gemini" }]);

    const onChunk = (chunk) => {
      setMessages((prev) => {
        const updated = [...prev];
        const last = updated.length - 1;
        updated[last] = { ...updated[last], content: updated[last].content + chunk };
        return updated;
      });
    };

    const onDone = ({ sessionId: newSessionId, source }) => {
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = { ...updated[updated.length - 1], source };
        return updated;
      });
      if (!sessionId && newSessionId) setSessionId(newSessionId);
      setIsLoading(false);
      abortStreamRef.current = null;
    };

    const onError = (errText) => {
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = { ...updated[updated.length - 1], content: `⚠️ ${errText}`, source: "error" };
        return updated;
      });
      setIsLoading(false);
      abortStreamRef.current = null;
    };

    abortStreamRef.current = sendMessageAPI(message, sessionId, getToken(), onChunk, onDone, onError);
  };

  const handleSessionLoad = (formattedMessages, loadedSessionId) => {
    setMessages(formattedMessages);
    setSessionId(loadedSessionId);
  };

  const handleSessionDeleted = () => {
    if (abortStreamRef.current) { abortStreamRef.current(); abortStreamRef.current = null; }
    setMessages([]);
    setSessionId(null);
    setIsLoading(false);
  };

  const handleNewChatClick = () => { if (messages.length > 0) setShowConfirm(true); };

  const handleConfirmClear = () => {
    if (abortStreamRef.current) { abortStreamRef.current(); abortStreamRef.current = null; }
    setMessages([]); setSessionId(null); setIsLoading(false); setShowConfirm(false);
  };

  return (
    <div style={styles.page}>
      <Navbar />
      <div style={styles.body}>
        <Sidebar currentSessionId={sessionId} onSessionLoad={handleSessionLoad} onNewChat={handleNewChatClick} onSessionDeleted={handleSessionDeleted} />
        <div style={styles.chatArea}>
          <div style={styles.sessionBar}>
            <span style={styles.sessionLabel}>{`🇮🇳  ${t.sessionLabel}`}</span>
            <ExportPDF messages={messages} sessionId={sessionId} />
          </div>
          <ChatBox messages={messages} isLoading={isLoading} onSuggestionClick={handleSendMessage} sessionId={sessionId} />
          <InputBar onSendMessage={handleSendMessage} isLoading={isLoading} />
        </div>
      </div>

      {showConfirm && (
        <div style={styles.overlay}>
          <div style={styles.dialog}>
            <div style={{ fontSize: "2.5rem", marginBottom: "0.75rem" }}>🗑️</div>
            <h3 style={styles.dialogTitle}>{t.dialogTitle}</h3>
            <p style={styles.dialogText}>{t.dialogText}</p>
            <div style={styles.dialogButtons}>
              <button style={styles.cancelBtn} onClick={() => setShowConfirm(false)}>{t.cancel}</button>
              <button style={styles.confirmBtn} onClick={handleConfirmClear}>{t.confirmClear}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  page: { display: "flex", flexDirection: "column", height: "100vh", overflow: "hidden", position: "relative" },
  body: { display: "flex", flex: 1, overflow: "hidden" },
  chatArea: { display: "flex", flexDirection: "column", flex: 1, overflow: "hidden" },
  sessionBar: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.45rem 1rem", background: "#ffffff", borderBottom: "1px solid #dde3f5", flexShrink: 0 },
  sessionLabel: { fontSize: "0.8rem", color: "#666688" },
  overlay: { position: "absolute", inset: 0, background: "rgba(10,20,50,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200, backdropFilter: "blur(3px)", animation: "fadeInUp 0.2s ease" },
  dialog: { background: "white", borderRadius: "16px", padding: "2rem", width: "100%", maxWidth: "380px", boxShadow: "0 12px 48px rgba(0,0,0,0.22)", textAlign: "center" },
  dialogTitle: { fontFamily: "Sora, sans-serif", color: "#1a3a6b", fontSize: "1.15rem", fontWeight: 700, marginBottom: "0.5rem" },
  dialogText: { color: "#666688", fontSize: "0.87rem", lineHeight: 1.6, marginBottom: "1.5rem" },
  dialogButtons: { display: "flex", gap: "0.75rem" },
  cancelBtn: { flex: 1, padding: "0.6rem 1rem", border: "1.5px solid #c8d4ee", borderRadius: "8px", background: "white", color: "#555577", fontFamily: "Sora, sans-serif", fontWeight: 600, fontSize: "0.88rem", cursor: "pointer" },
  confirmBtn: { flex: 1, padding: "0.6rem 1rem", border: "none", borderRadius: "8px", background: "#c0392b", color: "white", fontFamily: "Sora, sans-serif", fontWeight: 600, fontSize: "0.88rem", cursor: "pointer" },
};

export default ChatPage;
