import React, { createContext, useContext, useState } from "react";

const translations = {
  en: {
    appTitle: "E-Governance Chatbot",
    appSubtitle: "Digital India Initiative",
    faqAdmin: "🗂️ FAQ Admin",
    logout: "Logout",
    sessionLabel: "E-Governance Assistant — Your digital government helper",
    newChat: "+ New Chat",
    welcomeTitle: "Welcome to E-Governance Assistant",
    welcomeText: "Ask me anything about government services — Aadhaar, PAN, Passport, income tax, government schemes, DigiLocker, and more.",
    suggestions: [
      "How do I apply for Aadhaar card?",
      "What is PM Kisan Samman Nidhi?",
      "How to file ITR online?",
      "How to download DigiLocker?",
    ],
    inputPlaceholder: "Ask about Aadhaar, PAN, passport, income tax, schemes...",
    enterToSend: "Press",
    enterKey: "Enter",
    toSend: "to send",
    shiftEnter: "Shift+Enter for new line",
    faqBadge: "📋 Answered from FAQ database",
    aiBadge: "🤖 AI generated response",
    copyBtn: "⧉ Copy",
    copied: "✓ Copied",
    dialogTitle: "Start a new chat?",
    dialogText: "This will clear your current conversation. This action cannot be undone.",
    cancel: "Cancel",
    confirmClear: "Yes, clear chat",
    chatHistory: "💬 Chat History",
    noSessions: "No past conversations yet.",
    untitledChat: "Untitled Chat",
    deleteChat: "Delete chat",
    deleteChatConfirm: "Delete this chat permanently?",
    today: "Today",
    yesterday: "Yesterday",
    loginTitle: "Welcome Back",
    loginSubtitle: "Login to access the E-Governance Chatbot",
    emailLabel: "Email Address",
    passwordLabel: "Password",
    loginBtn: "Login →",
    loggingIn: "Logging in...",
    noAccount: "New here?",
    createAccount: "Create an account",
    registerTitle: "Create Account",
    registerSubtitle: "Join the E-Governance Chatbot platform",
    nameLabel: "Full Name",
    registerBtn: "Register →",
    registering: "Creating account...",
    haveAccount: "Already have an account?",
    loginHere: "Login here",
    exportPdf: "📄 Export PDF",
    exporting: "⏳",
    micHint: "🎙️ or use mic",
    listening: "Listening...",
    recordingHint: "🔴 Recording... (will stop when you pause)",
  },
  hi: {
    appTitle: "ई-गवर्नेंस चैटबॉट",
    appSubtitle: "डिजिटल इंडिया पहल",
    faqAdmin: "🗂️ FAQ प्रबंधन",
    logout: "लॉगआउट",
    sessionLabel: "ई-गवर्नेंस सहायक — आपका डिजिटल सरकारी सहायक",
    newChat: "+ नई चैट",
    welcomeTitle: "ई-गवर्नेंस सहायक में आपका स्वागत है",
    welcomeText: "सरकारी सेवाओं के बारे में कुछ भी पूछें — आधार, पैन, पासपोर्ट, आयकर, सरकारी योजनाएं, और भी बहुत कुछ।",
    suggestions: [
      "आधार कार्ड के लिए आवेदन कैसे करें?",
      "पीएम किसान सम्मान निधि क्या है?",
      "आईटीआर ऑनलाइन कैसे भरें?",
      "डिजिलॉकर कैसे डाउनलोड करें?",
    ],
    inputPlaceholder: "आधार, पैन, पासपोर्ट, आयकर, योजनाओं के बारे में पूछें...",
    enterToSend: "दबाएं",
    enterKey: "Enter",
    toSend: "भेजने के लिए",
    shiftEnter: "नई पंक्ति के लिए Shift+Enter",
    faqBadge: "📋 FAQ डेटाबेस से उत्तर",
    aiBadge: "🤖 AI द्वारा उत्पन्न उत्तर",
    copyBtn: "⧉ कॉपी",
    copied: "✓ कॉपी हो गया",
    dialogTitle: "नई चैट शुरू करें?",
    dialogText: "इससे आपकी वर्तमान बातचीत मिट जाएगी। यह क्रिया पूर्ववत नहीं की जा सकती।",
    cancel: "रद्द करें",
    confirmClear: "हाँ, चैट साफ करें",
    chatHistory: "💬 चैट इतिहास",
    noSessions: "अभी तक कोई पुरानी बातचीत नहीं।",
    untitledChat: "अनाम चैट",
    deleteChat: "चैट हटाएं",
    deleteChatConfirm: "क्या आप इस चैट को हमेशा के लिए हटाना चाहते हैं?",
    today: "आज",
    yesterday: "कल",
    loginTitle: "वापसी पर स्वागत है",
    loginSubtitle: "ई-गवर्नेंस चैटबॉट एक्सेस करने के लिए लॉगिन करें",
    emailLabel: "ईमेल पता",
    passwordLabel: "पासवर्ड",
    loginBtn: "लॉगिन करें →",
    loggingIn: "लॉगिन हो रहा है...",
    noAccount: "नए हैं?",
    createAccount: "खाता बनाएं",
    registerTitle: "खाता बनाएं",
    registerSubtitle: "ई-गवर्नेंस चैटबॉट प्लेटफॉर्म से जुड़ें",
    nameLabel: "पूरा नाम",
    registerBtn: "पंजीकरण करें →",
    registering: "खाता बनाया जा रहा है...",
    haveAccount: "पहले से खाता है?",
    loginHere: "यहाँ लॉगिन करें",
    exportPdf: "📄 PDF",
    exporting: "⏳",
    micHint: "🎙️ माइक से बोलें",
    listening: "सुन रहा हूँ...",
    recordingHint: "🔴 बोलिए... (बोलना बंद करें तो रुक जाएगा)",
  },
};

const LanguageContext = createContext(null);

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState("en");
  const toggleLanguage = () => setLang((p) => (p === "en" ? "hi" : "en"));
  const t = translations[lang];
  return (
    <LanguageContext.Provider value={{ lang, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be inside LanguageProvider");
  return ctx;
};

export default LanguageContext;
