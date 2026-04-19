import React, { useEffect, useState } from "react";
import { deleteSessionAPI, getChatHistoryAPI, getSessionAPI } from "../api/chatApi.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";

const Sidebar = ({ currentSessionId, onSessionLoad, onNewChat, onSessionDeleted }) => {
  const { getToken } = useAuth();
  const { t } = useLanguage();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [collapsed, setCollapsed] = useState(false);
  const [hoveredSessionId, setHoveredSessionId] = useState(null);

  useEffect(() => { fetchSessions(); }, [currentSessionId]);

  const fetchSessions = async () => {
    try {
      const data = await getChatHistoryAPI(getToken());
      setSessions(data.sessions || []);
    } catch (err) {
      console.error("Could not load sessions:", err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSessionClick = async (sessionId) => {
    if (sessionId === currentSessionId) return;
    try {
      const data = await getSessionAPI(sessionId, getToken());
      const formatted = data.session.messages.map((m) => ({ role: m.role, content: m.content, source: m.source }));
      onSessionLoad(formatted, sessionId);
    } catch (err) {
      console.error("Could not load session:", err.message);
    }
  };

  const handleDeleteSession = async (event, sessionId) => {
    event.stopPropagation();
    if (!window.confirm(t.deleteChatConfirm)) return;

    try {
      await deleteSessionAPI(sessionId, getToken());
      setSessions((prev) => prev.filter((session) => session._id !== sessionId));
      if (sessionId === currentSessionId) onSessionDeleted?.();
    } catch (err) {
      console.error("Could not delete session:", err.message);
    }
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    const diff = Math.floor((new Date() - date) / (1000 * 60 * 60 * 24));
    if (diff === 0) return t.today;
    if (diff === 1) return t.yesterday;
    return date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  };

  if (collapsed) {
    return (
      <div style={styles.collapsedBar}>
        <button style={styles.collapseBtn} onClick={() => setCollapsed(false)} title="Show history">☰</button>
      </div>
    );
  }

  return (
    <div style={styles.sidebar}>
      <div style={styles.header}>
        <span style={styles.headerTitle}>{t.chatHistory}</span>
        <button style={styles.collapseBtn} onClick={() => setCollapsed(true)} title="Hide sidebar">✕</button>
      </div>
      <button style={styles.newChatBtn} onClick={onNewChat}>+ New Chat</button>
      <div style={styles.sessionList}>
        {loading && <p style={styles.emptyText}>Loading...</p>}
        {!loading && sessions.length === 0 && <p style={styles.emptyText}>{t.noSessions}</p>}
        {!loading && sessions.map((session) => (
          <div
            key={session._id}
            style={{ ...styles.sessionItem, background: session._id === currentSessionId ? "#e8f0fe" : "transparent", borderLeft: session._id === currentSessionId ? "3px solid #1a3a6b" : "3px solid transparent" }}
            onClick={() => handleSessionClick(session._id)}
            onMouseEnter={() => setHoveredSessionId(session._id)}
            onMouseLeave={() => setHoveredSessionId(null)}
            role="button"
            tabIndex={0}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") handleSessionClick(session._id);
            }}
          >
            <div style={styles.sessionTopRow}>
              <span style={styles.sessionTitle}>{session.sessionTitle || t.untitledChat}</span>
              {hoveredSessionId === session._id && (
                <button
                  type="button"
                  style={styles.deleteBtn}
                  onClick={(event) => handleDeleteSession(event, session._id)}
                  title={t.deleteChat}
                >
                  🗑
                </button>
              )}
            </div>
            <span style={styles.sessionDate}>{formatDate(session.createdAt)}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const styles = {
  sidebar: { width: "240px", flexShrink: 0, background: "#ffffff", borderRight: "1.5px solid #dde3f5", display: "flex", flexDirection: "column", height: "100%", overflow: "hidden" },
  collapsedBar: { width: "44px", flexShrink: 0, background: "#ffffff", borderRight: "1.5px solid #dde3f5", display: "flex", flexDirection: "column", alignItems: "center", paddingTop: "0.75rem" },
  header: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.85rem 0.85rem 0.5rem", borderBottom: "1px solid #eef0f8" },
  headerTitle: { fontFamily: "Sora, sans-serif", fontWeight: 700, fontSize: "0.82rem", color: "#1a3a6b" },
  collapseBtn: { background: "transparent", border: "none", cursor: "pointer", fontSize: "1rem", color: "#8888aa", padding: "0.2rem 0.4rem", borderRadius: "4px" },
  newChatBtn: { margin: "0.65rem 0.75rem", padding: "0.55rem 0", background: "#1a3a6b", color: "white", border: "none", borderRadius: "8px", fontFamily: "Sora, sans-serif", fontWeight: 600, fontSize: "0.82rem", cursor: "pointer", width: "calc(100% - 1.5rem)" },
  sessionList: { flex: 1, overflowY: "auto", padding: "0.25rem 0" },
  sessionItem: { width: "100%", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "0.2rem", padding: "0.6rem 0.85rem", border: "none", background: "transparent", cursor: "pointer", textAlign: "left", transition: "background 0.15s" },
  sessionTopRow: { width: "100%", display: "flex", alignItems: "center", gap: "0.35rem" },
  sessionTitle: { fontFamily: "Noto Sans, sans-serif", fontSize: "0.8rem", color: "#1a1a2e", lineHeight: 1.4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", width: "100%", display: "block" },
  sessionDate: { fontSize: "0.68rem", color: "#9999bb", fontFamily: "Sora, sans-serif" },
  deleteBtn: { flexShrink: 0, width: "24px", height: "24px", border: "none", borderRadius: "6px", background: "#eef2f7", color: "#7a8595", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.72rem" },
  emptyText: { fontSize: "0.78rem", color: "#9999bb", textAlign: "center", padding: "1.5rem 1rem", fontFamily: "Noto Sans, sans-serif" },
};

export default Sidebar;
