import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerAPI } from "../api/chatApi.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";

const RegisterPage = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault(); setError("");
    if (password.length < 6) return setError("Password must be at least 6 characters");
    setLoading(true);
    try {
      const data = await registerAPI(name.trim(), email, password);
      login(data); navigate("/chat");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed.");
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ animation: "fadeInUp 0.4s ease" }}>
        <div style={{ marginBottom: "1.75rem", textAlign: "center" }}>
          <div style={{ fontSize: "2.5rem", marginBottom: "0.4rem" }}>🇮🇳</div>
          <h2 style={{ fontFamily: "Sora, sans-serif", color: "#1a3a6b", fontSize: "1.55rem", fontWeight: 700, marginBottom: "0.25rem" }}>{t.registerTitle}</h2>
          <p style={{ color: "#888", fontSize: "0.87rem" }}>{t.registerSubtitle}</p>
        </div>
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>{t.nameLabel}</label>
            <input className="form-input" type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Rahul Sharma" required />
          </div>
          <div className="form-group">
            <label>{t.emailLabel}</label>
            <input className="form-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="rahul@example.com" required />
          </div>
          <div className="form-group">
            <label>{t.passwordLabel}</label>
            <input className="form-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Minimum 6 characters" required />
          </div>
          {error && <p className="error-msg">⚠️ {error}</p>}
          <button className="btn-primary" type="submit" disabled={loading} style={{ marginTop: "0.25rem" }}>
            {loading ? t.registering : t.registerBtn}
          </button>
        </form>
        <div className="auth-link">{t.haveAccount} <Link to="/login">{t.loginHere}</Link></div>
      </div>
    </div>
  );
};

export default RegisterPage;
