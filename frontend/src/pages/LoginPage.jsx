import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginAPI } from "../api/chatApi.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      const data = await loginAPI(email, password);
      login(data); navigate("/chat");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Please try again.");
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ animation: "fadeInUp 0.4s ease" }}>
        <div style={{ marginBottom: "1.75rem", textAlign: "center" }}>
          <div style={{ fontSize: "2.5rem", marginBottom: "0.4rem" }}>🏛️</div>
          <h2 style={{ fontFamily: "Sora, sans-serif", color: "#1a3a6b", fontSize: "1.55rem", fontWeight: 700, marginBottom: "0.25rem" }}>{t.loginTitle}</h2>
          <p style={{ color: "#888", fontSize: "0.87rem" }}>{t.loginSubtitle}</p>
        </div>
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>{t.emailLabel}</label>
            <input className="form-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
          </div>
          <div className="form-group">
            <label>{t.passwordLabel}</label>
            <input className="form-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" required />
          </div>
          {error && <p className="error-msg">⚠️ {error}</p>}
          <button className="btn-primary" type="submit" disabled={loading} style={{ marginTop: "0.25rem" }}>
            {loading ? t.loggingIn : t.loginBtn}
          </button>
        </form>
        <div className="auth-link">{t.noAccount} <Link to="/register">{t.createAccount}</Link></div>
      </div>
    </div>
  );
};

export default LoginPage;
