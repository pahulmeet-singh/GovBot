import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { addFAQAPI, deleteFAQAPI, getAllFAQsAPI } from "../api/chatApi.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";

const CATEGORIES = ["general","identity","tax","schemes","travel","digital-india","property","health"];

const FAQAdminPage = () => {
  const { user, getToken } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [form, setForm] = useState({ question: "", answer: "", keywords: "", category: "general" });

  useEffect(() => { if (!user) navigate("/login"); else fetchFAQs(); }, [user]);

  const fetchFAQs = async () => {
    setLoading(true);
    try { const data = await getAllFAQsAPI(); setFaqs(data.faqs || []); }
    catch { setErrorMsg("Could not load FAQs."); }
    finally { setLoading(false); }
  };

  const flash = (setter, msg) => { setter(msg); setTimeout(() => setter(""), 3000); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.question.trim() || !form.answer.trim()) return flash(setErrorMsg, "Question and answer are required.");
    setSubmitting(true);
    try {
      const keywords = form.keywords.split(",").map((k) => k.trim().toLowerCase()).filter((k) => k.length > 0);
      await addFAQAPI(
        { question: form.question.trim(), answer: form.answer.trim(), keywords, category: form.category },
        getToken()
      );
      setForm({ question: "", answer: "", keywords: "", category: "general" });
      flash(setSuccessMsg, "✅ FAQ added successfully!");
      fetchFAQs();
    } catch (err) { flash(setErrorMsg, err.response?.data?.message || "Failed to add FAQ."); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    setDeleteId(id);
    try {
      await deleteFAQAPI(id, getToken());
      flash(setSuccessMsg, "🗑️ FAQ deleted.");
      fetchFAQs();
    } catch { flash(setErrorMsg, "Failed to delete FAQ."); }
    finally { setDeleteId(null); }
  };

  return (
    <div style={styles.page}>
      <div style={styles.topBar}>
        <div style={styles.topLeft}>
          <button style={styles.backBtn} onClick={() => navigate("/chat")}>← Back to Chat</button>
          <h1 style={styles.pageTitle}>🗂️ FAQ Admin Panel</h1>
        </div>
        <span style={styles.faqCount}>{faqs.length} FAQs in database</span>
      </div>

      {successMsg && <div style={styles.toastSuccess}>{successMsg}</div>}
      {errorMsg   && <div style={styles.toastError}>{errorMsg}</div>}

      <div style={styles.layout}>
        <div style={styles.formPanel}>
          <h2 style={styles.panelTitle}>Add New FAQ</h2>
          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Question *</label>
              <input style={styles.input} type="text" value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} placeholder="e.g. How do I apply for Aadhaar?" required />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Answer *</label>
              <textarea style={{ ...styles.input, minHeight: "130px", resize: "vertical" }} value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })} placeholder="Write a clear, accurate answer..." required />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Keywords <span style={{ fontWeight: 400, color: "#9999bb", fontSize: "0.75rem" }}>(comma separated)</span></label>
              <input style={styles.input} type="text" value={form.keywords} onChange={(e) => setForm({ ...form, keywords: e.target.value })} placeholder="aadhaar, uid, apply, enrollment" />
              <p style={{ fontSize: "0.72rem", color: "#9999bb", marginTop: "0.15rem" }}>These words help match user questions to this FAQ.</p>
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Category</label>
              <select style={styles.input} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</option>)}
              </select>
            </div>
            <button style={{ ...styles.submitBtn, opacity: submitting ? 0.7 : 1, cursor: submitting ? "not-allowed" : "pointer" }} type="submit" disabled={submitting}>
              {submitting ? "Adding..." : "+ Add FAQ"}
            </button>
          </form>
        </div>

        <div style={styles.listPanel}>
          <h2 style={styles.panelTitle}>Existing FAQs</h2>
          {loading && <p style={{ color: "#9999bb", textAlign: "center", padding: "2rem" }}>Loading FAQs...</p>}
          {!loading && faqs.length === 0 && <div style={{ textAlign: "center", color: "#9999bb", padding: "3rem" }}><p style={{ fontSize: "2rem" }}>📭</p><p>No FAQs yet.</p></div>}
          {!loading && faqs.map((faq) => (
            <div key={faq._id} style={styles.faqCard}>
              <div style={styles.cardHeader}>
                <span style={styles.categoryBadge}>{faq.category}</span>
                <button style={{ ...styles.deleteBtn, opacity: deleteId === faq._id ? 0.6 : 1 }} onClick={() => handleDelete(faq._id)} disabled={deleteId === faq._id}>
                  {deleteId === faq._id ? "Deleting..." : "🗑️ Delete"}
                </button>
              </div>
              <p style={styles.faqQuestion}>{faq.question}</p>
              <p style={styles.faqAnswer}>{faq.answer}</p>
              {faq.keywords?.length > 0 && (
                <div style={styles.keywordsRow}>
                  {faq.keywords.map((kw) => <span key={kw} style={styles.keyword}>{kw}</span>)}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const styles = {
  page: { minHeight: "100vh", background: "#f0f4ff", fontFamily: "Noto Sans, sans-serif" },
  topBar: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.85rem 1.5rem", background: "#1a3a6b", color: "white", position: "sticky", top: 0, zIndex: 100 },
  topLeft: { display: "flex", alignItems: "center", gap: "1rem" },
  backBtn: { background: "transparent", border: "1.5px solid #5a80aa", color: "#c8d8f0", borderRadius: "6px", padding: "0.3rem 0.85rem", cursor: "pointer", fontSize: "0.82rem", fontFamily: "Sora, sans-serif" },
  pageTitle: { fontFamily: "Sora, sans-serif", fontSize: "1.1rem", fontWeight: 700, color: "white", margin: 0 },
  faqCount: { fontSize: "0.8rem", color: "#93b4d8", fontFamily: "Sora, sans-serif" },
  toastSuccess: { background: "#e6f9ee", color: "#138808", border: "1px solid #b2dfbc", borderRadius: "8px", padding: "0.6rem 1.2rem", margin: "0.75rem 1.5rem 0", fontSize: "0.88rem", fontWeight: 600 },
  toastError: { background: "#fdecea", color: "#c0392b", border: "1px solid #f5c2c7", borderRadius: "8px", padding: "0.6rem 1.2rem", margin: "0.75rem 1.5rem 0", fontSize: "0.88rem", fontWeight: 600 },
  layout: { display: "flex", gap: "1.5rem", padding: "1.25rem 1.5rem", alignItems: "flex-start" },
  formPanel: { width: "360px", flexShrink: 0, background: "white", borderRadius: "14px", padding: "1.5rem", boxShadow: "0 2px 16px rgba(26,58,107,0.08)", position: "sticky", top: "72px" },
  listPanel: { flex: 1, display: "flex", flexDirection: "column", gap: "1rem" },
  panelTitle: { fontFamily: "Sora, sans-serif", color: "#1a3a6b", fontSize: "1rem", fontWeight: 700, marginBottom: "1.2rem" },
  form: { display: "flex", flexDirection: "column", gap: "1rem" },
  formGroup: { display: "flex", flexDirection: "column", gap: "0.3rem" },
  label: { fontSize: "0.82rem", fontWeight: 600, color: "#555577" },
  input: { width: "100%", padding: "0.6rem 0.85rem", border: "1.5px solid #dde3f5", borderRadius: "8px", fontSize: "0.88rem", fontFamily: "Noto Sans, sans-serif", color: "#1a1a2e", outline: "none", background: "white", boxSizing: "border-box" },
  submitBtn: { background: "#1a3a6b", color: "white", border: "none", borderRadius: "8px", padding: "0.7rem", fontFamily: "Sora, sans-serif", fontWeight: 700, fontSize: "0.9rem", marginTop: "0.25rem", transition: "background 0.2s" },
  faqCard: { background: "white", borderRadius: "12px", padding: "1.1rem 1.25rem", boxShadow: "0 2px 12px rgba(26,58,107,0.07)", border: "1px solid #eef0f8" },
  cardHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.6rem" },
  categoryBadge: { background: "#e8f0fe", color: "#1a3a6b", borderRadius: "20px", padding: "0.18rem 0.7rem", fontSize: "0.7rem", fontFamily: "Sora, sans-serif", fontWeight: 600, textTransform: "uppercase" },
  deleteBtn: { background: "#fdecea", color: "#c0392b", border: "1px solid #f5c2c7", borderRadius: "6px", padding: "0.2rem 0.65rem", fontSize: "0.75rem", cursor: "pointer", fontFamily: "Sora, sans-serif", fontWeight: 600 },
  faqQuestion: { fontFamily: "Sora, sans-serif", fontWeight: 700, color: "#1a1a2e", fontSize: "0.9rem", marginBottom: "0.45rem", lineHeight: 1.45 },
  faqAnswer: { color: "#555577", fontSize: "0.85rem", lineHeight: 1.65, marginBottom: "0.75rem" },
  keywordsRow: { display: "flex", flexWrap: "wrap", gap: "0.35rem" },
  keyword: { background: "#f0f4ff", color: "#1a3a6b", border: "1px solid #c8d4ee", borderRadius: "4px", padding: "0.1rem 0.5rem", fontSize: "0.68rem", fontFamily: "Sora, sans-serif" },
};

export default FAQAdminPage;
