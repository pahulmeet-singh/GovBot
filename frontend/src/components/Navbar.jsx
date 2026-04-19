import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";

const Navbar = () => {
  const { user, logout } = useAuth();
  const { lang, toggleLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const isAdmin = user?.user?.role === "admin";

  return (
    <nav style={styles.nav}>
      <div style={styles.left}>
        <div style={styles.flagStrip}>
          <span style={{ background: "#FF9933", flex: 1, display: "block" }} />
          <span style={{ background: "#FFFFFF", flex: 1, display: "block" }} />
          <span style={{ background: "#138808", flex: 1, display: "block" }} />
        </div>
        <div>
          <div style={styles.title}>{t.appTitle}</div>
          <div style={styles.subtitle}>{t.appSubtitle}</div>
        </div>
      </div>

      <div style={styles.right}>
        <button style={styles.langBtn} onClick={toggleLanguage} title="Switch language">
          {lang === "en" ? "🇮🇳 हिंदी" : "🇬🇧 English"}
        </button>
        {user && (
          <>
            <span style={styles.userName}>👤 {user.user?.name || "User"}</span>
            {isAdmin && (
              <button style={styles.secondaryBtn} onClick={() => navigate("/admin/faq")}>
                {t.faqAdmin}
              </button>
            )}
            <button style={styles.secondaryBtn} onClick={() => { logout(); navigate("/login"); }}>
              {t.logout}
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

const styles = {
  nav: {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "0.75rem 1.5rem", background: "#1a3a6b", color: "white",
    boxShadow: "0 2px 8px rgba(0,0,0,0.25)", position: "sticky", top: 0, zIndex: 100, flexShrink: 0,
  },
  left: { display: "flex", alignItems: "center", gap: "0.75rem" },
  flagStrip: {
    display: "flex", flexDirection: "column", width: "6px", height: "36px",
    borderRadius: "3px", overflow: "hidden",
  },
  title: { fontFamily: "Sora, sans-serif", fontWeight: 700, fontSize: "1.05rem", color: "#fff" },
  subtitle: { fontSize: "0.7rem", color: "#93b4d8", letterSpacing: "0.06em", textTransform: "uppercase" },
  right: { display: "flex", alignItems: "center", gap: "0.75rem" },
  langBtn: {
    background: "rgba(255,255,255,0.12)", border: "1.5px solid rgba(255,255,255,0.25)",
    color: "white", borderRadius: "6px", padding: "0.28rem 0.85rem",
    cursor: "pointer", fontSize: "0.82rem", fontFamily: "Sora, sans-serif", fontWeight: 600,
  },
  userName: { fontSize: "0.88rem", color: "#c8d8f0" },
  secondaryBtn: {
    background: "transparent", border: "1.5px solid #5a80aa", color: "#c8d8f0",
    borderRadius: "6px", padding: "0.28rem 0.85rem", cursor: "pointer",
    fontSize: "0.83rem", fontFamily: "Sora, sans-serif", transition: "all 0.2s",
  },
};

export default Navbar;
