import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Zap, Brain, Loader2, AlertCircle, Mic, MicOff, Globe, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/contexts/AuthContext";

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────
type Language = "en" | "kn" | "hi" | "te" | "ta";
type Severity = "low" | "medium" | "high";

interface LocalisedText {
  en: string;
  kn: string;
  hi: string;
  te: string;
  ta: string;
}

interface FaultRule {
  keywords: { en: string[]; kn: string[]; hi: string[]; te: string[]; ta: string[] };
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
  heading:      { 
    en: "AI Vehicle Diagnosis",       
    kn: "AI ವಾಹನ ರೋಗನಿರ್ಣಯ",         
    hi: "AI वाहन निदान",
    te: "AI వాహన రోగనిర్ధారణ",
    ta: "AI வாகன கண்டறிதல்" 
  },
  sub:          { 
    en: "Describe symptoms in your language — AI predicts the fault instantly.",
    kn: "ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ಲಕ್ಷಣಗಳನ್ನು ವಿವರಿಸಿ — AI ತಕ್ಷಣ ದೋಷವನ್ನು ಊಹಿಸುತ್ತದೆ.",
    hi: "अपनी भाषा में लक्षण बताएं — AI तुरंत खराबी बताएगा।",
    te: "మీ భాషలో లక్షణాలను వివరించండి — AI తక్షణమే లోపాన్ని అంచనా వేస్తుంది.",
    ta: "உங்கள் மொழியில் அறிகுறிகளை விளக்குங்கள் — AI உடனடியாக பழுதை கணிக்கும்." 
  },
  label:        { 
    en: "What's wrong with your vehicle?", 
    kn: "ನಿಮ್ಮ ವಾಹನದಲ್ಲಿ ಏನು తప్పಾಗಿದೆ?", 
    hi: "आपके वाहन में क्या खराबी है?",
    te: "మీ వాహనంలో ఏమి సమస్య ఉంది?",
    ta: "உங்கள் வாகனத்தில் என்ன பிரச்சனை?" 
  },
  placeholder:  { 
    en: "e.g. Engine overheating, flat tyre, won't start…",
    kn: "ಉದಾ: ಎಂಜಿನ್ ಬಿಸಿ, ಟಯರ್ ಪಂಚರ್, ಸ್ಟಾರ್ಟ్ ಆಗುತ್ತಿಲ್ಲ…",
    hi: "जैसे: इंजन गर्म, टायर पंचर, स्टार्ट नहीं हो रहा…",
    te: "ఉదా: ఇంజిన్ వేడెక్కడం, ఫ్లాట్ టైర్, స్టార్ట్ కావడం లేదు...",
    ta: "உதாரணம்: இன்ஜின் சூடாதல், பிளாட் டயர், ஸ்டார்ட் ஆகவில்லை..." 
  },
  analyzing:    { 
    en: "Analyzing symptoms…",   
    kn: "ಲಕ್ಷಣಗಳನ್ನು ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ…", 
    hi: "लक्षणों का विश्लेषण हो रहा है…",
    te: "లక్షణాలను విశ్లేషిస్తోంది...",
    ta: "அறிகுறிகளை ஆய்வு செய்கிறது..." 
  },
  predicted:    { 
    en: "Predicted Fault",        
    kn: "ಊಹಿಸಿದ ದೋಷ",                    
    hi: "अनुमानित खराबी",
    te: "అంచనా వేసిన లోపం",
    ta: "கணிக்கப்பட்ட பழுது" 
  },
  confidence:   { 
    en: "Confidence",             
    kn: "ವಿಶ್ವಾಸ",                        
    hi: "आत्मविश्वास",
    te: "ఖచ్చితత్వం",
    ta: "நம்பகத்தன்மை" 
  },
  mechanic:     { 
    en: "Recommended Mechanic",   
    kn: "ಶಿಫಾರಸು ಮಾಡಿದ ಮೆಕ್ಯಾನಿಕ್",       
    hi: "अनुशंसित मैकेनिक",
    te: "సిఫార్సు చేయబడిన మెకానిక్",
    ta: "பரிந்துரைக்கப்பட்ட மெக்கானிக்" 
  },
  means:        { 
    en: "What This Means",        
    kn: "ಇದರ ಅರ್ಥ",                       
    hi: "इसका मतलब",
    te: "దీని అర్థం ఏమిటి",
    ta: "இதன் பொருள்" 
  },
  requestHelp:  { 
    en: "Request Help Now",       
    kn: "ಈಗ ಸಹಾಯ ಕೇಳಿ",                  
    hi: "अभी मदद माँगें",
    te: "ఇప్పుడే సహాయం కోరండి",
    ta: "இப்போது உதவி கேட்கவும்" 
  },
  loginHelp:    { 
    en: "Login to Get Help",      
    kn: "ಸಹಾಯಕ್ಕಾಗಿ ಲಾಗಿನ್ ಮಾಡಿ",          
    hi: "मदद के लिए लॉगिन करें",
    te: "సహాయం కోసం లాగిన్ అవ్వండి",
    ta: "உதவி பெற உள்நுழையவும்" 
  },
  tryExamples:  { 
    en: "Try these examples:",   
    kn: "ಈ ಉದಾಹರಣೆಗಳನ್ನು ಪ್ರಯತ್ನಿಸಿ:",    
    hi: "ये उदाहरण आज़माएं:",
    te: "ఈ ఉదాహరణలను ప్రయత్నించండి:",
    ta: "இந்த உதாரணங்களை முயற்சிக்கவும்:" 
  },
  empty:        { 
    en: "Start typing to get AI diagnosis in real time",
    kn: "ರಿಯಲ್ ಟೈಮ್ ನಲ್ಲಿ AI ರೋಗನಿರ್ಣಯ ಪಡೆಯಲು ಟೈಪ್ ಮಾಡಿ",
    hi: "रियल टाइम में AI निदान पाने के लिए टाइप करें",
    te: "రియల్ టైమ్‌లో AI నిర్ధారణను పొందడానికి టైప్ చేయడం ప్రారంభించండి",
    ta: "உடனுக்குடன் AI கண்டறிதலைப் பெற தட்டச்சு செய்யத் தொடங்குங்கள்" 
  },
  severity:     {
    high:   { en: "🔴 Critical",  kn: "🔴 ತೀವ್ರ",       hi: "🔴 गंभीर",    te: "🔴 తీవ్రమైన",  ta: "🔴 தீவிரமானது" },
    medium: { en: "🟡 Moderate",  kn: "🟡 ಮಧ್ಯಮ",        hi: "🟡 मध्यम",    te: "🟡 మధ్యస్థ",  ta: "🟡 மிதமானது" },
    low:    { en: "🟢 Minor",     kn: "🟢 ಸಣ್ಣ",          hi: "🟢 मामूली",   te: "🟢 స్వల్ప",    ta: "🟢 சிறியது" },
  },
};

