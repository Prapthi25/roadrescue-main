import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Zap, Brain, Loader2, AlertCircle, Mic, MicOff, Globe, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/contexts/AuthContext";

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────
type Language = "en" | "kn" | "hi";
type Severity = "low" | "medium" | "high";

interface LocalisedText {
  en: string;
  kn: string;
  hi: string;
}

interface FaultRule {
  keywords: { en: string[]; kn: string[]; hi: string[] };
  fault: LocalisedText;
  mechanicType: LocalisedText;
  description: LocalisedText;
  severity: Severity;
  confidence: number;
  icon: string;
}

// ─────────────────────────────────────────────
// UI label translations
// ─────────────────────────────────────────────
const UI_TEXT = {
  heading:      { en: "AI Vehicle Diagnosis",       kn: "AI ವಾಹನ ರೋಗನಿರ್ಣಯ",         hi: "AI वाहन निदान" },
  sub:          { en: "Describe symptoms in your language — AI predicts the fault instantly.",
                  kn: "ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ಲಕ್ಷಣಗಳನ್ನು ವಿವರಿಸಿ — AI ತಕ್ಷಣ ದೋಷವನ್ನು ಊಹಿಸುತ್ತದೆ.",
                  hi: "अपनी भाषा में लक्षण बताएं — AI तुरंत खराबी बताएगा।" },
  label:        { en: "What's wrong with your vehicle?", kn: "ನಿಮ್ಮ ವಾಹನದಲ್ಲಿ ಏನು ತಪ್ಪಾಗಿದೆ?", hi: "आपके वाहन में क्या खराबी है?" },
  placeholder:  { en: "e.g. Engine overheating, flat tyre, won't start…",
                  kn: "ಉದಾ: ಎಂಜಿನ್ ಬಿಸಿ, ಟಯರ್ ಪಂಚರ್, ಸ್ಟಾರ್ಟ್ ಆಗುತ್ತಿಲ್ಲ…",
                  hi: "जैसे: इंजन गर्म, टायर पंचर, स्टार्ट नहीं हो रहा…" },
  analyzing:    { en: "Analyzing symptoms…",   kn: "ಲಕ್ಷಣಗಳನ್ನು ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ…", hi: "लक्षणों का विश्लेषण हो रहा है…" },
  predicted:    { en: "Predicted Fault",        kn: "ಊಹಿಸಿದ ದೋಷ",                    hi: "अनुमानित खराबी" },
  confidence:   { en: "Confidence",             kn: "ವಿಶ್ವಾಸ",                        hi: "आत्मविश्वास" },
  mechanic:     { en: "Recommended Mechanic",   kn: "ಶಿಫಾರಸು ಮಾಡಿದ ಮೆಕ್ಯಾನಿಕ್",       hi: "अनुशंसित मैकेनिक" },
  means:        { en: "What This Means",        kn: "ಇದರ ಅರ್ಥ",                       hi: "इसका मतलब" },
  requestHelp:  { en: "Request Help Now",       kn: "ಈಗ ಸಹಾಯ ಕೇಳಿ",                  hi: "अभी मदद माँगें" },
  loginHelp:    { en: "Login to Get Help",      kn: "ಸಹಾಯಕ್ಕಾಗಿ ಲಾಗಿನ್ ಮಾಡಿ",          hi: "मदद के लिए लॉगिन करें" },
  tryExamples:  { en: "Try these examples:",   kn: "ಈ ಉದಾಹರಣೆಗಳನ್ನು ಪ್ರಯತ್ನಿಸಿ:",    hi: "ये उदाहरण आज़माएं:" },
  empty:        { en: "Start typing to get AI diagnosis in real time",
                  kn: "ರಿಯಲ್ ಟೈಮ್ ನಲ್ಲಿ AI ರೋಗನಿರ್ಣಯ ಪಡೆಯಲು ಟೈಪ್ ಮಾಡಿ",
                  hi: "रियल टाइम में AI निदान पाने के लिए टाइप करें" },
  severity:     {
    high:   { en: "🔴 Critical",  kn: "🔴 ತೀವ್ರ",       hi: "🔴 गंभीर" },
    medium: { en: "🟡 Moderate",  kn: "🟡 ಮಧ್ಯಮ",        hi: "🟡 मध्यम" },
    low:    { en: "🟢 Minor",     kn: "🟢 ಸಣ್ಣ",          hi: "🟢 मामूली" },
  },
};

