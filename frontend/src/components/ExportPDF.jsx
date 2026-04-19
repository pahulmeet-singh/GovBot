import React, { useState } from "react";
import { useLanguage } from "../context/LanguageContext.jsx";

const ExportPDF = ({ messages, sessionId }) => {
  const { lang, t } = useLanguage();
  const [exporting, setExporting] = useState(false);

  if (!messages || messages.filter((m) => m.role === "bot").length === 0) return null;

  const handleExport = () => {
    setExporting(true);
    const now = new Date().toLocaleString("en-IN", { dateStyle: "long", timeStyle: "short" });

    const messageRows = messages.map((msg) => {
      const isUser = msg.role === "user";
      const sourceLabel = msg.source === "faq" ? "📋 FAQ Database" : msg.source === "gemini" ? "🤖 AI Generated" : "";
      return `
        <div class="message ${isUser ? "user-msg" : "bot-msg"}">
          <div class="msg-header">
            <span class="msg-role">${isUser ? "👤 You" : "🏛️ Assistant"}</span>
            ${!isUser && sourceLabel ? `<span class="msg-source">${sourceLabel}</span>` : ""}
          </div>
          <div class="msg-content">${msg.content.replace(/\n/g, "<br/>")}</div>
        </div>`;
    }).join("");

    const printContent = `<!DOCTYPE html><html><head><meta charset="UTF-8"/><title>E-Governance Chat Export</title>
    <style>
      *{box-sizing:border-box;margin:0;padding:0}
      body{font-family:'Segoe UI',Arial,sans-serif;font-size:13px;color:#1a1a2e;background:white}
      .cover{background:linear-gradient(135deg,#1a3a6b,#0f2549);color:white;padding:28px 36px 24px;margin-bottom:24px}
      .cover h1{font-size:20px;font-weight:700;margin-bottom:4px}
      .cover p{font-size:12px;color:#93b4d8;margin-bottom:2px}
      .cover .meta{font-size:11px;color:#7a9fc0;margin-top:8px;padding-top:8px;border-top:1px solid rgba(255,255,255,0.15)}
      .messages{padding:0 36px 36px}
      .message{margin-bottom:16px;page-break-inside:avoid}
      .msg-header{display:flex;align-items:center;gap:8px;margin-bottom:5px}
      .msg-role{font-weight:700;font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#555577}
      .msg-source{font-size:10px;color:#9999bb;background:#f0f4ff;border:1px solid #c8d4ee;border-radius:4px;padding:1px 6px}
      .user-msg .msg-content{background:#1a3a6b;color:white;padding:10px 14px;border-radius:12px 12px 4px 12px;max-width:78%;margin-left:auto;line-height:1.6;white-space:pre-wrap}
      .user-msg .msg-header{justify-content:flex-end}
      .bot-msg .msg-content{background:#f8f9ff;border:1px solid #e0e6f5;color:#1a1a2e;padding:10px 14px;border-radius:4px 12px 12px 12px;max-width:88%;line-height:1.7;white-space:pre-wrap}
      .print-footer{margin-top:28px;padding:12px 36px;border-top:1px solid #dde3f5;font-size:10px;color:#9999bb;display:flex;justify-content:space-between}
      @media print{body{padding:0}@page{margin:0.5in;size:A4}}
    </style></head><body>
    <div class="cover">
      <h1>🏛️ E-Governance Chatbot</h1>
      <p>Digital India Initiative — Chat Export</p>
      <p>Session ID: ${sessionId || "—"}</p>
      <div class="meta">Exported on: ${now} &nbsp;|&nbsp; Total messages: ${messages.length} &nbsp;|&nbsp; Powered by Groq AI + MongoDB FAQ</div>
    </div>
    <div class="messages">${messageRows}</div>
    <div class="print-footer"><span>E-Governance Chatbot — INT219 &amp; INT222</span><span>${now}</span></div>
    </body></html>`;

    const printWindow = window.open("", "_blank", "width=800,height=700");
    printWindow.document.open();
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.onload = () => {
      printWindow.focus();
      printWindow.print();
      printWindow.onafterprint = () => printWindow.close();
      setExporting(false);
    };
    setTimeout(() => setExporting(false), 3000);
  };

  return (
    <button
      style={{ ...styles.btn, opacity: exporting ? 0.7 : 1, cursor: exporting ? "not-allowed" : "pointer" }}
      onClick={handleExport} disabled={exporting}
      title={lang === "hi" ? "चैट PDF डाउनलोड करें" : "Export chat as PDF"}
    >
      {exporting ? t.exporting : t.exportPdf}
    </button>
  );
};

const styles = {
  btn: { background: "transparent", border: "1.5px solid #1a3a6b", color: "#1a3a6b", borderRadius: "6px", padding: "0.22rem 0.75rem", fontSize: "0.78rem", fontFamily: "Sora, sans-serif", fontWeight: 600, transition: "all 0.2s", whiteSpace: "nowrap" },
};

export default ExportPDF;