// ─────────────────────────────────────────────
// Quick example chips per language
// ─────────────────────────────────────────────
const EXAMPLES: Record<Language, string[]> = {
  en: ["Won't start, dim headlights", "Engine overheating", "Flat tyre", "Brake failure", "Oil leak", "Steering hard to turn"],
  kn: ["ಸ್ಟಾರ್ಟ್ ಆಗುತ್ತಿಲ್ಲ, ಬ್ಯಾಟರಿ ಸಮಸ್ಯೆ", "ಎಂಜಿನ್ ಓವರ್ ಹೀಟ್", "ಟಯರ್ ಪಂಚರ್", "ಬ್ರೇಕ್ ಫೇಲ್", "ಎಣ್ಣೆ ಸೋರಿಕೆ", "ಸ್ಟೇರಿಂಗ್ ಕಷ್ಟ"],
  hi: ["स्टार्ट नहीं हो रहा, बैटरी खराब", "इंजन गर्म हो रहा है", "टायर पंचर", "ब्रेक काम नहीं कर रहा", "तेल लीक", "स्टेयरिंग कड़ा है"],
  te: ["స్టార్ట్ కావడం లేదు, డిమ్ హెడ్‌లైట్స్", "ఇంజిన్ వేడెక్కడం", "ఫ్లాట్ టైర్", "బ్రేక్ ఫెయిల్యూర్", "ఆయిల్ లీక్", "స్టీరింగ్ తిప్పడం కష్టం"],
  ta: ["ஸ்டார்ட் ஆகவில்லை, மங்கலான ஹெட்லைட்", "இன்ஜின் சூடாதல்", "பிளாட் டயர்", "பிரேக் பழுது", "ஆயில் கசிவு", "ஸ்டீயரிங் திருப்ப கடினம்"],
};