// ─────────────────────────────────────────────
// Quick example chips per language
// ─────────────────────────────────────────────
const EXAMPLES: Record<Language, string[]> = {
  en: ["Won't start, dim headlights", "Engine overheating", "Flat tyre", "Brake failure", "Oil leak", "Steering hard to turn"],
  kn: ["ಸ್ಟಾರ್ಟ್ ಆಗುತ್ತಿಲ್ಲ, ಬ್ಯಾಟರಿ ಸಮಸ್ಯೆ", "ಎಂಜಿನ್ ಓವರ್ ಹೀಟ್", "ಟಯರ್ ಪಂಚರ್", "ಬ್ರೇಕ್ ಫೇಲ್", "ಎಣ್ಣೆ ಸೋರಿಕೆ", "ಸ್ಟೇರಿಂಗ್ ಕಷ್ಟ"],
  hi: ["स्टार्ट नहीं हो रहा, बैटरी खराब", "इंजन गर्म हो रहा है", "टायर पंचर", "ब्रेक काम नहीं कर रहा", "तेल लीक", "स्टेयरिंग कड़ा है"],
};

// ─────────────────────────────────────────────
// Fault rule database — trilingual
// ─────────────────────────────────────────────
const FAULT_RULES: FaultRule[] = [
  {
    keywords: {
      en: ["won't start", "no start", "headlight dim", "battery", "no power", "dead battery"],
      kn: ["ಸ್ಟಾರ್ಟ್ ಆಗುತ್ತಿಲ್ಲ", "ಬ್ಯಾಟರಿ", "ಲೈಟ್ ಮಂದ", "ಪವರ್ ಇಲ್ಲ"],
      hi: ["स्टार्ट नहीं", "बैटरी", "लाइट मंद", "पावर नहीं", "चालू नहीं हो रहा"],
    },
    fault:       { en: "Battery Issue",         kn: "ಬ್ಯಾಟರಿ ಸಮಸ್ಯೆ",        hi: "बैटरी की खराबी" },
    mechanicType:{ en: "Auto Electrician",      kn: "ಆಟೋ ಎಲೆಕ್ಟ್ರೀಶಿಯನ್",  hi: "ऑटो इलेक्ट्रीशियन" },
    description: {
      en: "Your vehicle's battery is likely depleted or faulty. Needs replacement or charging.",
      kn: "ನಿಮ್ಮ ವಾಹನದ ಬ್ಯಾಟರಿ ಖಾಲಿ ಅಥವಾ ದೋಷಪೂರಿತವಾಗಿರಬಹುದು. ಬದಲಾವಣೆ ಅಥವಾ ಚಾರ್ಜಿಂಗ್ ಅಗತ್ಯ.",
      hi: "आपके वाहन की बैटरी खत्म या खराब हो सकती है। इसे बदलने या चार्ज करने की जरूरत है।",
    },
    severity: "high", confidence: 92, icon: "🔋",
  },
  {
    keywords: {
      en: ["overheat", "overheating", "temperature high", "steam", "hot engine", "engine hot"],
      kn: ["ಓವರ್ ಹೀಟ್", "ಎಂಜಿನ್ ಬಿಸಿ", "ತಾಪಮಾನ ಹೆಚ್ಚು", "ಹೊಗೆ"],
      hi: ["ओवरहीट", "गर्म", "इंजन गर्म", "तापमान ज्यादा", "धुआं"],
    },
    fault:       { en: "Cooling System Issue",  kn: "ಕೂಲಿಂಗ್ ಸಿಸ್ಟಮ್ ಸಮಸ್ಯೆ", hi: "कूलिंग सिस्टम की खराबी" },
    mechanicType:{ en: "Engine Specialist",     kn: "ಎಂಜಿನ್ ತಜ್ಞ",           hi: "इंजन विशेषज्ञ" },
    description: {
      en: "Cooling system malfunction. Check radiator, coolant level, or thermostat immediately.",
      kn: "ಕೂಲಿಂಗ್ ಸಿಸ್ಟಮ್ ಅಸಮರ್ಪಕ. ರೇಡಿಯೇಟರ್, ಕೂಲಂಟ್ ಮಟ್ಟ ಅಥವಾ ಥರ್ಮೋಸ್ಟ್ಯಾಟ್ ಪರಿಶೀಲಿಸಿ.",
      hi: "कूलिंग सिस्टम में खराबी। रेडिएटर, कूलेंट लेवल या थर्मोस्टेट तुरंत जांचें।",
    },
    severity: "high", confidence: 88, icon: "🌡️",
  },
  {
    keywords: {
      en: ["tyre puncture", "flat tyre", "punctured", "flat tire", "tyre damage", "tire flat"],
      kn: ["ಟಯರ್ ಪಂಚರ್", "ಫ್ಲಾಟ್ ಟಯರ್", "ಟಯರ್ ಹಾಳಾಗಿದೆ"],
      hi: ["टायर पंचर", "फ्लैट टायर", "पंक्चर", "टायर खराब"],
    },
    fault:       { en: "Flat Tyre",             kn: "ಟಯರ್ ಪಂಚರ್",            hi: "टायर पंचर" },
    mechanicType:{ en: "Tyre Specialist",       kn: "ಟಯರ್ ತಜ್ಞ",             hi: "टायर मैकेनिक" },
    description: {
      en: "Tyre puncture or damage detected. Needs repair or replacement immediately.",
      kn: "ಟಯರ್ ಪಂಚರ್ ಅಥವಾ ಹಾನಿ ಪತ್ತೆಯಾಗಿದೆ. ತಕ್ಷಣ ದುರಸ್ತಿ ಅಥವಾ ಬದಲಾವಣೆ ಅಗತ್ಯ.",
      hi: "टायर में पंक्चर या क्षति पाई गई। तुरंत मरम्मत या बदलाव जरूरी है।",
    },
    severity: "medium", confidence: 95, icon: "🛞",
  },
  {
    keywords: {
      en: ["brake fail", "brakes not working", "brake problem", "no brakes", "brake issue"],
      kn: ["ಬ್ರೇಕ್ ಕೆಲಸ ಮಾಡುತ್ತಿಲ್ಲ", "ಬ್ರೇಕ್ ಸಮಸ್ಯೆ", "ಬ್ರೇಕ್ ಫೇಲ್"],
      hi: ["ब्रेक काम नहीं", "ब्रेक फेल", "ब्रेक की समस्या", "ब्रेक नहीं लग रहा"],
    },
    fault:       { en: "Brake System Failure",  kn: "ಬ್ರೇಕ್ ವ್ಯವಸ್ಥೆ ವಿಫಲ",    hi: "ब्रेक सिस्टम फेल" },
    mechanicType:{ en: "Brake Specialist",      kn: "ಬ್ರೇಕ್ ತಜ್ಞ",            hi: "ब्रेक विशेषज्ञ" },
    description: {
      en: "Critical brake system issue. Do not drive. Immediate professional attention required.",
      kn: "ತೀವ್ರ ಬ್ರೇಕ್ ವ್ಯವಸ್ಥೆ ಸಮಸ್ಯೆ. ವಾಹನ ಚಲಾಯಿಸಬೇಡಿ. ತಕ್ಷಣ ತಜ್ಞರ ಸಹಾಯ ಅಗತ್ಯ.",
      hi: "गंभीर ब्रेक समस्या। वाहन न चलाएं। तुरंत विशेषज्ञ की मदद जरूरी है।",
    },
    severity: "high", confidence: 90, icon: "⛔",
  },
  {
    keywords: {
      en: ["engine knock", "knocking sound", "engine noise", "strange noise", "rattling"],
      kn: ["ಎಂಜಿನ್ ಶಬ್ದ", "ನಾಕಿಂಗ್", "ವಿಚಿತ್ರ ಶಬ್ದ"],
      hi: ["इंजन की आवाज", "खट-खट", "अजीब आवाज", "इंजन शोर"],
    },
    fault:       { en: "Engine Knocking",       kn: "ಎಂಜಿನ್ ನಾಕಿಂಗ್",          hi: "इंजन में खटखट" },
    mechanicType:{ en: "Engine Specialist",     kn: "ಎಂಜಿನ್ ತಜ್ಞ",             hi: "इंजन विशेषज्ञ" },
    description: {
      en: "Abnormal engine noise. Could be timing, fuel, or internal engine damage.",
      kn: "ಅಸಾಮಾನ್ಯ ಎಂಜಿನ್ ಶಬ್ದ. ಟೈಮಿಂಗ್, ಇಂಧನ ಅಥವಾ ಆಂತರಿಕ ಹಾನಿ ಕಾರಣವಾಗಿರಬಹುದು.",
      hi: "असामान्य इंजन की आवाज। टाइमिंग, ईंधन, या आंतरिक क्षति हो सकती है।",
    },
    severity: "medium", confidence: 78, icon: "🔊",
  },
  {
    keywords: {
      en: ["oil leak", "fluid leak", "leaking", "dripping", "oil drip"],
      kn: ["ಎಣ್ಣೆ ಸೋರಿಕೆ", "ದ್ರವ ಸೋರಿಕೆ", "ಸೋರುತ್ತಿದೆ"],
      hi: ["तेल लीक", "द्रव रिसाव", "तेल टपक रहा है"],
    },
    fault:       { en: "Fluid Leak",            kn: "ದ್ರವ ಸೋರಿಕೆ",             hi: "तरल पदार्थ का रिसाव" },
    mechanicType:{ en: "General Mechanic",      kn: "ಸಾಮಾನ್ಯ ಮೆಕ್ಯಾನಿಕ್",     hi: "सामान्य मैकेनिक" },
    description: {
      en: "Engine or transmission fluid leak. Check for damaged seals or gaskets.",
      kn: "ಎಂಜಿನ್ ಅಥವಾ ಟ್ರಾನ್ಸ್‌ಮಿಷನ್ ದ್ರವ ಸೋರಿಕೆ. ಹಾನಿಗೊಳಗಾದ ಸೀಲ್ ಅಥವಾ ಗ್ಯಾಸ್ಕೆಟ್ ಪರಿಶೀಲಿಸಿ.",
      hi: "इंजन या ट्रांसमिशन में तरल रिसाव। क्षतिग्रस्त सील या गैस्केट जांचें।",
    },
    severity: "medium", confidence: 82, icon: "💧",
  },
  {
    keywords: {
      en: ["steering hard", "steering stiff", "steering problem", "power steering"],
      kn: ["ಸ್ಟೇರಿಂಗ್ ಕಷ್ಟ", "ಸ್ಟೇರಿಂಗ್ ಸಮಸ್ಯೆ", "ತಿರುಗಲು ಕಷ್ಟ"],
      hi: ["स्टेयरिंग कड़ा", "स्टेयरिंग की समस्या", "मोड़ने में दिक्कत"],
    },
    fault:       { en: "Power Steering Issue",  kn: "ಪವರ್ ಸ್ಟೇರಿಂಗ್ ಸಮಸ್ಯೆ",   hi: "पावर स्टेयरिंग की खराबी" },
    mechanicType:{ en: "Steering Specialist",   kn: "ಸ್ಟೇರಿಂಗ್ ತಜ್ಞ",          hi: "स्टेयरिंग विशेषज्ञ" },
    description: {
      en: "Power steering malfunction. Check fluid level and pump condition.",
      kn: "ಪವರ್ ಸ್ಟೇರಿಂಗ್ ಅಸಮರ್ಪಕ. ದ್ರವ ಮಟ್ಟ ಮತ್ತು ಪಂಪ್ ಸ್ಥಿತಿ ಪರಿಶೀಲಿಸಿ.",
      hi: "पावर स्टेयरिंग सिस्टम में खराबी। फ्लूइड लेवल और पंप की स्थिति जांचें।",
    },
    severity: "medium", confidence: 80, icon: "🔄",
  },
  {
    keywords: {
      en: ["fuel", "no fuel", "fuel problem", "fuel pump", "petrol", "diesel"],
      kn: ["ಇಂಧನ", "ಪೆಟ್ರೋಲ್", "ಡೀಸೆಲ್", "ಇಂಧನ ಸಮಸ್ಯೆ"],
      hi: ["ईंधन", "पेट्रोल", "डीजल", "ईंधन की समस्या", "फ्यूल पंप"],
    },
    fault:       { en: "Fuel System Issue",     kn: "ಇಂಧನ ವ್ಯವಸ್ಥೆ ಸಮಸ್ಯೆ",    hi: "ईंधन प्रणाली की खराबी" },
    mechanicType:{ en: "Fuel System Specialist",kn: "ಇಂಧನ ತಜ್ಞ",               hi: "ईंधन प्रणाली विशेषज्ञ" },
    description: {
      en: "Fuel pump or fuel system problem. Fuel filter or pump may need replacement.",
      kn: "ಇಂಧನ ಪಂಪ್ ಅಥವಾ ಇಂಧನ ವ್ಯವಸ್ಥೆ ಸಮಸ್ಯೆ. ಇಂಧನ ಫಿಲ್ಟರ್ ಅಥವಾ ಪಂಪ್ ಬದಲಾವಣೆ ಅಗತ್ಯ.",
      hi: "फ्यूल पंप या फ्यूल सिस्टम में समस्या। फ्यूल फिल्टर या पंप बदलना पड़ सकता है।",
    },
    severity: "high", confidence: 87, icon: "⛽",
  },
  {
    keywords: {
      en: ["alternator", "charging", "battery not charging", "not charging"],
      kn: ["ಆಲ್ಟರ್ನೇಟರ್", "ಚಾರ್ಜಿಂಗ್ ಇಲ್ಲ", "ಬ್ಯಾಟರಿ ಚಾರ್ಜ್ ಆಗುತ್ತಿಲ್ಲ"],
      hi: ["अल्टरनेटर", "चार्जिंग नहीं", "बैटरी चार्ज नहीं हो रही"],
    },
    fault:       { en: "Alternator Failure",    kn: "ಆಲ್ಟರ್ನೇಟರ್ ವಿಫಲ",        hi: "अल्टरनेटर खराब" },
    mechanicType:{ en: "Auto Electrician",      kn: "ಆಟೋ ಎಲೆಕ್ಟ್ರೀಶಿಯನ್",   hi: "ऑटो इलेक्ट्रीशियन" },
    description: {
      en: "Alternator is not charging the battery. Immediate repair or replacement needed.",
      kn: "ಆಲ್ಟರ್ನೇಟರ್ ಬ್ಯಾಟರಿ ಚಾರ್ಜ್ ಮಾಡುತ್ತಿಲ್ಲ. ತಕ್ಷಣ ದುರಸ್ತಿ ಅಥವಾ ಬದಲಾವಣೆ ಅಗತ್ಯ.",
      hi: "अल्टरनेटर बैटरी चार्ज नहीं कर रहा। तुरंत मरम्मत या बदलाव जरूरी है।",
    },
    severity: "high", confidence: 89, icon: "⚡",
  },
  {
    keywords: {
      en: ["transmission", "gear slip", "shifting problem", "gear change"],
      kn: ["ಟ್ರಾನ್ಸ್‌ಮಿಷನ್", "ಗೇರ್ ಬದಲಾಯಿಸಲು ಸಮಸ್ಯೆ", "ಗೇರ್ ಸ್ಲಿಪ್"],
      hi: ["ट्रांसमिशन", "गियर की समस्या", "गियर नहीं बदल रहा", "गियर फिसल रहा"],
    },
    fault:       { en: "Transmission Problem",  kn: "ಟ್ರಾನ್ಸ್‌ಮಿಷನ್ ಸಮಸ್ಯೆ",   hi: "ट्रांसमिशन की खराबी" },
    mechanicType:{ en: "Transmission Specialist",kn: "ಟ್ರಾನ್ಸ್‌ಮಿಷನ್ ತಜ್ಞ",    hi: "ट्रांसमिशन विशेषज्ञ" },
    description: {
      en: "Transmission slipping or shifting issues. Fluid level or internal damage may be the cause.",
      kn: "ಟ್ರಾನ್ಸ್‌ಮಿಷನ್ ಸ್ಲಿಪಿಂಗ್ ಅಥವಾ ಶಿಫ್ಟಿಂಗ್ ಸಮಸ್ಯೆ. ದ್ರವ ಮಟ್ಟ ಅಥವಾ ಆಂತರಿಕ ಹಾನಿ ಕಾರಣ.",
      hi: "ट्रांसमिशन फिसलन या गियर बदलने की समस्या। फ्लूइड लेवल या आंतरिक क्षति कारण हो सकती है।",
    },
    severity: "high", confidence: 85, icon: "⚙️",
  },
];

