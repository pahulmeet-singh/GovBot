import mongoose from "mongoose";
import dotenv from "dotenv";
import FAQ from "./models/FAQ.js";
dotenv.config();

const faqs = [
  {
    question: "How do I apply for Aadhaar card?",
    answer: "Visit your nearest Aadhaar Seva Kendra (ASK) or Common Service Centre (CSC) with original Proof of Identity (passport, voter ID, PAN card) and Proof of Address (bank passbook, utility bill). Your biometrics and photo will be captured on the spot and you will receive an acknowledgement slip with an Enrolment ID. Use this ID to track your status at uidai.gov.in. The physical card is delivered by post within 90 days, but you can download your e-Aadhaar from uidai.gov.in within 5–10 days.",
    keywords: ["aadhaar", "apply", "enrollment", "uid", "enrol", "new aadhaar"],
    category: "identity"
  },
  {
    question: "How to download e-Aadhaar online?",
    answer: "Go to myaadhaar.uidai.gov.in and click 'Download Aadhaar'. Enter your 12-digit Aadhaar number, the captcha, and request an OTP on your registered mobile number. Enter the OTP to download your e-Aadhaar as a password-protected PDF. The password is the first four letters of your name in CAPITALS followed by your birth year (e.g. RAHU1998). The e-Aadhaar is legally valid everywhere the physical card is accepted.",
    keywords: ["aadhaar", "download", "eaadhaar", "pdf", "uidai"],
    category: "identity"
  },
  {
    question: "How to apply for a new PAN card?",
    answer: "Apply online through the NSDL portal (onlineservices.nsdl.com) or UTIITSL portal (myutiitsl.com) using Form 49A. Upload a scanned photo, signature, proof of identity, and proof of address. The fee is approximately Rs 107 for a physical card. If your Aadhaar is linked to your mobile number, you can get an instant e-PAN for free at incometax.gov.in under 'Instant e-PAN' — issued in about 10 minutes.",
    keywords: ["pan", "apply", "new pan", "form 49a", "nsdl", "utiitsl"],
    category: "identity"
  },
  {
    question: "How to link Aadhaar with PAN card?",
    answer: "Visit incometax.gov.in and click 'Link Aadhaar' under Quick Links. Enter your PAN and Aadhaar number and pay the Rs 1,000 penalty fee via e-Pay Tax on the same portal. Verify with an OTP sent to your Aadhaar-linked mobile. Linking is confirmed within 4–5 working days. An unlinked PAN becomes inoperative and income tax refunds will be withheld.",
    keywords: ["aadhaar", "pan", "link", "link aadhaar pan", "inoperative"],
    category: "identity"
  },
  {
    question: "How to file income tax return ITR online?",
    answer: "Login to incometax.gov.in using your PAN. Go to e-File → Income Tax Returns → File Income Tax Return. Select the correct Assessment Year and ITR form (ITR-1 for salaried individuals earning up to Rs 50 lakh). Pre-filled data from Form 26AS will load automatically — verify it, fill remaining details, and submit. E-verify within 30 days using Aadhaar OTP, net banking, or Demat account. Without e-verification the return is invalid.",
    keywords: ["itr", "income tax", "return", "filing", "efiling", "tax return", "sahaj"],
    category: "tax"
  },
  {
    question: "What is DigiLocker and how do I use it?",
    answer: "DigiLocker is a Government of India platform that provides every citizen a secure digital wallet to store official documents. Documents like Aadhaar, driving licence, vehicle RC, and mark sheets are available directly from issuing agencies and are legally equivalent to physical originals. Sign up at digilocker.gov.in or the DigiLocker app using your Aadhaar-linked mobile number. DigiLocker documents are accepted by traffic police, banks, and government offices.",
    keywords: ["digilocker", "digital locker", "documents", "driving licence", "marksheet"],
    category: "digital-india"
  },
  {
    question: "How to apply for a passport in India?",
    answer: "Register at passportindia.gov.in, fill the application form, and pay the fee online (Rs 1,500 for normal, Rs 3,500 for Tatkal). Book an appointment at your nearest Passport Seva Kendra (PSK) and carry original documents. After your appointment, police verification is conducted and your passport is dispatched. Track your application status on the Passport Seva portal using your reference number.",
    keywords: ["passport", "apply", "seva", "kendra", "tatkal", "new passport"],
    category: "travel"
  },
  {
    question: "What is PM Kisan Samman Nidhi and how to apply?",
    answer: "PM Kisan Samman Nidhi provides Rs 6,000 per year to small and marginal farmer families, paid as three instalments of Rs 2,000 directly into their bank accounts via DBT. To apply, visit pmkisan.gov.in and click 'New Farmer Registration'. Enter your Aadhaar number, bank account details, and land ownership details. Your local Patwari will verify the application. Check payment status under 'Beneficiary Status'.",
    keywords: ["pm kisan", "kisan", "farmer", "scheme", "samman nidhi", "6000", "agriculture"],
    category: "schemes"
  },
  {
    question: "How to apply for Voter ID card?",
    answer: "Apply online at voters.eci.gov.in by filling Form 6 under 'Register as New Voter'. Upload your photo and address proof. You must be 18 or older as of January 1st of the current year. A Booth Level Officer may visit to verify your details. Once approved, the Voter ID (EPIC card) is dispatched by post. You can also download a digital e-EPIC from the same portal after verification.",
    keywords: ["voter", "voter id", "epic", "election", "vote", "register voter"],
    category: "identity"
  },
  {
    question: "What is Ayushman Bharat and how do I check eligibility?",
    answer: "Ayushman Bharat PM-JAY provides health insurance of up to Rs 5 lakh per family per year for hospitalization at empanelled public and private hospitals across India, completely cashless. Eligibility is based on SECC 2011 data. Check your eligibility at pmjay.gov.in or call helpline 14555. If eligible, get your Ayushman card made at any Common Service Centre (CSC) or empanelled hospital using your Aadhaar card.",
    keywords: ["ayushman", "pmjay", "health insurance", "jan arogya", "hospital", "5 lakh"],
    category: "schemes"
  }
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB");
    await FAQ.deleteMany({});
    console.log("🗑️  Cleared existing FAQs");
    await FAQ.insertMany(faqs);
    console.log("✅ 10 FAQs inserted successfully!");
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed:", error.message);
    process.exit(1);
  }
};

seed();