// ─────────────────────────────────────────────
// Fault rule database — trilingual + Telugu + Tamil
// ─────────────────────────────────────────────
const FAULT_RULES: FaultRule[] = [
  {
    keywords: {
      en: ["won't start", "no start", "headlight dim", "battery", "no power", "dead battery"],
      kn: ["ಸ್ಟಾರ್ಟ್ ಆಗುತ್ತಿಲ್ಲ", "ಬ್ಯಾಟರಿ", "ಲೈಟ್ ಮಂದ", "ಪವರ್ ಇಲ್ಲ"],
      hi: ["स्टार्ट नहीं", "बैटरी", "लाइट मंद", "पावर नहीं", "चालू नहीं हो रहा"],
      te: ["స్టార్ట్ కావడం లేదు", "బ్యాటరీ", "లైట్ డిమ్", "పవర్ లేదు", "డెడ్ బ్యాటరీ"],
      ta: ["ஸ்டார்ட் ஆகவில்லை", "பேட்டரி", "ஹெட்லைட் மங்கலாக", "பவர் இல்லை", "டெட் பேட்டரி"],
    },
    fault:       { en: "Battery Issue",         kn: "ಬ್ಯಾಟರಿ समस्या",        hi: "बैटरी की खराबी",       te: "బ్యాటరీ సమస్య",        ta: "பேட்டரி பிரச்சனை" },
    mechanicType:{ en: "Auto Electrician",      kn: "ಆಟೋ ಎಲೆಕ್ಟ್ರೀಶಿಯನ್",    hi: "ऑटो इलेक्ट्रीशियन",     te: "ఆటో ఎలక్ట్రీషియన్",    ta: "ஆட்டோ எலக்ட்ரீஷியன்" },
    description: {
      en: "Your vehicle's battery is likely depleted or faulty. Needs replacement or charging.",
      kn: "ನಿಮ್ಮ ವಾహನದ ಬ್ಯಾಟರಿ ಖಾಲಿ ಅಥವಾ ದೋಷಪೂರಿತವಾಗಿರಬಹುದು. ಬದಲಾವಣೆ లేదా చార్జింగ్ అవసరం.",
      hi: "आपके वाहन की बैटरी खत्म या खराब हो सकती है। इसे बदलने या चार्ज करने की जरूरत है।",
      te: "మీ వాహనం యొక్క బ్యాటరీ క్షీణించి ఉండవచ్చు లేదా పాడై ఉండవచ్చు. దీనిని మార్చడం లేదా ఛార్జ్ చేయడం అవసరం.",
      ta: "உங்கள் வாகனத்தின் பேட்டரி தீர்ந்துவிட்டிருக்கலாம் அல்லது பழுதடைந்திருக்கலாம். அதை மாற்ற அல்லது சார்ஜ் செய்ய வேண்டும்.",
    },
    severity: "high", confidence: 92, icon: "🔋",
  },
  {
    keywords: {
      en: ["overheat", "overheating", "temperature high", "steam", "hot engine", "engine hot"],
      kn: ["ಓವರ್ ಹೀಟ್", "ಎಂಜಿನ್ ಬಿಸಿ", "ತಾಪಮಾನ ಹೆಚ್ಚು", "ಹೊಗೆ"],
      hi: ["ओवरहीट", "गर्म", "इंजन गर्म", "तापमान ज्यादा", "धुआं"],
      te: ["వేడెక్కడం", "ఇంజిన్ వేడి", "పొగ", "ఎక్కువ ఉష్ణోగ్రత"],
      ta: ["இன்ஜின் சூடாதல்", "வெப்பநிலை அதிகம்", "புகை", "சூடான இன்ஜின்"],
    },
    fault:       { en: "Cooling System Issue",  kn: "ಕೂಲಿಂಗ್ ಸಿಸ್ಟಮ್ ಸಮಸ್ಯೆ", hi: "कूलिंग सिस्टम की खराबी",  te: "కూలింగ్ సిస్టమ్ సమస్య", ta: "கூலிங் சிஸ்டம் பிரச்சனை" },
    mechanicType:{ en: "Engine Specialist",     kn: "ಎಂಜಿನ್ ತಜ್ಞ",           hi: "इंजन विशेषज्ञ",         te: "ఇంజిన్ నిపుణుడు",      ta: "இன்ஜின் நிபுணர்" },
    description: {
      en: "Cooling system malfunction. Check radiator, coolant level, or thermostat immediately.",
      kn: "ಕೂಲಿಂಗ್ ಸಿಸ್ಟಮ್ ಅಸಮರ್ಪಕ. ರೇಡಿಯೇಟರ್, ಕೂಲಂಟ್ ಮಟ್ಟ ಅಥವಾ ಥರ್ಮೋಸ್ಟ್ಯಾಟ್ ಪರಿಶೀಲಿಸಿ.",
      hi: "कूलिंग सिस्टम में खराबी। रेडिएटर, कूलेंट लेवल या थर्मोस्टेट तुरंत जांचें।",
      te: "కూలింగ్ సిస్టమ్ పనిచేయడం లేదు. వెంటనే రేడియేటర్, కూలెంట్ స్థాయి లేదా థర్మోస్టాట్‌ను తనిఖీ చేయండి.",
      ta: "கூலிங் சிஸ்டம் செயலிழப்பு. ரேடியேட்டர், கூலண்ட் அளவு அல்லது தெர்மோஸ்டாட்டை உடனடியாக சரிபார்க்கவும்.",
    },
    severity: "high", confidence: 88, icon: "🌡️",
  },
  {
    keywords: {
      en: ["tyre puncture", "flat tyre", "punctured", "flat tire", "tyre damage", "tire flat"],
      kn: ["ಟಯರ್ ಪಂಚರ್", "ಫ್ಲಾಟ್ ಟಯರ್", "ಟಯರ್ ಹಾಳಾಗಿದೆ"],
      hi: ["टायर पंचर", "फ्लैट टायर", "पंक्चर", "टायर खराब"],
      te: ["టైర్ పంచర్", "ఫ్లాట్ టైర్", "టైర్ పాడైంది"],
      ta: ["டயர் பஞ்சர்", "பிளாட் டயர்", "டயர் சேதம்"],
    },
    fault:       { en: "Flat Tyre",             kn: "ಟಯರ್ ಪಂಚರ್",            hi: "टायर पंचर",            te: "ఫ్లాట్ టైర్",          ta: "பிளாட் டயர்" },
    mechanicType:{ en: "Tyre Specialist",       kn: "ಟಯರ್ ತಜ್ಞ",             hi: "टायर मैकेनिक",          te: "టైర్ నిపుణుడు",        ta: "டயர் நிபுணர்" },
    description: {
      en: "Tyre puncture or damage detected. Needs repair or replacement immediately.",
      kn: "ಟಯರ್ ಪಂಚರ್ ಅಥವಾ ಹಾನಿ ಪತ್ತೆಯಾಗಿದೆ. ತಕ್ಷಣ ದುರಸ್ತಿ ಅಥವಾ ಬದಲಾವಣೆ ಅಗತ್ಯ.",
      hi: "टायर में पंक्चर या क्षति पाई गई। तुरंत मरम्मत या बदलाव जरूरी है।",
      te: "టైర్ పంచర్ లేదా హాని గుర్తించబడింది. వెంటనే మరమ్మత్తు లేదా మార్చడం అవసరం.",
      ta: "டயர் பஞ்சர் அல்லது சேதம் கண்டறியப்பட்டது. உடனடியாக பழுதுபார்க்க வேண்டும் அல்லது மாற்ற வேண்டும்.",
    },
    severity: "medium", confidence: 95, icon: "🛞",
  },
  {
    keywords: {
      en: ["brake fail", "brakes not working", "brake problem", "no brakes", "brake issue"],
      kn: ["ಬ್ರೇಕ್ ಕೆಲಸ ಮಾಡುತ್ತಿಲ್ಲ", "ಬ್ರೇಕ್ ಸಮಸ್ಯೆ", "ಬ್ರೇಕ್ ಫೇಲ್"],
      hi: ["ब्रेक काम नहीं", "ब्रेक फेल", "ब्रेक की समस्या", "ब्रेक नहीं लग रहा"],
      te: ["బ్రేక్ ఫెయిల్", "బ్రేకులు పనిచేయడం లేదు", "బ్రేక్ సమస్య", "బ్రేకులు లేవు"],
      ta: ["பிரேக் பழுது", "பிரேக் வேலை செய்யவில்லை", "பிரேக் பிரச்சனை", "பிரேக் இல்லை"],
    },
    fault:       { en: "Brake System Failure",  kn: "ಬ್ರೇಕ್ ವ್ಯವಸ್ಥೆ ವಿಫಲ",    hi: "ब्रेक सिस्टम फेल",      te: "బ్రేక్ సిస్టమ్ వైఫల్యం", ta: "பிரேக் சிஸ்டம் செயலிழப்பு" },
    mechanicType:{ en: "Brake Specialist",      kn: "ಬ್ರೇಕ್ ತಜ್ಞ",            hi: "ब्रेक विशेषज्ञ",         te: "బ్రేక్ నిపుణుడు",      ta: "பிரேக் நிபுணர்" },
    description: {
      en: "Critical brake system issue. Do not drive. Immediate professional attention required.",
      kn: "ತೀವ್ರ ಬ್ರೇಕ್ ವ್ಯವಸ್ಥೆ ಸಮಸ್ಯೆ. ವಾಹನ ಚಲಾಯಿಸಬೇಡಿ. ತಕ್ಷಣ ತಜ್ಞರ ಸಹಾಯ ಅಗತ್ಯ.",
      hi: "गंभीर ब्रेक समस्या। वाहन न चलाएं। तुरंत विशेषज्ञ की मदद जरूरी है।",
      te: "తీవ్రమైన బ్రేక్ సిస్టమ్ వైఫల్యం. వాహనాన్ని నడపవద్దు. వెంటనే నిపుణుల సహాయం అవసరం.",
      ta: "மிகவும் தீவிரமான பிரேக் பிரச்சனை. வாகனத்தை ஓட்ட வேண்டாம். உடனடியாக நிபுணரின் உதவி தேவை.",
    },
    severity: "high", confidence: 90, icon: "⛔",
  },
  {
    keywords: {
      en: ["engine knock", "knocking sound", "engine noise", "strange noise", "rattling"],
      kn: ["ಎಂಜಿನ್ ಶಬ್ದ", "ನಾಕಿಂಗ್", "ವಿಚಿತ್ರ ಶಬ್ದ"],
      hi: ["इंजन की आवाज", "खट-खट", "अजीब आवाज", "इंजन शोर"],
      te: ["ఇంజిన్ శబ్దం", "నాకింగ్ శబ్దం", "వింత శబ్దం"],
      ta: ["இன்ஜின் சத்தம்", "தட்டும் சத்தம்", "விசித்திரமான சத்தம்"],
    },
    fault:       { en: "Engine Knocking",       kn: "ಎಂಜಿನ್ ನಾಕಿಂಗ್",          hi: "इंजन में खटखट",         te: "ఇంజిన్ నాకింగ్",       ta: "இன்ஜின் தட்டுதல்" },
    mechanicType:{ en: "Engine Specialist",     kn: "ಎಂಜಿన్ ತಜ್ಞ",             hi: "इंजन विशेषज्ञ",         te: "ఇంజిన్ నిపుణుడు",      ta: "இன்ஜின் நிபுணர்" },
    description: {
      en: "Abnormal engine noise. Could be timing, fuel, or internal engine damage.",
      kn: "ಅಸಾಮಾನ್ಯ ಎಂಜಿನ್ ಶಬ್ದ. ಟೈಮಿಂಗ್, ಇಂಧನ ಅಥವಾ ಆಂತರಿಕ ಹಾನಿ ಕಾರಣವಾಗಿರಬಹುದು.",
      hi: "असामान्य इंजन की आवाज। टाइमिंग, ईंधन, या आंतरिक क्षति हो सकती है।",
      te: "అసాధారణ ఇంజిన్ శబ్దం. టైమింగ్, ఇంధనం లేదా అంతర్గత ఇంజిన్ దెబ్బతినడం దీనికి కారణం కావచ్చు.",
      ta: "அசாதாரண இன்ஜின் சத்தம். டைமிங், எரிபொருள் அல்லது உள் இன்ஜின் சேதம் காரணமாக இருக்கலாம்.",
    },
    severity: "medium", confidence: 78, icon: "🔊",
  },
  {
    keywords: {
      en: ["oil leak", "fluid leak", "leaking", "dripping", "oil drip"],
      kn: ["ఎಣ್ಣೆ ಸೋರಿಕೆ", "ದ್ರವ ಸೋರಿಕೆ", "ಸೋರುತ್ತಿದೆ"],
      hi: ["तेल लीक", "द्रव रिसाव", "तेल टपक रहा है"],
      te: ["ఆయిల్ లీక్", "ద్రవం కారడం", "లీకేజీ"],
      ta: ["ஆயில் கசிவு", "திரவ கசிவு", "ஆயில் சொட்டுவது"],
    },
    fault:       { en: "Fluid Leak",            kn: "ದ್ರವ ಸೋರಿಕೆ",             hi: "तरल पदार्थ का रिसाव",   te: "ద్రవ లీకేజ్",          ta: "திரவ கசிவு" },
    mechanicType:{ en: "General Mechanic",      kn: "ಸಾಮಾನ್ಯ ಮೆಕ್ಯಾನಿಕ್",     hi: "सामान्य मैकेनिक",       te: "సాధారణ మెకానిక్",      ta: "பொது மெக்கானிக்" },
    description: {
      en: "Engine or transmission fluid leak. Check for damaged seals or gaskets.",
      kn: "ಎಂಜಿನ್ ಅಥವಾ ಟ್ರಾನ್ಸ್‌ಮಿಷನ್ ದ್ರವ ಸೋರಿಕೆ. ಹಾನಿಗೊಳಗಾದ ಸೀಲ್ ಅಥವಾ ಗ್ಯಾಸ್ಕೆಟ್ ಪರಿశೀಲಿಸಿ.",
      hi: "इंजन या ट्रांसमिशन में तरल रिसाव। क्षतिग्रस्त सील या गैस्केट जांचें।",
      te: "ఇంజిన్ లేదా ట్రాన్స్మిషన్ ద్రవ లీకేజీ. దెబ్బతిన్న సీల్స్ లేదా రబ్బరు పట్టీలను తనిఖీ చేయండి.",
      ta: "இன்ஜின் அல்லது டிரான்ஸ்மிஷன் திரவ கசிவு. சேதமடைந்த சீல்ஸ் அல்லது கேஸ்கெட்டுகளை சரிபார்க்கவும்.",
    },
    severity: "medium", confidence: 82, icon: "💧",
  },
  {
    keywords: {
      en: ["steering hard", "steering stiff", "steering problem", "power steering"],
      kn: ["ಸ್ಟೇರಿಂಗ್ ಕಷ್ಟ", "ಸ್ಟೇರಿಂಗ್ ಸಮಸ್ಯೆ", "ತಿರುಗಲು కష్ట"],
      hi: ["స్టేరింగ్ కడా", "స్టేరింగ్ కీ సమస్య", "మోడ్నే మే దిక్కత్"],
      te: ["స్టీరింగ్ టైట్", "స్టీరింగ్ సమస్య", "పవర్ స్టీరింగ్"],
      ta: ["ஸ்டீயரிங் திருப்ப கடினம்", "ஸ்டீயரிங் பிரச்சனை", "பவர் ஸ்டீயரிங்"],
    },
    fault:       { en: "Power Steering Issue",  kn: "ಪವರ್ ಸ್ಟೇರಿಂಗ್ ಸಮಸ್ಯೆ",   hi: "पावर स्टेयरिंग की खराबी", te: "పవర్ స్టీరింగ్ సమస్య", ta: "பவர் ஸ்டீயரிங் பிரச்சனை" },
    mechanicType:{ en: "Steering Specialist",   kn: "స్టేರಿಂಗ್ ತಜ್ಞ",          hi: "स्टीयरिंग विशेषज्ञ",     te: "స్టీరింగ్ నిపుణుడు",      ta: "ஸ்டீயரிங் நிபுணர்" },
    description: {
      en: "Power steering malfunction. Check fluid level and pump condition.",
      kn: "ಪವರ್ ಸ್ಟೇರಿಂಗ್ ಅಸಮರ್ಪಕ. ದ್ರವ ಮಟ್ಟ ಮತ್ತು ಪಂಪ್ ಸ್ಥಿತಿ ಪರಿಶೀಲಿಸಿ.",
      hi: "पावर स्टेयरिंग सिस्टम में खराबी। फ्लूइड लेवल और पंप की स्थिति जांचें।",
      te: "పవర్ స్టీరింగ్ పనిచేయకపోవడం. ద్రవ స్థాయి మరియు పంపు పరిస్థితిని తనిఖీ చేయండి.",
      ta: "பவர் ஸ்டீயரிங் செயலிழப்பு. திரவ அளவு மற்றும் பம்பின் நிலையை சரிபார்க்கவும்.",
    },
    severity: "medium", confidence: 80, icon: "🔄",
  },
  {
    keywords: {
      en: ["fuel", "no fuel", "fuel problem", "fuel pump", "petrol", "diesel"],
      kn: ["ఇంధన", "పెట్రోల్", "డీసెల్", "ఇంధన సమస్య"],
      hi: ["ईंधन", "पेट्रोल", "डीजल", "ईंधन की समस्या", "फ्यूल पंप"],
      te: ["ఇంధనము", "పెట్రోల్", "డీజిల్", "ఫ్యూయల్ పంప్", "ఇంధన సమస్య"],
      ta: ["எரிபொருள்", "பெட்ரோல்", "டீசல்", "பியூயல் பம்ப்", "எரிபொருள் பிரச்சனை"],
    },
    fault:       { en: "Fuel System Issue",     kn: "ಇಂಧನ ವ್ಯವಸ್ಥೆ సమస్య",    hi: "ईंधन प्रणाली की खराबी",  te: "ఫ్యూయల్ సిస్టమ్ సమస్య", ta: "எரிபொருள் அமைப்பு பிரச்சனை" },
    mechanicType:{ en: "Fuel System Specialist",kn: "ఇంధన ತಜ್ಞ",               hi: "ईंधन प्रणाली विशेषज्ञ", te: "ఫ్యూయల్ సిస్టమ్ నిపుణుడు",ta: "எரிபொருள் அமைப்பு நிபுணர்" },
    description: {
      en: "Fuel pump or fuel system problem. Fuel filter or pump may need replacement.",
      kn: "ಇంధನ ಪಂಪ್ ಅಥವಾ ಇಂಧನ ವ್ಯವಸ್ಥೆ సమస్య. ఇంధన ఫిల్టర్ లేదా పంప్ బదలావణే అగత్య.",
      hi: "फ्यूल पंप या फ्यूल सिस्टम में समस्या। फ्यूल फिल्टर या पंप बदलना पड़ सकता है।",
      te: "ఫ్యూయల్ పంప్ లేదా ఫ్యూయల్ సిస్టమ్ సమస్య. ఫ్యూయల్ ఫిల్టర్ లేదా పంప్ మార్చవలసి ఉంటుంది.",
      ta: "எரிபொருள் பம்ப் அல்லது எரிபொருள் அமைப்பில் பிரச்சனை. எரிபொருள் வடிகட்டி அல்லது பம்பை மாற்ற வேண்டியிருக்கலாம்.",
    },
    severity: "high", confidence: 87, icon: "⛽",
  },
  {
    keywords: {
      en: ["alternator", "charging", "battery not charging", "not charging"],
      kn: ["ಆಲ್ಟರ್ನೇಟರ್", "ಚಾರ್ಜಿಂಗ್ ಇಲ್ಲ", "ಬ್ಯಾಟರಿ ಚಾರ್ಜ್ ಆಗುತ್ತಿಲ್ಲ"],
      hi: ["अल्टरनेटर", "चार्जिंग नहीं", "बैटरी चार्ज नहीं हो रही"],
      te: ["ఆల్టర్నేటర్", "ఛార్జింగ్ కావడం లేదు", "బ్యాటరీ ఛార్జ్ అవ్వడం లేదు"],
      ta: ["ஆல்டர்நேட்டர்", "சார்ஜிங் இல்லை", "பேட்டரி சார்ஜ் ஆகவில்லை"],
    },
    fault:       { en: "Alternator Failure",    kn: "ಆಲ್ಟರ್ನೇಟರ್ ವಿಫಲ",        hi: "अल्टरनेटर खराब",        te: "ఆల్టర్నేటర్ వైఫల్యం",   ta: "ஆல்டர்நேட்டர் செயலிழப்பு" },
    mechanicType:{ en: "Auto Electrician",      kn: "ಆಟೋ ಎಲೆಕ್ಟ్రీಶಿಯನ್",    hi: "ऑटो इलेक्ट्रीशियन",     te: "ఆటో ఎలక్ట్రీషియన్",    ta: "ஆட்டோ எலக்ட்ரீஷியன்" },
    description: {
      en: "Alternator is not charging the battery. Immediate repair or replacement needed.",
      kn: "ಆಲ್ಟರ್ನೇಟರ್ ಬ್ಯಾಟರಿ ಚಾರ್ಜ್ ಮಾಡುತ್ತಿಲ್ಲ. ತಕ್ಷಣ ದುರಸ್ತಿ ಅಥವಾ ಬದಲಾವಣೆ ಅಗತ್ಯ.",
      hi: "अल्टरनेटर बैटरी चार्ज नहीं कर रहा। तुरंत मरम्मत या बदलाव जरूरी है।",
      te: "ఆల్టర్నేటర్ బ్యాటరీని ఛార్జ్ చేయడం లేదు. వెంటనే మరమ్మత్తు లేదా మార్చడం అవసరం.",
      ta: "ஆல்டர்நேட்டர் பேட்டரியை சார்ஜ் செய்யவில்லை. உடனடியாக பழுதுபார்க்க அல்லது மாற்ற வேண்டும்.",
    },
    severity: "high", confidence: 89, icon: "⚡",
  },
  {
    keywords: {
      en: ["transmission", "gear slip", "shifting problem", "gear change"],
      kn: ["ಟ್ರಾನ್ಸ್‌ಮಿಷನ್", "ಗೇರ್ ಬದಲಾಯಿಸಲು ಸಮಸ್ಯೆ", "ಗೇರ್ ಸ್ಲಿಪ್"],
      hi: ["ट्रांसमिशन", "गियर की समस्या", "गियर नहीं बदल रहा", "गियर फिसल रहा"],
      te: ["ట్రాన్స్మిషన్", "ゲアー スリップ", "గేర్ మారడం లేదు", "గేర్ సమస్య"],
      ta: ["டிரான்ஸ்மிஷன்", "கியர் நழுவுதல்", "கியர் மாறுவதில் பிரச்சனை", "கியர் பிரச்சனை"],
    },
    fault:       { en: "Transmission Problem",  kn: "ಟ್ರಾನ್ಸ್‌ಮಿಷನ್ ಸಮಸ್ಯೆ",   hi: "ट्रांसमिशन की खराबी",   te: "ట్రాన్స్మిషన్ సమస్య",  ta: "டிரான்ஸ்மிஷன் பிரச்சனை" },
    mechanicType:{ en: "Transmission Specialist",kn: "ಟ್ರಾನ್ಸ್‌ಮಿಷನ್ ತಜ್ಞ",    hi: "ट्रांसमिशन विशेषज्ञ",   te: "ట్రాన్స్మిషన్ నిపుణుడు",ta: "டிரான்ஸ்மிஷன் நிபுணர்" },
    description: {
      en: "Transmission slipping or shifting issues. Fluid level or internal damage may be the cause.",
      kn: "ಟ್ರಾನ್ಸ್‌ಮಿಷನ್ ಸ್ಲಿಪಿಂಗ್ ಅಥವಾ ಶಿಫ್ಟಿಂಗ್ ಸಮಸ್ಯೆ. ದ್ರವ ಮಟ್ಟ ಅಥವಾ ಆಂತರಿಕ ಹಾನಿ ಕಾರಣ.",
      hi: "ट्रांसमिशन फिसलन या गियर बदलने की समस्या। फ्लूइड लेवल या आंतरिक क्षति कारण हो सकती है।",
      te: "ట్రాన్స్మిషన్ జారడం లేదా గేర్ మార్చడంలో సమస్యలు. ద్రవ స్థాయి లేదా అంతర్గత హాని దీనికి కారణం కావచ్చు.",
      ta: "டிரான்ஸ்மிஷன் நழுவுதல் அல்லது கியர் மாற்றுவதில் சிக்கல். திரவ அளவு அல்லது உள் சேதம் காரணமாக இருக்கலாம்.",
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
    const allKeywords = Object.values(rule.keywords).flat();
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
    rec.lang = lang === "kn" ? "kn-IN" : lang === "hi" ? "hi-IN" : lang === "te" ? "te-IN" : lang === "ta" ? "ta-IN" : "en-IN";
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
          <div className="flex items-center justify-center gap-2 flex-wrap">
            <Globe className="h-4 w-4 text-muted-foreground" />
            {(["en", "kn", "hi", "te", "ta"] as Language[]).map((l) => (
              <button
                key={l}
                onClick={() => { setLang(l); setResult(null); setSymptom(""); }}
                className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all ${
                  lang === l
                    ? "bg-primary text-white shadow-sm"
                    : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                }`}
              >
                {l === "en" ? "English" : l === "kn" ? "ಕನ್ನಡ" : l === "hi" ? "हिंदी" : l === "te" ? "తెలుగు" : "தமிழ்"}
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