// ─────────────────────────────────────────────
// Core AI prediction engine
// ─────────────────────────────────────────────
function runDiagnosis(input: string, lang: Language) {
  const lower = input.toLowerCase();
  let best: FaultRule | null = null;
  let maxMatches = 0;

  for (const rule of FAULT_RULES) {
    const allKeywords = [...rule.keywords.en, ...rule.keywords.kn, ...rule.keywords.hi];
    const matches = allKeywords.filter((kw) => lower.includes(kw.toLowerCase())).length;
    if (matches > maxMatches) {
      maxMatches = matches;
      best = rule;
    }
  }

  if (best && maxMatches > 0) {
    return {
      ...best,
      confidence: Math.min(best.confidence, Math.max(70, best.confidence - (2 - maxMatches) * 2)),
    };
  }
  return null; // no match
}

// ─────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────
export default function AIPredictionTool() {
  const { user } = useAuth();
  const [lang, setLang] = useState<Language>("en");
  const [symptom, setSymptom] = useState("");
  const [result, setResult] = useState<FaultRule | null>(null);
  const [confidence, setConfidence] = useState(0);
  const [analyzing, setAnalyzing] = useState(false);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  const t = (key: keyof typeof UI_TEXT) => {
    const v = UI_TEXT[key] as any;
    return typeof v === "object" && "en" in v ? v[lang] : v;
  };

  const analyze = (text: string) => {
    setSymptom(text);
    if (!text.trim()) { setResult(null); return; }
    setAnalyzing(true);
    setResult(null);
    setTimeout(() => {
      const r = runDiagnosis(text, lang);
      setResult(r);
      setConfidence(r?.confidence ?? 0);
      setAnalyzing(false);
    }, 400);
  };

  // Voice input via Web Speech API
  const toggleVoice = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const rec = new SpeechRecognition();
    rec.lang = lang === "kn" ? "kn-IN" : lang === "hi" ? "hi-IN" : "en-IN";
    rec.continuous = false;
    rec.onresult = (e: any) => {
      const transcript = e.results[0][0].transcript;
      analyze(transcript);
      setListening(false);
    };
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    rec.start();
    setListening(true);
  };

  const severityColors: Record<Severity, string> = {
    high:   "from-red-50   to-red-100/50   border-red-200   text-red-800",
    medium: "from-amber-50 to-amber-100/50 border-amber-200 text-amber-800",
    low:    "from-green-50 to-green-100/50 border-green-200 text-green-800",
  };

  return (
    <section className="py-20 bg-gradient-to-b from-primary/5 to-white" id="ai-diagnosis">
      <div className="container mx-auto px-4">

        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 mb-4 px-4 py-2 bg-accent/10 border border-accent/30 rounded-full">
            <Brain className="h-4 w-4 text-accent" />
            <span className="text-accent font-semibold text-sm">AI-Powered · Multilingual</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-primary mb-4">{t("heading")}</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">{t("sub")}</p>
        </div>

        <div className="max-w-3xl mx-auto space-y-6">

          {/* Language Switcher */}
          <div className="flex items-center justify-center gap-2">
            <Globe className="h-4 w-4 text-muted-foreground" />
            {(["en", "kn", "hi"] as Language[]).map((l) => (
              <button
                key={l}
                onClick={() => { setLang(l); setResult(null); setSymptom(""); }}
                className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all ${
                  lang === l
                    ? "bg-primary text-white shadow-sm"
                    : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                }`}
              >
                {l === "en" ? "English" : l === "kn" ? "ಕನ್ನಡ" : "हिंदी"}
              </button>
            ))}
          </div>

          {/* Main Card */}
          <Card className="p-8 border-2 border-accent/20 shadow-2xl bg-gradient-to-br from-white to-gray-50/80">

            {/* Input */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-primary mb-3">{t("label")}</label>
              <div className="relative flex gap-2">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={symptom}
                    onChange={(e) => analyze(e.target.value)}
                    placeholder={t("placeholder") as string}
                    className="w-full px-4 py-3.5 pr-12 border-2 border-gray-200 rounded-xl focus:border-accent focus:outline-none transition text-base bg-white"
                  />
                  <Brain className="absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-accent/50 pointer-events-none" />
                </div>
                {/* Voice button */}
                <button
                  type="button"
                  onClick={toggleVoice}
                  title={listening ? "Stop recording" : "Speak your symptom"}
                  className={`shrink-0 w-12 h-12 rounded-xl flex items-center justify-center transition-all ${
                    listening
                      ? "bg-red-500 text-white shadow-lg shadow-red-300 animate-pulse"
                      : "bg-primary/10 hover:bg-primary/20 text-primary"
                  }`}
                >
                  {listening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                </button>
              </div>
              {listening && (
                <p className="text-xs text-red-500 mt-2 font-medium animate-pulse">
                  🎙 Listening… speak now
                </p>
              )}
            </div>

            {/* Analyzing state */}
            {analyzing && (
              <div className="flex items-center justify-center py-10 gap-3">
                <Loader2 className="h-6 w-6 text-accent animate-spin" />
                <span className="text-muted-foreground font-medium">{t("analyzing")}</span>
              </div>
            )}

            {/* Result */}
            {!analyzing && result && (
              <div className={`animate-fade-in rounded-2xl border-2 bg-gradient-to-br p-6 space-y-5 ${severityColors[result.severity]}`}>

                {/* Fault + confidence */}
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider opacity-70 mb-1">{t("predicted")}</p>
                    <p className="text-2xl font-black text-primary">{result.icon} {result.fault[lang]}</p>
                    <p className="text-sm font-semibold mt-1">
                      {(UI_TEXT.severity[result.severity] as any)[lang]}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-bold uppercase tracking-wider opacity-70 mb-1">{t("confidence")}</p>
                    <p className="text-4xl font-black text-accent">{confidence}%</p>
                  </div>
                </div>

                {/* Confidence bar */}
                <div className="h-2.5 bg-white/60 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-accent rounded-full transition-all duration-700"
                    style={{ width: `${confidence}%` }}
                  />
                </div>

                {/* Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-current/10">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider opacity-60 mb-1">{t("mechanic")}</p>
                    <p className="font-bold flex items-center gap-2 text-primary">
                      🔧 {result.mechanicType[lang]}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider opacity-60 mb-1">{t("means")}</p>
                    <p className="text-sm leading-relaxed text-primary/80">{result.description[lang]}</p>
                  </div>
                </div>

                {/* CTA */}
                <div className="pt-2 border-t border-current/10">
                  {user ? (
                    <Link href="/dashboard">
                      <Button className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-5">
                        {t("requestHelp")} <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </Link>
                  ) : (
                    <Link href="/login">
                      <Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-bold py-5">
                        🔒 {t("loginHelp")} <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            )}

            {/* No match */}
            {!analyzing && symptom && !result && (
              <div className="text-center py-8 text-muted-foreground">
                <AlertCircle className="h-8 w-8 mx-auto mb-2 text-amber-400" />
                <p className="font-medium text-sm">Could not identify the issue. Try describing it differently or use a keyword from the examples below.</p>
              </div>
            )}

            {/* Empty state */}
            {!analyzing && !symptom && (
              <div className="text-center py-10 text-muted-foreground">
                <Brain className="h-14 w-14 mx-auto mb-4 text-accent/20" />
                <p>{t("empty")}</p>
              </div>
            )}
          </Card>

          {/* Example chips */}
          <div className="p-5 bg-primary/5 border border-primary/10 rounded-2xl">
            <p className="text-sm font-semibold text-primary mb-3">{t("tryExamples")}</p>
            <div className="flex flex-wrap gap-2">
              {EXAMPLES[lang].map((ex, i) => (
                <button
                  key={i}
                  onClick={() => analyze(ex)}
                  className="text-xs px-3 py-2 bg-white border border-gray-200 hover:border-accent hover:bg-accent/5 hover:text-accent rounded-full transition-all font-medium text-gray-600"
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>

          {/* Info bar */}
          <div className="flex items-start gap-3 p-4 bg-blue-50 border border-blue-200 rounded-xl text-sm text-blue-700">
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
            <p>
              <span className="font-bold">How it works: </span>
              Our rule-based AI matches your description against a database of common vehicle faults in real time — no internet or API key needed. Always consult a professional mechanic for the final diagnosis.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
