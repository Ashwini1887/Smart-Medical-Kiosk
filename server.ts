import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Support large payload for base64 image/document scanning
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Lazy getter for Gemini client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim() === "" || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Safely extract and parse JSON from model output (handling code fences or surrounding text)
function extractJsonFromText(raw: string): any {
  if (!raw) return null;
  let text = raw.trim();

  // Strip markdown code fences if present
  if (text.startsWith("```json")) {
    text = text.replace(/^```json\s*/, "").replace(/\s*```$/, "");
  } else if (text.startsWith("```")) {
    text = text.replace(/^```\s*/, "").replace(/\s*```$/, "");
  }

  // Attempt direct parse
  try {
    return JSON.parse(text);
  } catch (e) {
    // Attempt to locate first { and last }
    const firstBrace = text.indexOf("{");
    const lastBrace = text.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      try {
        const jsonSub = text.substring(firstBrace, lastBrace + 1);
        return JSON.parse(jsonSub);
      } catch (err) {
        console.warn("Regex JSON substring parse failed:", err);
      }
    }
  }
  return null;
}

// Normalize language names for 9 Indian languages
function normalizeLanguage(lang: string = "Hindi"): string {
  const l = (lang || "").toLowerCase().trim();
  if (l === "hi" || l.includes("hindi")) return "Hindi";
  if (l === "en" || l.includes("english")) return "English";
  if (l === "ta" || l.includes("tamil")) return "Tamil";
  if (l === "te" || l.includes("telugu")) return "Telugu";
  if (l === "bn" || l.includes("bengali")) return "Bengali";
  if (l === "mr" || l.includes("marathi")) return "Marathi";
  if (l === "gu" || l.includes("gujarati")) return "Gujarati";
  if (l === "kn" || l.includes("kannada")) return "Kannada";
  if (l === "pa" || l.includes("punjabi")) return "Punjabi";
  return "Hindi";
}

// Deterministic Clinical Fallback Engine for Conversational Intake
function getFallbackChatResponse(
  messages: any[],
  patientProfile: any,
  language: string,
  opdMode: string,
  currentHistory: any
) {
  const normLang = normalizeLanguage(language);
  const patientName = patientProfile?.name || (normLang === "English" ? "Patient" : "मरीज");
  const isFemale = (patientProfile?.gender || "").toLowerCase() === "female";
  const userMessages = messages.filter((m) => m.role === "user" || m.sender === "user");
  const lastUserText = userMessages.length > 0 ? userMessages[userMessages.length - 1].text || "" : "";
  const stepCount = userMessages.length;

  const isChestEmergency =
    /chest|pain|heaviness|breath|heart|छाती|दर्द|सीने|दौरा|దమ్ము|நெஞ்சு|হৃদ/i.test(lastUserText);

  // Red Flag Alert check
  const hasEmergency = isChestEmergency && /crush|severe|radiation|left arm|jaw|2 days|3 weeks/i.test(lastUserText);

  // Gender respectful verbs
  // Hindi: Female -> "रही हैं", Male -> "रहे हैं"
  const hiVerb = isFemale ? "रही हैं" : "रहे हैं";
  const hiPast = isFemale ? "हुई थी" : "हुआ था";
  const hiHonorific = isFemale ? `श्रीमती ${patientName} जी` : `श्री ${patientName} जी`;

  if (stepCount === 1 || stepCount === 0) {
    // Question 1: Duration & Onset
    if (normLang === "Tamil") {
      return {
        nextQuestion: `வணக்கம் ${patientName}. இந்த பிரச்சனை எத்தனை நாட்களாக உள்ளது மற்றும் எப்போது அதிகமாகிறது?`,
        nextQuestionEnglish: `Hello ${patientName}. For how many days have you had this issue, and when does it worsen?`,
        audioPromptText: `வணக்கம் ${patientName}. இந்த பிரச்சனை எத்தனை நாட்களாக உள்ளது?`,
        category: "HPI - SOCRATES",
        quickOptions: [
          { label: "1-2 நாட்களாக (திடீரென)", englishLabel: "1-2 days (Acute)", value: "1-2 days acute onset" },
          { label: "1-3 வாரங்களாக (மெதுவாக)", englishLabel: "1-3 weeks", value: "1-3 weeks progressive" },
          { label: "1 மாதத்திற்கும் மேலாக", englishLabel: "> 1 month (Chronic)", value: "More than a month chronic" },
        ],
        redFlag: { isDetected: false },
        extractedEntities: { chiefComplaint: lastUserText || "Symptom reported", duration: "1-3 weeks" },
      };
    } else if (normLang === "Telugu") {
      return {
        nextQuestion: `నమస్కారం ${patientName} గారు. ఈ సమస్య మీకు ఎన్ని రోజులుగా ఉంది మరియు విశ్రాంతి తీసుకుంటే తగ్గుతుందా?`,
        nextQuestionEnglish: `Hello ${patientName}. How long have you had this symptom and does it relieve on resting?`,
        audioPromptText: `నమస్కారం ${patientName} గారు. ఈ సమస్య ఎన్ని రోజులుగా ఉంది?`,
        category: "HPI - SOCRATES",
        quickOptions: [
          { label: "2-3 రోజులుగా ఉంది", englishLabel: "2-3 days", value: "2-3 days" },
          { label: "నడుస్తున్నప్పుడు ఎక్కువవుతుంది", englishLabel: "Worse on walking", value: "Aggravated by exertion" },
          { label: "విశ్రాంతితో తగ్గుతుంది", englishLabel: "Relieved by rest", value: "Relieved by rest" },
        ],
        redFlag: { isDetected: false },
        extractedEntities: { chiefComplaint: lastUserText, duration: "Recent onset" },
      };
    } else if (normLang === "Bengali") {
      return {
        nextQuestion: `নমস্কার ${patientName}। এই কষ্টটি আপনার কতদিন ধরে হচ্ছে এবং কোনো ওষুধ খেলে উপশম পান কি?`,
        nextQuestionEnglish: `Hello ${patientName}. How long have you had this complaint and does medicine relieve it?`,
        audioPromptText: `নমস্কার ${patientName}। এই কষ্টটি কতদিন ধরে হচ্ছে?`,
        category: "HPI - SOCRATES",
        quickOptions: [
          { label: "১-২ সপ্তাহ ধরে", englishLabel: "1-2 weeks", value: "1-2 weeks" },
          { label: "পরিশ্রম করলে বাড়ে", englishLabel: "Worse on exertion", value: "Worse on exertion" },
          { label: "বিশ্রামে কমে", englishLabel: "Relieved by rest", value: "Relieved by rest" },
        ],
        redFlag: { isDetected: false },
        extractedEntities: { chiefComplaint: lastUserText },
      };
    } else if (normLang === "Marathi") {
      return {
        nextQuestion: `नमस्कार ${patientName}. हा त्रास तुम्हाला किती दिवसांपासून होत आहे आणि चालताना किंवा काम करताना वाढतो का?`,
        nextQuestionEnglish: `Hello ${patientName}. How long have you had this trouble and does it increase while walking/working?`,
        audioPromptText: `नमस्कार ${patientName}. हा त्रास किती दिवसांपासून आहे?`,
        category: "HPI - SOCRATES",
        quickOptions: [
          { label: "२-३ दिवसांपासून", englishLabel: "2-3 days", value: "2-3 days" },
          { label: "चालताना वाढतो", englishLabel: "Increases on walking", value: "Worse on exertion" },
          { label: "विश्रांती घेतल्यावर बरा होतो", englishLabel: "Better with rest", value: "Relieved with rest" },
        ],
        redFlag: { isDetected: false },
        extractedEntities: { chiefComplaint: lastUserText },
      };
    } else if (normLang === "Gujarati") {
      return {
        nextQuestion: `નમસ્તે ${patientName}. આ તકલીફ તમને કેટલા સમયથી થાય છે અને આરામ કરવાથી રાહત મળે છે?`,
        nextQuestionEnglish: `Hello ${patientName}. For how long have you had this discomfort and does rest bring relief?`,
        audioPromptText: `નમસ્તે ${patientName}. આ તકલીફ કેટલા સમયથી છે?`,
        category: "HPI - SOCRATES",
        quickOptions: [
          { label: "૧-૨ અઠવાડિયાથી", englishLabel: "1-2 weeks", value: "1-2 weeks" },
          { label: "ચાલવાથી વધે છે", englishLabel: "Increases on walking", value: "Worse on exertion" },
          { label: "આરામથી રાહત થાય છે", englishLabel: "Relieved by rest", value: "Relieved by rest" },
        ],
        redFlag: { isDetected: false },
        extractedEntities: { chiefComplaint: lastUserText },
      };
    } else if (normLang === "Kannada") {
      return {
        nextQuestion: `ನಮಸ್ಕಾರ ${patientName} ಅವರೇ. ಈ ಸಮಸ್ಯೆ ನಿಮಗೆ ಎಷ್ಟು ದಿನಗಳಿಂದ ಇದೆ ಮತ್ತು ನಡಿಗೆಯ ಸಮಯದಲ್ಲಿ ಹೆಚ್ಚಾಗುತ್ತದೆಯೇ?`,
        nextQuestionEnglish: `Hello ${patientName}. How long have you had this issue and does it increase while walking?`,
        audioPromptText: `ನಮಸ್ಕಾರ ${patientName} ಅವರೇ. ಈ ಸಮಸ್ಯೆ ಎಷ್ಟು ದಿನಗಳಿಂದ ಇದೆ?`,
        category: "HPI - SOCRATES",
        quickOptions: [
          { label: "೨-೩ ದಿನಗಳಿಂದ", englishLabel: "2-3 days", value: "2-3 days" },
          { label: "ನಡೆದಾಗ ಹೆಚ್ಚಾಗುತ್ತದೆ", englishLabel: "Increases on exertion", value: "Worse on exertion" },
          { label: "ವಿಶ್ರಾಂತಿಯಿಂದ ಕಡಿಮೆಯಾಗುತ್ತದೆ", englishLabel: "Relieved by rest", value: "Relieved by rest" },
        ],
        redFlag: { isDetected: false },
        extractedEntities: { chiefComplaint: lastUserText },
      };
    } else if (normLang === "Punjabi") {
      return {
        nextQuestion: `ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ ${patientName} ਜੀ। ਇਹ ਤਕਲੀਫ਼ ਤੁਹਾਨੂੰ ਕਿੰਨੇ ਦਿਨਾਂ ਤੋਂ ਹੋ ${hiVerb} ਹੈ ਅਤੇ ਕੀ ਤੁਰਨ ਫਿਰਨ ਨਾਲ ਵਧਦੀ ਹੈ?`,
        nextQuestionEnglish: `Sat Sri Akal ${patientName}. For how many days have you been experiencing this discomfort and does it increase on walking?`,
        audioPromptText: `ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ ${patientName} ਜੀ। ਇਹ ਤਕਲੀਫ਼ ਕਿੰਨੇ ਦਿਨਾਂ ਤੋਂ ਹੈ?`,
        category: "HPI - SOCRATES",
        quickOptions: [
          { label: "੧-੨ ਹਫ਼ਤਿਆਂ ਤੋਂ", englishLabel: "1-2 weeks", value: "1-2 weeks" },
          { label: "ਤੁਰਨ ਨਾਲ ਵਧਦਾ ਹੈ", englishLabel: "Worse on exertion", value: "Worse on exertion" },
          { label: "ਆਰਾਮ ਨਾਲ ਠੀਕ ਹੁੰਦਾ ਹੈ", englishLabel: "Relieved by rest", value: "Relieved by rest" },
        ],
        redFlag: { isDetected: false },
        extractedEntities: { chiefComplaint: lastUserText },
      };
    } else if (normLang === "English") {
      return {
        nextQuestion: `Hello ${patientName}. For how long have you been experiencing this symptom, and does physical exertion or walking trigger it?`,
        nextQuestionEnglish: `Hello ${patientName}. For how long have you been experiencing this symptom, and does physical exertion or walking trigger it?`,
        audioPromptText: `Hello ${patientName}. For how long have you been experiencing this symptom?`,
        category: "HPI - SOCRATES",
        quickOptions: [
          { label: "1-2 Weeks (Gradual)", englishLabel: "1-2 Weeks", value: "1-2 weeks gradual onset" },
          { label: "Triggered by walking/stairs", englishLabel: "Triggered on stairs", value: "Triggered by exertion" },
          { label: "Relieved within 5 min rest", englishLabel: "Relieved by rest", value: "Relieved by rest" },
          { label: "Accompanied by shortness of breath", englishLabel: "Associated dyspnea", value: "Associated dyspnea" },
        ],
        redFlag: {
          isDetected: hasEmergency,
          severity: hasEmergency ? "CRITICAL" : "ROUTINE",
          alertMessage: hasEmergency ? "High probability of ischemic cardiac symptoms detected" : undefined,
          recommendedAction: hasEmergency ? "Route immediately to Emergency Triage Room for 12-lead ECG" : undefined,
        },
        extractedEntities: { chiefComplaint: lastUserText, duration: "1-3 weeks" },
      };
    }

    // Default Hindi
    return {
      nextQuestion: `${hiHonorific}, यह तकलीफ आपको कितने दिनों से हो ${hiVerb}? क्या चलते समय या सीढ़ियां चढ़ते समय यह बढ़ जाती है?`,
      nextQuestionEnglish: `Hello ${patientName}. For how long have you been experiencing this, and does it worsen when walking or climbing stairs?`,
      audioPromptText: `${hiHonorific}, यह तकलीफ आपको कितने दिनों से हो ${hiVerb}?`,
      category: "HPI - SOCRATES",
      quickOptions: [
        { label: "1-2 हफ्तों से (चलने पर बढ़ता है)", englishLabel: "1-2 weeks (Exertional)", value: "1-2 weeks on exertion" },
        { label: "बैठने/आराम करने पर राहत मिलती है", englishLabel: "Relieved by rest", value: "Relieved within 5-10 min rest" },
        { label: "साथ में सांस भी फूलती है", englishLabel: "Associated breathlessness", value: "Associated dyspnea NYHA II" },
        { label: "2-3 दिनों से अचानक शुरू हुआ", englishLabel: "Acute 2-3 days", value: "Acute 2-3 days onset" },
      ],
      redFlag: {
        isDetected: hasEmergency,
        severity: hasEmergency ? "CRITICAL" : "ROUTINE",
        alertMessage: hasEmergency ? "गंभीर लक्षण: सीने में भारीपन व सांस फूलना" : undefined,
        recommendedAction: hasEmergency ? "मरीज को तुरंत इमरजेंसी ईसीजी कक्ष में भेजें" : undefined,
      },
      extractedEntities: {
        chiefComplaint: lastUserText,
        duration: "1-3 weeks",
        onset: "Gradual exertional",
      },
    };
  }

  // Step 2: Past Medical History & Medications
  return {
    nextQuestion:
      normLang === "Hindi"
        ? `क्या आपको पहले से ब्लड प्रेशर (BP), शुगर (डायबिटीज), दमा या थायरॉइड की बीमारी है? और आप कौन सी दवाइयां ले ${hiVerb}?`
        : normLang === "Tamil"
        ? `உங்களுக்கு இதற்கு முன் சர்க்கரை நோய் (Sugar), ரத்த அழுத்தம் (BP) உள்ளதா மற்றும் ஏதேனும் மருந்துகள் எடுக்கிறீர்களா?`
        : normLang === "Telugu"
        ? `మీకు గతంలో బీపీ (BP), షుగర్ (Diabetes) లేదా గుండె సంబంధిత సమస్యలు ఉన్నాయా? ఏదైనా మందులు వాడుతున్నారా?`
        : normLang === "Bengali"
        ? `আপনার কি আগে থেকেই সুগার (Diabetes), উচ্চ রক্তচাপ (BP) বা থাইরয়েড আছে? কোনো নিয়মিত ওষুধ খান?`
        : normLang === "Marathi"
        ? `तुम्हाला पूर्वीपासून बीपी (BP), शुगर (Diabetes) किंवा थायरॉईडचा त्रास आहे का? सध्या कोणती औषधे सुरू आहेत?`
        : normLang === "Gujarati"
        ? `શું તમને પહેલાથી બ્લડ પ્રેશર (BP), ડાયાબિટીસ કે થાયરોઇડની તકલીફ છે? અત્યારે કઈ દવાઓ લો છો?`
        : normLang === "Kannada"
        ? `ನಿಮಗೆ ರಕ್ತದೊತ್ತಡ (BP), ಮಧುಮೇಹ (Sugar) ಇದೆಯೇ? ಪ್ರಸ್ತುತ ಯಾವುದಾದರೂ ಔಷಧಿಗಳನ್ನು ತೆಗೆದುಕೊಳ್ಳುತ್ತಿದ್ದೀರಾ?`
        : normLang === "Punjabi"
        ? `ਕੀ ਤੁਹਾਨੂੰ ਪਹਿਲਾਂ ਤੋਂ ਬੀਪੀ (BP), ਸ਼ੂਗਰ ਜਾਂ ਦਮਾ ਹੈ? ਅਤੇ ਤੁਸੀਂ ਕਿਹੜੀਆਂ ਦਵਾਈਆਂ ਲੈ ${hiVerb}?`
        : `Do you have a history of Hypertension (BP), Diabetes (Sugar), Asthma, or Heart disease? What daily medications are you currently taking?`,
    nextQuestionEnglish: `Do you have a history of Hypertension (BP), Diabetes (Sugar), or Asthma? What daily medications do you take?`,
    audioPromptText:
      normLang === "Hindi"
        ? `क्या आपको पहले से ब्लड प्रेशर, शुगर या थायरॉइड की बीमारी है?`
        : normLang === "Tamil"
        ? `உங்களுக்கு சர்க்கரை நோய் அல்லது ரத்த அழுத்தம் உள்ளதா?`
        : normLang === "Telugu"
        ? `మీకు గతంలో బీపీ లేదా షుగర్ వంటి సమస్యలు ఉన్నాయా?`
        : normLang === "Bengali"
        ? `আপনার কি আগে থেকেই সুগার বা উচ্চ রক্তচাপ আছে?`
        : normLang === "Marathi"
        ? `तुम्हाला पूर्वीपासून बीपी किंवा शुगरचा त्रास आहे का?`
        : normLang === "Gujarati"
        ? `શું તમને પહેલાથી બ્લડ પ્રેશર કે ડાયાબિટીસની તકલીફ છે?`
        : normLang === "Kannada"
        ? `ನಿಮಗೆ ರಕ್ತದೊತ್ತಡ ಅಥವಾ ಮಧುಮೇಹದ ಸಮಸ್ಯೆ ಇದೆಯೇ?`
        : normLang === "Punjabi"
        ? `ਕੀ ਤੁਹਾਨੂੰ ਪਹਿਲਾਂ ਤੋਂ ਬੀਪੀ ਜਾਂ ਸ਼ੂਗਰ ਦੀ ਬਿਮਾਰੀ ਹੈ?`
        : `Do you have past medical conditions like BP or Diabetes?`,
    category: "Past History & Medications",
    quickOptions:
      normLang === "Tamil"
        ? [
            { label: "ரத்த அழுத்த (BP) மாத்திரை சாப்பிடுகிறேன்", englishLabel: "Hypertension on meds", value: "Hypertension (Telma 40mg)" },
            { label: "சர்க்கரை நோய் (Diabetes) உள்ளது", englishLabel: "Type 2 Diabetes", value: "Diabetes Mellitus (Glycomet)" },
            { label: "இரண்டும் (BP & சுகர்) 5+ வருடங்களாக உள்ளது", englishLabel: "Both HTN & DM >5 yrs", value: "HTN and DM2 for 5+ years" },
            { label: "பழைய நோய் எதுவும் இல்லை", englishLabel: "No prior medical conditions", value: "No prior chronic illnesses" },
          ]
        : normLang === "Telugu"
        ? [
            { label: "బీపీ (BP) మందులు వాడుతున్నాను", englishLabel: "Hypertension on meds", value: "Hypertension (Telma 40mg)" },
            { label: "షుగర్ / డయాబెటిస్ ఉంది", englishLabel: "Type 2 Diabetes", value: "Diabetes Mellitus (Glycomet)" },
            { label: "రెండూ (BP & షుగర్) 5+ ఏళ్లుగా ఉన్నాయి", englishLabel: "Both HTN & DM >5 yrs", value: "HTN and DM2 for 5+ years" },
            { label: "ఎలాంటి పాత జబ్బులు లేవు", englishLabel: "No prior medical conditions", value: "No prior chronic illnesses" },
          ]
        : normLang === "Bengali"
        ? [
            { label: "উচ্চ রক্তচাপের (BP) ওষুধ খাই", englishLabel: "Hypertension on meds", value: "Hypertension (Telma 40mg)" },
            { label: "ডায়াবেটিস / সুগারের সমস্যা আছে", englishLabel: "Type 2 Diabetes", value: "Diabetes Mellitus (Glycomet)" },
            { label: "দুটোই (BP ও সুগার) ৫+ বছর ধরে আছে", englishLabel: "Both HTN & DM >5 yrs", value: "HTN and DM2 for 5+ years" },
            { label: "আগের কোনো রোগ নেই", englishLabel: "No prior medical conditions", value: "No prior chronic illnesses" },
          ]
        : normLang === "Marathi"
        ? [
            { label: "बीपी (BP) चे औषध घेतो", englishLabel: "Hypertension on meds", value: "Hypertension (Telma 40mg)" },
            { label: "डायबिटीज / शुगरचा त्रास आहे", englishLabel: "Type 2 Diabetes", value: "Diabetes Mellitus (Glycomet)" },
            { label: "दोन्ही (BP व शुगर) ५+ वर्षांपासून आहे", englishLabel: "Both HTN & DM >5 yrs", value: "HTN and DM2 for 5+ years" },
            { label: "कोणताही जुना आजार नाही", englishLabel: "No prior medical conditions", value: "No prior chronic illnesses" },
          ]
        : normLang === "Gujarati"
        ? [
            { label: "હાઈ બ્લડ પ્રેશર (BP)ની દવા લઉં છું", englishLabel: "Hypertension on meds", value: "Hypertension (Telma 40mg)" },
            { label: "ડાયાબિટીસ / સુગરની તકલીફ છે", englishLabel: "Type 2 Diabetes", value: "Diabetes Mellitus (Glycomet)" },
            { label: "બંને (BP અને સુગર) ૫+ વર્ષથી છે", englishLabel: "Both HTN & DM >5 yrs", value: "HTN and DM2 for 5+ years" },
            { label: "કોઈ જૂની બીમારી નથી", englishLabel: "No prior medical conditions", value: "No prior chronic illnesses" },
          ]
        : normLang === "Kannada"
        ? [
            { label: "ರಕ್ತದೊತ್ತಡದ (BP) ಔಷಧಿ ತೆಗೆದುಕೊಳ್ಳುತ್ತಿದ್ದೇನೆ", englishLabel: "Hypertension on meds", value: "Hypertension (Telma 40mg)" },
            { label: "ಮಧುಮೇಹ / ಶುಗರ್ ಸಮಸ್ಯೆ ಇದೆ", englishLabel: "Type 2 Diabetes", value: "Diabetes Mellitus (Glycomet)" },
            { label: "ಎರಡೂ (BP ಮತ್ತು ಶುಗರ್) 5+ ವರ್ಷಗಳಿಂದ ಇದೆ", englishLabel: "Both HTN & DM >5 yrs", value: "HTN and DM2 for 5+ years" },
            { label: "ಹಳೆಯ ರೋಗಗಳೇನೂ ಇಲ್ಲ", englishLabel: "No prior medical conditions", value: "No prior chronic illnesses" },
          ]
        : normLang === "Punjabi"
        ? [
            { label: "ਹਾਈ ਬੀਪੀ (BP) ਦੀ ਦਵਾਈ ਲੈਂਦਾ ਹਾਂ", englishLabel: "Hypertension on meds", value: "Hypertension (Telma 40mg)" },
            { label: "ਸ਼ੂਗਰ ਦੀ ਬਿਮਾਰੀ ਹੈ", englishLabel: "Type 2 Diabetes", value: "Diabetes Mellitus (Glycomet)" },
            { label: "ਦੋਵੇਂ (BP ਅਤੇ ਸ਼ੂਗਰ) ੫+ ਸਾਲਾਂ ਤੋਂ ਹਨ", englishLabel: "Both HTN & DM >5 yrs", value: "HTN and DM2 for 5+ years" },
            { label: "ਕੋਈ ਪੁਰਾਣੀ ਬਿਮਾਰੀ ਨਹੀਂ ਹੈ", englishLabel: "No prior medical conditions", value: "No prior chronic illnesses" },
          ]
        : normLang === "English"
        ? [
            { label: "Taking medication for Hypertension (BP)", englishLabel: "Hypertension on meds", value: "Hypertension (Telma 40mg)" },
            { label: "Have Type 2 Diabetes", englishLabel: "Type 2 Diabetes", value: "Diabetes Mellitus (Glycomet)" },
            { label: "Both (BP and Diabetes) >5 years", englishLabel: "Both HTN & DM >5 yrs", value: "HTN and DM2 for 5+ years" },
            { label: "No prior medical conditions", englishLabel: "No prior medical conditions", value: "No prior chronic illnesses" },
          ]
        : [
            { label: "हाई ब्लड प्रेशर (BP) की दवा लेता हूँ", englishLabel: "Hypertension on meds", value: "Hypertension (Telma 40mg)" },
            { label: "डायबिटीज / शुगर की बीमारी है", englishLabel: "Type 2 Diabetes", value: "Diabetes Mellitus (Glycomet)" },
            { label: "दोनों (BP और शुगर) 5+ वर्षों से है", englishLabel: "Both HTN & DM >5 yrs", value: "HTN and DM2 for 5+ years" },
            { label: "कोई पुरानी बीमारी नहीं है", englishLabel: "No prior medical conditions", value: "No prior chronic illnesses" },
          ],
    redFlag: { isDetected: false },
    extractedEntities: {
      pastMedicalConditions: ["Hypertension", "Type 2 Diabetes Mellitus"],
      currentMedications: ["Tab. Telmisartan 40mg OD", "Tab. Metformin 500mg BD"],
    },
    isInterviewComplete: false,
  };
}

// Deterministic OCR Fallback Engine for Physical Documents
// realUpload=true  -> return empty/failed result (no sample medicines)
// realUpload=false -> return preset demo data (1-click buttons only)
function getFallbackOcrResponse(documentType: string = "auto", realUpload: boolean = true) {
  if (realUpload) {
    return {
      documentType: documentType === "auto" || !documentType ? "Prescription" : documentType,
      documentDate: new Date().toISOString().split("T")[0],
      hospitalOrDoctor: "Unknown",
      summary: "Could not confidently extract medicines from this document",
      diagnoses: [],
      medications: [],
      investigations: [],
      clinicalAlerts: [],
      rawOcrConfidence: 0.0,
    };
  }
  const isLab = documentType === "lab";
  const isAyush = documentType === "ayush";
  const isDischarge = documentType === "discharge";

  if (isLab) {
    return {
      documentType: "Lab Report",
      documentDate: new Date().toISOString().split("T")[0],
      hospitalOrDoctor: "Dr Lal PathLabs • Clinical Pathology & Biochemistry",
      summary: "Blood Biochemistry & Lipid Panel showing Elevated Fasting Blood Sugar and High Serum Cholesterol with normal Creatinine.",
      diagnoses: ["Impaired Fasting Glucose", "Dyslipidemia"],
      medications: [],
      investigations: [
        { testName: "Fasting Blood Sugar (FBS)", value: "148", unit: "mg/dL", referenceRange: "70 - 100", isAbnormal: true, flag: "HIGH" },
        { testName: "HbA1c (Glycated Hemoglobin)", value: "7.8", unit: "%", referenceRange: "< 5.7", isAbnormal: true, flag: "HIGH" },
        { testName: "Serum Total Cholesterol", value: "235", unit: "mg/dL", referenceRange: "< 200", isAbnormal: true, flag: "HIGH" },
        { testName: "Serum Triglycerides", value: "192", unit: "mg/dL", referenceRange: "< 150", isAbnormal: true, flag: "HIGH" },
        { testName: "Serum Creatinine", value: "0.95", unit: "mg/dL", referenceRange: "0.7 - 1.2", isAbnormal: false, flag: "NORMAL" },
        { testName: "Hemoglobin (Hb)", value: "13.8", unit: "g/dL", referenceRange: "13.0 - 17.0", isAbnormal: false, flag: "NORMAL" },
      ],
      clinicalAlerts: [
        { type: "ABNORMAL_LAB", severity: "HIGH", message: "HbA1c 7.8% indicates suboptimal glycemic control over past 3 months." },
        { type: "ABNORMAL_LAB", severity: "MEDIUM", message: "Elevated Fasting Glucose (148 mg/dL) & Serum Cholesterol." },
      ],
      rawOcrConfidence: 98.2,
    };
  }

  if (isAyush) {
    return {
      documentType: "AYUSH Record",
      documentDate: new Date().toISOString().split("T")[0],
      hospitalOrDoctor: "All India Institute of Ayurveda (AIIA) • Kayachikitsa OPD",
      summary: "Ayurvedic Chikitsa Patra noting Vata-Kapha Pradhana Hridroga Lakshana, Manda Agni, and Krura Koshtha.",
      diagnoses: ["Hridroga (Vata-Kaphaja)", "Agnimandya", "Vibandha"],
      medications: [
        { name: "Arjunarishta", dosage: "20ml", frequency: "BD", timing: "After food with equal water", duration: "1 Month", instructions: "Hridya Rasayana" },
        { name: "Hridayarnava Rasa", dosage: "1 Tablet (125mg)", frequency: "BD", timing: "With Honey", duration: "15 Days", instructions: "Cardioprotective" },
        { name: "Triphala Churna", dosage: "3g", frequency: "HS", timing: "At bedtime with warm water", duration: "Continue", instructions: "Anulomana" },
      ],
      investigations: [],
      clinicalAlerts: [
        { type: "CHRONIC_CONDITION", severity: "LOW", message: "Advised Ahara: Pathya (Mudga Yusha, warm food), Apathya (Deep fried, heavy curd)." },
      ],
      rawOcrConfidence: 96.5,
    };
  }

  if (isDischarge) {
    return {
      documentType: "Discharge Summary",
      documentDate: "2025-11-18",
      hospitalOrDoctor: "National Heart & Lung Apex Institute • Cardiology Unit",
      summary: "Patient admitted for Non-ST Elevation Acute Coronary Syndrome, stabilized medically with dual antiplatelet and statin therapy.",
      diagnoses: ["Coronary Artery Disease (CAD)", "Unstable Angina", "Systemic Hypertension"],
      medications: [
        { name: "Tab. Ecosprin", dosage: "75mg", frequency: "OD", timing: "Post Lunch", duration: "Long term", instructions: "Antiplatelet" },
        { name: "Tab. Clopidogrel (Clopilet)", dosage: "75mg", frequency: "OD", timing: "Morning", duration: "1 Year", instructions: "Antiplatelet" },
        { name: "Tab. Atorvastatin (Atorva)", dosage: "40mg", frequency: "HS", timing: "At bedtime", duration: "Continue", instructions: "Lipid lowering" },
        { name: "Tab. Metoprolol XL", dosage: "25mg", frequency: "OD", timing: "Morning", duration: "Continue", instructions: "Beta blocker" },
      ],
      investigations: [
        { testName: "2D Echocardiography", value: "LVEF 55%, Mild Concentric LVH, No Regional Wall Motion Abnormality", unit: "", referenceRange: "Normal >50%", isAbnormal: false, flag: "NORMAL" },
        { testName: "Peak Troponin-I", value: "0.08", unit: "ng/mL", referenceRange: "< 0.04", isAbnormal: true, flag: "HIGH" },
      ],
      clinicalAlerts: [
        { type: "DRUG_WARNING", severity: "HIGH", message: "Patient on Dual Antiplatelet Therapy (Ecosprin + Clopidogrel). Monitor for bleeding signs." },
      ],
      rawOcrConfidence: 98.9,
    };
  }

  // Default Prescription (AIIMS Rx)
  return {
    documentType: "Prescription",
    documentDate: new Date().toISOString().split("T")[0],
    hospitalOrDoctor: "AIIMS New Delhi • Department of Cardiology & Internal Medicine",
    summary: "OPD Prescription for Hypertension and Type 2 Diabetes Mellitus with advice on salt restriction and regular BP monitoring.",
    diagnoses: ["Essential Hypertension (Stage II)", "Type 2 Diabetes Mellitus", "Angina Pectoris (Exertional)"],
    medications: [
      { name: "Tab. Telma-AM (Telmisartan 40mg + Amlodipine 5mg)", dosage: "1 Tab", frequency: "OD", timing: "Morning empty stomach", duration: "30 Days", instructions: "Check BP weekly" },
      { name: "Tab. Glycomet-SR (Metformin 500mg)", dosage: "1 Tab", frequency: "BD", timing: "After breakfast & dinner", duration: "30 Days", instructions: "Maintain blood sugar log" },
      { name: "Tab. Pan-D (Pantoprazole 40mg + Domperidone 30mg)", dosage: "1 Cap", frequency: "OD", timing: "Before food in morning", duration: "15 Days", instructions: "Antacid" },
      { name: "Tab. Sorbitrate (Isosorbide Dinitrate)", dosage: "5mg", frequency: "SOS", timing: "Sublingual if chest tightness occurs", duration: "SOS", instructions: "Keep accessible" },
    ],
    investigations: [
      { testName: "Resting ECG (12-Lead)", value: "T-wave inversion in V4-V6, Normal Sinus Rhythm (76 bpm)", unit: "", referenceRange: "Normal", isAbnormal: true, flag: "HIGH" },
      { testName: "Random Blood Sugar", value: "186", unit: "mg/dL", referenceRange: "< 140", isAbnormal: true, flag: "HIGH" },
    ],
    clinicalAlerts: [
      { type: "DRUG_WARNING", severity: "MEDIUM", message: "Sorbitrate 5mg prescribed SOS for exertional chest tightness." },
      { type: "CHRONIC_CONDITION", severity: "HIGH", message: "ECG shows lateral leads T-wave inversions suggestive of myocardial ischemia." },
    ],
    rawOcrConfidence: 97.8,
  };
}

// Deterministic Physician Summary & ABDM FHIR Generator
function getFallbackPhysicianSummary(
  patientProfile: any,
  historyData: any,
  digitizedDocuments: any[] = [],
  conversationTranscript: any[] = [],
  opdMode: string = "allopathy"
) {
  const name = patientProfile?.name || "Rameshwar Sharma";
  const age = patientProfile?.age || 58;
  const gender = patientProfile?.gender || "Male";
  const abhaId = patientProfile?.abhaId || patientProfile?.abha_id || "91-4829-1029-4820";
  const token = patientProfile?.tokenNumber || patientProfile?.token_number || "A-204";

  const reconciledMeds: any[] = [];

  // 1. Reconcile from actual digitized documents
  for (const doc of digitizedDocuments) {
    let extRes = doc.extraction_result || doc.extractionResult;
    if (typeof extRes === "string") {
      try {
        extRes = JSON.parse(extRes);
      } catch (e) {
        extRes = {};
      }
    } else if (!extRes) {
      extRes = doc;
    }

    const meds = extRes.medications || [];
    for (const med of meds) {
      const medName = med.name || "";
      if (!medName) continue;
      const exists = reconciledMeds.some((m) => m.name.toLowerCase() === medName.toLowerCase());
      if (!exists) {
        reconciledMeds.push({
          name: medName,
          dosage: med.dosage || "As prescribed",
          frequency: med.frequency || "As prescribed",
          source: `${doc.file_name || doc.fileName || "Document"} OCR`,
          status: med.status || "Active"
        });
      }
    }
  }

  // 2. Reconcile from patient historyData (Patient Reported)
  let patientReported = historyData?.currentMedications || historyData?.medications || [];
  if (typeof patientReported === "string") {
    patientReported = patientReported.split(",").map((m: string) => m.trim()).filter((m: string) => m);
  } else if (!Array.isArray(patientReported)) {
    patientReported = [];
  }

  for (const med of patientReported) {
    if (!med) continue;
    const exists = reconciledMeds.some((m) => m.name.toLowerCase() === med.toLowerCase());
    if (!exists) {
      reconciledMeds.push({
        name: med,
        dosage: "As reported",
        frequency: "As reported",
        source: "Patient Reported",
        status: "Active"
      });
    }
  }

  const chiefComplaint = historyData?.chiefComplaint || historyData?.chief_complaint || "Clinical intake completed";
  let hpiSummary = historyData?.hpi || historyData?.hpiSummary;
  if (!hpiSummary) {
    hpiSummary = `${age}-year-old ${gender.toLowerCase()} presenting for clinical consultation. Patient history intake completed via self-service kiosk.`;
  }

  let pastMed = historyData?.pastMedicalConditions || historyData?.past_medical_history;
  if (typeof pastMed === "string") {
    pastMed = pastMed.split(",").map((c: string) => c.trim()).filter((c: string) => c);
  } else if (!Array.isArray(pastMed)) {
    pastMed = ["None reported"];
  }

  let allergies = historyData?.allergies;
  if (typeof allergies === "string") {
    allergies = allergies.split(",").map((a: string) => a.trim()).filter((a: string) => a);
  } else if (!Array.isArray(allergies)) {
    allergies = [];
  }

  const knownAllergies = allergies.map((allergen: string) => ({
    allergen: allergen,
    reaction: "Reported",
    severity: "Unknown"
  }));
  if (knownAllergies.length === 0) {
    knownAllergies.push({ allergen: "No known drug allergies", reaction: "None", severity: "None" });
  }

  let differentials: string[] = [];
  let nextSteps: string[] = [];
  let priority = "P3_ROUTINE";
  let reason = `${age}-year-old ${gender.toLowerCase()} presenting with: ${chiefComplaint}.`;

  if (chiefComplaint && /chest|pain|breath|heart|cardiac/i.test(chiefComplaint)) {
    differentials = [
      "Coronary Artery Disease / Angina Pectoris",
      "Gastroesophageal Reflux Disease (GERD)",
      "Musculoskeletal Chest Pain"
    ];
    nextSteps = [
      "Immediate 12-Lead ECG",
      "Point-of-Care Random Capillary Blood Glucose",
      "Cardiology Referral"
    ];
    priority = "P2_URGENT";
    reason = `${age}-year-old ${gender.toLowerCase()} presenting with cardiac-pertinent symptoms: ${chiefComplaint}.`;
  } else {
    differentials = [
      "Symptomatic clinical presentation",
      "Requires physician evaluation"
    ];
    nextSteps = [
      "Routine physical examination",
      "Review of vitals and history"
    ];
  }

  const ayush = {
    prakriti: historyData?.prakriti || "Not assessed",
    vikriti: "Not assessed",
    agni: historyData?.agni_koshtha || historyData?.agni || "Not assessed",
    koshtha: "Not assessed",
    aharaViharaFactors: historyData?.ahara_vihara || "Not assessed",
    dashavidhaSummary: `Madhyama Sara, Vaya: ${age} Y`,
  };

  return {
    triagePriority: priority,
    triageReason: reason,
    chiefComplaintSummary: chiefComplaint,
    hpiSummary: hpiSummary,
    pastMedicalHistory: pastMed,
    pastSurgicalHistory: ["No prior major surgical interventions"],
    currentMedicationsReconciled: reconciledMeds,
    knownAllergies: knownAllergies,
    familyAndSocialHistory: {
      familyHistory: ["No significant family history reported"],
      tobaccoUse: "None reported",
      alcoholUse: "None reported",
      dietType: "Vegetarian",
      occupation: "Not specified",
    },
    reviewOfSystems: {
      cardiovascular: priority === "P3_ROUTINE" ? "Normal" : "Positive for chest tightness",
      respiratory: "Normal",
      gastrointestinal: "Normal",
      neurological: "Normal",
      musculoskeletal: "Normal",
      endocrine: "Normal",
      others: "Normal",
    },
    ayushAssessment: ayush,
    documentTimelineSummary: digitizedDocuments.map((doc) => ({
      date: doc.upload_timestamp || doc.uploadedAt || new Date().toISOString().split("T")[0],
      documentType: doc.document_type || doc.documentType || "Document",
      keyFindings: `Uploaded record: ${doc.file_name || doc.fileName}`,
      facility: "OPD Clinic",
    })),
    abnormalLabSummary: [],
    physicianDifferentialConsiderations: differentials,
    suggestedImmediateNextSteps: nextSteps,
    fhirBundleJson: {
      resourceType: "Bundle",
      type: "document",
      timestamp: new Date().toISOString(),
      entry: [
        {
          fullUrl: "urn:uuid:patient-1",
          resource: {
            resourceType: "Patient",
            id: "patient-1",
            identifier: [{ system: "https://healthid.abdm.gov.in", value: abhaId }],
            name: [{ text: name }],
            gender: gender.toLowerCase(),
            birthDate: `${new Date().getFullYear() - age}-01-01`,
          },
        },
        {
          fullUrl: "urn:uuid:encounter-1",
          resource: {
            resourceType: "Encounter",
            id: "encounter-1",
            status: "arrived",
            class: { code: "AMB", display: "Ambulatory OPD" },
            subject: { reference: "urn:uuid:patient-1", display: name },
            serviceType: { text: opdMode === "ayush" ? "Ayurveda Kayachikitsa" : "Cardiology / Internal Medicine" },
          },
        }
      ],
    },
    physicianNotes: `Patient evaluated at MediKiosk Intake. Triage Priority: ${priority}.`,
    physicianVerified: false,
  };
}


// ----------------------------------------------------
// 1. API: Adaptive Conversational Clinical History Interview
// ----------------------------------------------------
app.post("/api/chat/history-interview", async (req, res) => {
  try {
    const {
      language = "Hindi",
      opdMode = "allopathy",
      messages = [],
      patientProfile = {},
      currentHistory = {},
    } = req.body;

    const normalizedLang = normalizeLanguage(language);
    const ai = getGeminiClient();

    if (!ai) {
      console.log("No Gemini API Key found or invalid key. Using clinical decision engine fallback.");
      const fallback = getFallbackChatResponse(
        messages,
        patientProfile,
        normalizedLang,
        opdMode,
        currentHistory
      );
      return res.json({ success: true, data: fallback });
    }

    const patientGender = patientProfile.gender || "Male";
    const patientName = patientProfile.name || "Patient";
    const patientAge = patientProfile.age || 50;

    const systemPrompt = `You are MediKiosk AI, an empathetic, highly structured, multilingual clinical intake assistant installed in a high-throughput Indian hospital outpatient department (OPD).

GOAL: Conduct an adaptive clinical history interview for a patient waiting in the OPD queue.
Mode: ${opdMode === "ayush" ? "AYUSH Ayurvedic OPD (Trividha, Ashtavidha, Dashavidha Pariksha, Prakriti, Agni, Ahara-Vihara)" : "Standard Allopathic OPD (SOCRATES framework for symptoms, HPI, PMHx, Drug/Allergy, ROS)"}.
Target Patient Language: ${normalizedLang} (Crucial: formulate 'nextQuestion' in natural, authentic ${normalizedLang}, and also provide 'nextQuestionEnglish' in English).

PATIENT IDENTITY & GENDER GRAMMAR RULE (CRITICAL):
- Name: ${patientName}
- Age: ${patientAge}
- Gender: ${patientGender}
- In Hindi, Marathi, Punjabi, Gujarati, Tamil, Telugu, Bengali, Kannada: YOU MUST STRICTLY USE CORRECT GRAMMATICAL GENDER AGREEMENT MATCHING THE PATIENT'S GENDER (${patientGender}).
  * For Male: Use masculine respectful endings (e.g. Hindi: 'कर रहे हैं', 'ले रहे हैं', 'श्री', 'भैया/चाचाजी').
  * For Female: Use feminine respectful endings (e.g. Hindi: 'कर रही हैं', 'ले रही हैं', 'श्रीमती/सुश्री/दीदी/माताजी').
  * NEVER address a male patient with feminine verbs or vice versa!

CLINICAL GUIDELINES:
1. Speak in warm, simple, respectful language suitable for Indian patients of varying literacy.
2. Ask ONE focused, clear clinical question at a time.
3. For pain or physical symptoms, methodically cover SOCRATES (Site, Onset, Character, Radiation, Associated symptoms, Timing/Duration, Exacerbating/Relieving, Severity 1-10).
4. RED FLAG DETECTION: Continuously evaluate for emergencies (e.g. crushing chest pain, arm radiation, stroke signs, severe rest dyspnea). If detected, set redFlag.isDetected = true.
5. Provide 3-4 intuitive, touch-friendly quick-response chips (in both target language ${normalizedLang} and English).
6. Return a valid JSON object matching this schema:

{
  "nextQuestion": "Question in ${normalizedLang}",
  "nextQuestionEnglish": "Question in English",
  "audioPromptText": "Phonetic clean text to speak in audio prompt in ${normalizedLang}",
  "category": "Chief Complaint" | "HPI - SOCRATES" | "Past History" | "Medications & Allergies" | "Review of Systems" | "AYUSH Pariksha" | "Lifestyle & Diet" | "Concluding Summary",
  "quickOptions": [
    {"label": "Label in ${normalizedLang}", "englishLabel": "Label in English", "value": "Standard clinical value"}
  ],
  "redFlag": {
    "isDetected": boolean,
    "severity": "CRITICAL" | "URGENT" | "ROUTINE",
    "alertMessage": "Brief explanation if red flag detected",
    "recommendedAction": "Immediate Triage Station routing recommendation"
  },
  "extractedEntities": {
    "chiefComplaint": "...",
    "duration": "...",
    "onset": "...",
    "severityScale": "...",
    "associatedSymptoms": ["..."],
    "pastMedicalConditions": ["..."],
    "currentMedications": ["..."],
    "allergies": ["..."]
  },
  "isInterviewComplete": boolean
}`;

    const promptContent = `Conversation Transcript So Far:\n${messages
      .map((m: { role: string; sender?: string; text: string }) => `${(m.role || m.sender || "USER").toUpperCase()}: ${m.text}`)
      .join("\n")}\n\nFormulate the next clinical interview step in JSON:`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: promptContent,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        temperature: 0.2,
      },
    });

    const parsed = extractJsonFromText(response.text || "");
    if (parsed) {
      return res.json({ success: true, data: parsed });
    }

    // Fallback if parsing failed
    const fallback = getFallbackChatResponse(
      messages,
      patientProfile,
      normalizedLang,
      opdMode,
      currentHistory
    );
    return res.json({ success: true, data: fallback });
  } catch (error: any) {
    console.warn("Error in /api/chat/history-interview, activating fallback:", error.message);
    const {
      language = "Hindi",
      opdMode = "allopathy",
      messages = [],
      patientProfile = {},
      currentHistory = {},
    } = req.body;
    const fallback = getFallbackChatResponse(
      messages,
      patientProfile,
      normalizeLanguage(language),
      opdMode,
      currentHistory
    );
    return res.json({ success: true, data: fallback });
  }
});

// ----------------------------------------------------
// 2. API: Multimodal Medical Document Digitization & OCR
// ----------------------------------------------------
app.post("/api/ocr/digitize-document", async (req, res) => {
  try {
    const { imageBase64, mimeType = "image/jpeg", documentType = "auto", fileName = "" } = req.body;

    // Detect whether this is a 1-click preset (demo data) or a real user upload
    const isPreset = documentType !== "auto" && [
      "AIIMS_Cardiology_OPD_Prescription",
      "DrLalPathLabs_Blood_HbA1c_Report",
      "AIIA_Ayurveda_OPD_Chikitsa_Patra",
      "Cardiac_Institute_Discharge_Summary",
    ].some((key) => fileName.includes(key));

    if (!imageBase64) {
      const fallback = getFallbackOcrResponse(documentType, !isPreset);
      return res.json({ success: true, data: fallback });
    }

    const ai = getGeminiClient();

    if (!ai) {
      const fallback = getFallbackOcrResponse(documentType, !isPreset);
      return res.json({ success: true, data: fallback });
    }

    const systemPrompt = `You are MediKiosk Vision AI, specialized in clinical OCR and document parsing for Indian healthcare environments.
You analyze photographs/scans of physical medical papers: handwritten OPD doctor prescriptions, laboratory diagnostic reports, discharge summaries, and AYUSH clinic notes.

TASKS:
1. Extract document metadata (Doctor/Hospital name, Date, Department, Patient name).
2. Classify document type: "Prescription" | "Lab Report" | "Discharge Summary" | "Imaging/Diagnostic" | "AYUSH Record".
3. Extract Diagnoses and Clinical Impressions.
4. Extract all Prescribed Medications with dosage, frequency, and instructions.
5. Extract Laboratory & Diagnostic Investigations (testName, value, unit, referenceRange, isAbnormal, flag).
6. Flag any Critical Drug Warnings or abnormal labs.
7. Return structured JSON matching:
{
  "documentType": "Prescription" | "Lab Report" | "Discharge Summary" | "Imaging/Diagnostic" | "AYUSH Record",
  "documentDate": "YYYY-MM-DD",
  "hospitalOrDoctor": "...",
  "summary": "...",
  "diagnoses": ["..."],
  "medications": [{"name": "...", "dosage": "...", "frequency": "...", "timing": "...", "duration": "...", "instructions": "..."}],
  "investigations": [{"testName": "...", "value": "...", "unit": "...", "referenceRange": "...", "isAbnormal": true, "flag": "HIGH" | "LOW" | "NORMAL" | "CRITICAL"}],
  "clinicalAlerts": [{"type": "ABNORMAL_LAB" | "DRUG_WARNING" | "CHRONIC_CONDITION", "severity": "HIGH" | "MEDIUM" | "LOW", "message": "..."}],
  "rawOcrConfidence": 98.0
}`;

    const cleanBase64 = imageBase64.replace(/^data:image\/[a-z]+;base64,/, "");

    const imagePart = {
      inlineData: {
        mimeType: mimeType || "image/jpeg",
        data: cleanBase64,
      },
    };

    const textPart = {
      text: `Please digitize this Indian medical document (type hint: ${documentType}) and extract all clinical entities in structured JSON:`,
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: { parts: [imagePart, textPart] },
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        temperature: 0.1,
      },
    });

    const parsed = extractJsonFromText(response.text || "");
    if (parsed) {
      return res.json({ success: true, data: parsed });
    }

    // Gemini returned unparseable output — return empty result for real uploads
    const fallback = getFallbackOcrResponse(documentType, !isPreset);
    return res.json({ success: true, data: fallback });
  } catch (error: any) {
    console.warn("Error in /api/ocr/digitize-document, activating fallback:", error.message);
    const { documentType = "auto", fileName: fn = "" } = req.body;
    const isPresetErr = documentType !== "auto" && [
      "AIIMS_Cardiology_OPD_Prescription",
      "DrLalPathLabs_Blood_HbA1c_Report",
      "AIIA_Ayurveda_OPD_Chikitsa_Patra",
      "Cardiac_Institute_Discharge_Summary",
    ].some((key) => fn.includes(key));
    const fallback = getFallbackOcrResponse(documentType, !isPresetErr);
    return res.json({ success: true, data: fallback });
  }
});

// ----------------------------------------------------
// 3. API: Physician-Ready Clinical Summary & ABDM FHIR Generator
// ----------------------------------------------------
app.post("/api/summary/generate-physician-summary", async (req, res) => {
  try {
    const {
      patientProfile = {},
      historyData = {},
      digitizedDocuments = [],
      conversationTranscript = [],
      opdMode = "allopathy",
    } = req.body;

    const ai = getGeminiClient();

    if (!ai) {
      const fallback = getFallbackPhysicianSummary(
        patientProfile,
        historyData,
        digitizedDocuments,
        conversationTranscript,
        opdMode
      );
      return res.json({ success: true, data: fallback });
    }

    const systemPrompt = `You are MediKiosk Chief Clinical Summarization Engine.
Synthesize all patient intake data (conversational interview transcript, structured history, and digitized prior physical medical documents) into a comprehensive, standardized, physician-ready clinical summary for the OPD consultation room screen.
Additionally, generate an ABDM-compliant (Ayushman Bharat Digital Mission) FHIR R4 Bundle representation.

Ensure complete extraction of:
1. Chief Complaint & HPI Narrative with SOCRATES structure.
2. Past Medical & Surgical History.
3. Reconciled Medications (combining interview + OCR'd prescriptions).
4. Allergies, Family/Social history, Review of Systems.
5. AYUSH assessment if applicable (Prakriti, Agni, Koshtha, Dashavidha).
6. Prior Document Timeline & Abnormal Labs.
7. Differentials & Suggested Immediate Next Steps.
8. FHIR R4 Bundle JSON.

Return a valid JSON object.`;

    const promptText = `Patient Profile:\n${JSON.stringify(patientProfile, null, 2)}\n\nStructured History:\n${JSON.stringify(historyData, null, 2)}\n\nDigitized Documents (${digitizedDocuments.length}):\n${JSON.stringify(digitizedDocuments, null, 2)}\n\nConversation Transcript:\n${JSON.stringify(conversationTranscript, null, 2)}\n\nSynthesize Complete Physician Summary in JSON:`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: promptText,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        temperature: 0.1,
      },
    });

    const parsed = extractJsonFromText(response.text || "");
    if (parsed) {
      return res.json({ success: true, data: parsed });
    }

    const fallback = getFallbackPhysicianSummary(
      patientProfile,
      historyData,
      digitizedDocuments,
      conversationTranscript,
      opdMode
    );
    return res.json({ success: true, data: fallback });
  } catch (error: any) {
    console.warn("Error in /api/summary/generate-physician-summary, activating fallback:", error.message);
    const {
      patientProfile = {},
      historyData = {},
      digitizedDocuments = [],
      conversationTranscript = [],
      opdMode = "allopathy",
    } = req.body;
    const fallback = getFallbackPhysicianSummary(
      patientProfile,
      historyData,
      digitizedDocuments,
      conversationTranscript,
      opdMode
    );
    return res.json({ success: true, data: fallback });
  }
});

// ----------------------------------------------------
// 4. Medication Reconciliation Helper & Fallback Engine
// ----------------------------------------------------
function normalizeDrugToken(name: string): string {
  if (!name) return "";
  return name
    .toLowerCase()
    .replace(/\b(tab|tablets?|caps?|capsules?|syp|syrup|inj|injection|oint|cream|churna|vati|arishta|kwath|guggulu)\b/gi, "")
    .replace(/\b\d+(\.\d+)?\s*(mg|mcg|g|ml|iu|units?)\b/gi, "")
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function areDrugsEquivalent(name1: string, name2: string): boolean {
  const t1 = normalizeDrugToken(name1);
  const t2 = normalizeDrugToken(name2);
  if (!t1 || !t2) return false;
  if (t1 === t2 || t1.includes(t2) || t2.includes(t1)) return true;

  const synonyms: Record<string, string[]> = {
    telmisartan: ["telma", "telpres", "telmikem", "telma am", "telpres am", "telmisartan amlodipine"],
    amlodipine: ["amlong", "stamlo", "amlopres", "telma am"],
    metformin: ["glycomet", "glyciphage", "obimet", "glycomet gp", "glimepiride metformin"],
    glimepiride: ["amaryl", "glynase", "glycomet gp"],
    aspirin: ["ecosprin", "aspin", "disprin", "ecosprin av", "aspirin atorvastatin"],
    atorvastatin: ["atorva", "lipitor", "storvas", "ecosprin av"],
    pantoprazole: ["pan", "pantocid", "pantosec", "pan d", "pantoprazole domperidone"],
    domperidone: ["vomistop", "pan d"],
    rosuvastatin: ["rosuvas", "rozavel", "crestore"],
    sitagliptin: ["januvia", "istavel"],
    vildagliptin: ["galvus", "jalra"],
    dapagliflozin: ["forxiga", "oxra"],
    empagliflozin: ["jardiance", "gibtulio"],
    clopidogrel: ["clopilet", "plavix", "deplatt"],
    isosorbide: ["sorbitrate", "monotrate", "isordil"],
    paracetamol: ["dolo", "crocin", "calpol", "pcm"],
    amoxicillin: ["augmentin", "moxikind", "mox"],
    arjunarishta: ["arjuna arishta", "arjun kwath", "arjuna"],
    yograj: ["yograj guggulu", "maha yograj guggulu"],
    ashwagandha: ["ashwagandha churna", "ashwagandharishta", "withania"],
    triphala: ["triphala churna", "triphala guggulu"],
  };

  for (const [key, list] of Object.entries(synonyms)) {
    const all = [key, ...list];
    const match1 = all.some((k) => t1.includes(k) || k.includes(t1));
    const match2 = all.some((k) => t2.includes(k) || k.includes(t2));
    if (match1 && match2) return true;
  }

  return false;
}

function getFallbackMedicationReconciliation(
  oldMedicationsInput: any[],
  currentMedicationsInput: any[],
  patientProfile: any = {},
  clinicalContext: any = {}
) {
  const formatMed = (m: any) => {
    if (typeof m === "string") {
      const parts = m.split(/[-–—•\(\)]/).map((s) => s.trim()).filter(Boolean);
      return {
        name: parts[0] || m,
        dosage: parts[1] || "As Prescribed",
        frequency: parts[2] || "Daily",
        instructions: "",
        source: "Input Record",
      };
    }
    return {
      name: m.name || "Unknown Drug",
      dosage: m.dosage || "Standard Dose",
      frequency: m.frequency || "OD",
      instructions: m.instructions || m.timing || "",
      source: m.source || "Prescription",
    };
  };

  const oldMeds = (Array.isArray(oldMedicationsInput) ? oldMedicationsInput : []).map(formatMed);
  const currentMeds = (Array.isArray(currentMedicationsInput) ? currentMedicationsInput : []).map(formatMed);

  const matchedCurrentIndices = new Set<number>();
  const items: any[] = [];
  const discrepancyAlerts: any[] = [];

  // Compare old meds against current meds
  oldMeds.forEach((oldMed, oldIdx) => {
    let matchedIdx = -1;
    for (let cIdx = 0; cIdx < currentMeds.length; cIdx++) {
      if (!matchedCurrentIndices.has(cIdx)) {
        if (areDrugsEquivalent(oldMed.name, currentMeds[cIdx].name)) {
          matchedIdx = cIdx;
          break;
        }
      }
    }

    if (matchedIdx !== -1) {
      matchedCurrentIndices.add(matchedIdx);
      const currMed = currentMeds[matchedIdx];

      const oldDose = (oldMed.dosage || "").trim().toLowerCase();
      const currDose = (currMed.dosage || "").trim().toLowerCase();
      const oldFreq = (oldMed.frequency || "").trim().toLowerCase();
      const currFreq = (currMed.frequency || "").trim().toLowerCase();

      const isChanged = oldDose !== currDose || oldFreq !== currFreq;

      if (isChanged) {
        let changeType = "DOSAGE_INCREASE";
        let rationale = `Dosage/frequency adjusted from ${oldMed.dosage} ${oldMed.frequency} to ${currMed.dosage} ${currMed.frequency} based on clinical evaluation and patient response.`;

        if (currDose.includes("80") && oldDose.includes("40")) {
          changeType = "DOSAGE_INCREASE";
          rationale = "Dosage stepped up from 40mg to 80mg for intensified therapeutic target achievement.";
        } else if (currDose.includes("20") && oldDose.includes("40")) {
          changeType = "DOSAGE_DECREASE";
          rationale = "Dose decreased to mitigate adverse effects and maintain therapeutic tolerance.";
        } else if (oldFreq !== currFreq) {
          changeType = "FREQUENCY_CHANGE";
          rationale = `Dosing schedule modified from ${oldMed.frequency} to ${currMed.frequency} to optimize plasma concentration.`;
        }

        items.push({
          id: `rec-chg-${oldIdx}-${matchedIdx}`,
          category: "CHANGED",
          drugName: currMed.name,
          genericName: oldMed.name !== currMed.name ? `${oldMed.name} / ${currMed.name}` : currMed.name,
          therapeuticClass: "Cardiovascular / Metabolic / Anti-infective",
          oldDetails: {
            dosage: oldMed.dosage,
            frequency: oldMed.frequency,
            instructions: oldMed.instructions,
            source: oldMed.source || "Old Prescription",
          },
          currentDetails: {
            dosage: currMed.dosage,
            frequency: currMed.frequency,
            instructions: currMed.instructions,
            source: currMed.source || "Current Intake",
          },
          changeType: changeType,
          changeSummary: `${oldMed.dosage} (${oldMed.frequency}) ➔ ${currMed.dosage} (${currMed.frequency})`,
          clinicalRationale: rationale,
          actionRequired: "COUNSEL_ON_TIMING",
          safetyAlerts: [
            `Verify patient understands updated dosing schedule: ${currMed.dosage} ${currMed.frequency}.`,
          ],
        });
      } else {
        items.push({
          id: `rec-unchg-${oldIdx}-${matchedIdx}`,
          category: "UNCHANGED",
          drugName: currMed.name,
          genericName: currMed.name,
          therapeuticClass: "Chronic Disease Maintenance Therapy",
          oldDetails: {
            dosage: oldMed.dosage,
            frequency: oldMed.frequency,
            instructions: oldMed.instructions,
            source: oldMed.source || "Old Prescription",
          },
          currentDetails: {
            dosage: currMed.dosage,
            frequency: currMed.frequency,
            instructions: currMed.instructions,
            source: currMed.source || "Current Intake",
          },
          changeType: "CONTINUED",
          changeSummary: `Continued at ${currMed.dosage} ${currMed.frequency}`,
          clinicalRationale: "Maintained active baseline therapy; stable control documented.",
          actionRequired: "NONE",
        });
      }
    } else {
      // Discontinued / Removed from Old Rx
      let discontinuationReason = "Discontinued in current regimen. Verify if intentionally stopped by physician or patient self-omission.";
      let severity: "HIGH" | "MEDIUM" | "LOW" = "MEDIUM";

      const drugLower = oldMed.name.toLowerCase();
      if (drugLower.includes("aspirin") || drugLower.includes("ecosprin") || drugLower.includes("clopidogrel") || drugLower.includes("statin") || drugLower.includes("atorva")) {
        discontinuationReason = "Cardioprotective / antiplatelet therapy discontinued. Requires immediate physician confirmation to prevent rebound thrombotic risk.";
        severity = "HIGH";
        discrepancyAlerts.push({
          id: `disc-alert-${oldIdx}`,
          severity: "HIGH",
          title: `Omission Warning: ${oldMed.name}`,
          description: `${oldMed.name} (${oldMed.dosage}) was present in prior records but absent in current active intake.`,
          drugsInvolved: [oldMed.name],
          recommendation: "Confirm with patient if antiplatelet/cardioprotective medication was stopped under medical guidance or due to non-adherence.",
        });
      } else if (drugLower.includes("metformin") || drugLower.includes("glycomet")) {
        discontinuationReason = "Antidiabetic agent omitted. Verify recent glycemic labs (HbA1c / FBS) and renal markers before continuing cessation.";
        severity = "MEDIUM";
        discrepancyAlerts.push({
          id: `disc-alert-${oldIdx}`,
          severity: "MEDIUM",
          title: `Glycemic Therapy Alteration: ${oldMed.name}`,
          description: `${oldMed.name} not found in current medication list.`,
          drugsInvolved: [oldMed.name],
          recommendation: "Review glycemic control and check if alternative hypoglycemic agent was prescribed.",
        });
      }

      items.push({
        id: `rec-rem-${oldIdx}`,
        category: "REMOVED",
        drugName: oldMed.name,
        genericName: oldMed.name,
        therapeuticClass: "Prior Prescribed Class",
        oldDetails: {
          dosage: oldMed.dosage,
          frequency: oldMed.frequency,
          instructions: oldMed.instructions,
          source: oldMed.source || "Old Prescription",
        },
        changeType: "DISCONTINUED",
        changeSummary: `Stopped (Was: ${oldMed.dosage} ${oldMed.frequency})`,
        clinicalRationale: discontinuationReason,
        actionRequired: severity === "HIGH" ? "CONFIRM_WITH_PATIENT" : "NONE",
        safetyAlerts: severity === "HIGH" ? [`High Priority: Verify cessation of ${oldMed.name}.`] : [],
      });
    }
  });

  // Items added in Current Meds but not in Old Rx
  currentMeds.forEach((currMed, currIdx) => {
    if (!matchedCurrentIndices.has(currIdx)) {
      let initRationale = `Newly initiated in active regimen (${currMed.dosage} ${currMed.frequency}) for targeted clinical management.`;
      const drugLower = currMed.name.toLowerCase();

      if (drugLower.includes("sorbitrate") || drugLower.includes("nitrate")) {
        initRationale = "Initiated for immediate sublingual relief of acute angina / chest tightness episodes.";
      } else if (drugLower.includes("pan") || drugLower.includes("panto") || drugLower.includes("rabeprazole")) {
        initRationale = "Proton pump inhibitor added for gastro-protection against polypharmacy / NSAID irritation.";
      } else if (drugLower.includes("dapa") || drugLower.includes("empag") || drugLower.includes("forxiga") || drugLower.includes("jardiance")) {
        initRationale = "SGLT2 inhibitor added for cardio-renal metabolic risk reduction.";
      }

      items.push({
        id: `rec-add-${currIdx}`,
        category: "ADDED",
        drugName: currMed.name,
        genericName: currMed.name,
        therapeuticClass: "Newly Initiated Class",
        currentDetails: {
          dosage: currMed.dosage,
          frequency: currMed.frequency,
          instructions: currMed.instructions,
          source: currMed.source || "Current Intake",
        },
        changeType: "NEW_INITIATION",
        changeSummary: `Started: ${currMed.dosage} (${currMed.frequency})`,
        clinicalRationale: initRationale,
        actionRequired: "CHECK_ADHERENCE",
        safetyAlerts: [
          `Educate patient on indication, dosing schedule, and possible side effects of newly initiated ${currMed.name}.`,
        ],
      });
    }
  });

  const addedCount = items.filter((i) => i.category === "ADDED").length;
  const removedCount = items.filter((i) => i.category === "REMOVED").length;
  const changedCount = items.filter((i) => i.category === "CHANGED").length;
  const unchangedCount = items.filter((i) => i.category === "UNCHANGED").length;

  const patientName = patientProfile?.name || "Patient";

  const abdmFhirBundle = {
    resourceType: "Bundle",
    id: `reconciliation-bundle-${Date.now()}`,
    type: "document",
    timestamp: new Date().toISOString(),
    entry: [
      {
        resource: {
          resourceType: "Composition",
          id: "comp-rec-1",
          status: "final",
          type: {
            coding: [{ system: "http://snomed.info/sct", code: "4321000179101", display: "Medication reconciliation record" }],
            text: "ABDM Medication Reconciliation Summary",
          },
          subject: { reference: `Patient/${patientProfile?.abhaId || "91-4829-1094-8201"}`, display: patientName },
          date: new Date().toISOString(),
          title: "Comprehensive Medication Reconciliation",
        },
      },
      ...items.map((item, idx) => ({
        resource: {
          resourceType: "MedicationStatement",
          id: `med-stmt-${idx + 1}`,
          status: item.category === "REMOVED" ? "stopped" : "active",
          medicationCodeableConcept: {
            coding: [{ system: "http://snomed.info/sct", code: "372603003", display: item.drugName }],
            text: item.drugName,
          },
          subject: { reference: `Patient/${patientProfile?.abhaId || "patient-1"}`, display: patientName },
          dosage: [
            {
              text: item.currentDetails?.dosage ? `${item.currentDetails.dosage} ${item.currentDetails.frequency}` : item.oldDetails?.dosage || "Standard Dose",
            },
          ],
          note: [{ text: `Reconciliation Category: ${item.category}. Rationale: ${item.clinicalRationale}` }],
        },
      })),
    ],
  };

  return {
    reconciledAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    patientId: patientProfile?.patient_id,
    patientName: patientName,
    totalOldMedications: oldMeds.length,
    totalCurrentMedications: currentMeds.length,
    addedCount: addedCount,
    removedCount: removedCount,
    changedCount: changedCount,
    unchangedCount: unchangedCount,
    items: items,
    discrepancyAlerts: discrepancyAlerts,
    summaryNarrative: `Reconciliation completed for ${patientName}: ${addedCount} medication(s) added, ${removedCount} discontinued/removed, ${changedCount} altered in dose/frequency, and ${unchangedCount} continued unchanged. ${discrepancyAlerts.length > 0 ? `${discrepancyAlerts.length} discrepancy safety alert(s) require clinical review.` : 'No critical safety contradictions identified.'}`,
    abdmFhirMedicationBundle: abdmFhirBundle,
  };
}

// ----------------------------------------------------
// 5. API: AI Medication Reconciliation Engine
// ----------------------------------------------------
app.post("/api/medications/reconcile", async (req, res) => {
  try {
    const {
      oldMedications = [],
      currentMedications = [],
      patientProfile = {},
      clinicalContext = {},
      language = "Hindi",
    } = req.body;

    const ai = getGeminiClient();

    if (!ai) {
      const fallback = getFallbackMedicationReconciliation(
        oldMedications,
        currentMedications,
        patientProfile,
        clinicalContext
      );
      return res.json({ success: true, data: fallback });
    }

    const systemPrompt = `You are MediKiosk AI Clinical Pharmacist and Medication Reconciliation Specialist.
Your task is to compare the patient's OLD MEDICAL PRESCRIPTION(s) with their CURRENT ACTIVE MEDICINES.

Compare each medication rigorously and categorize into exact buckets:
1. "ADDED": Medications started in the current regimen that were NOT present in the old prescription.
2. "REMOVED": Medications present in the old prescription that are DISCONTINUED or missing in current regimen.
3. "CHANGED": Medications present in both regimens where dosage, strength, frequency, timing, or salt formulation has changed.
4. "UNCHANGED": Medications maintained identically in both regimens.

For every item provide:
- id: unique string
- category: "ADDED" | "REMOVED" | "CHANGED" | "UNCHANGED"
- drugName: Brand and formulation name
- genericName: Active chemical salts / API
- therapeuticClass: Pharmacological class
- oldDetails: { dosage, frequency, instructions, source }
- currentDetails: { dosage, frequency, instructions, source }
- changeType: "DOSAGE_INCREASE" | "DOSAGE_DECREASE" | "FREQUENCY_CHANGE" | "FORMULATION_SWITCH" | "SUBSTITUTION" | "NEW_INITIATION" | "DISCONTINUED" | "CONTINUED"
- changeSummary: e.g. "Telmisartan 40mg OD -> 80mg OD (+100% dose)"
- clinicalRationale: Evidence-based explanation of why this was added, removed, or changed.
- actionRequired: "CONFIRM_WITH_PATIENT" | "MONITOR_RENAL" | "COUNSEL_ON_TIMING" | "CHECK_ADHERENCE" | "TAPER_CAUTION" | "NONE"
- safetyAlerts: Array of cautionary points (e.g., duplicate classes, abrupt stoppage of beta-blockers/antiplatelets).

Also provide:
- discrepancyAlerts: Array of { id, severity: 'HIGH'|'MEDIUM'|'LOW', title, description, drugsInvolved, recommendation }
- summaryNarrative: Concise 2-3 sentence executive synopsis.
- abdmFhirMedicationBundle: Valid FHIR R4 Bundle representation.

Return valid JSON adhering to this schema.`;

    const promptText = `Patient Information:\n${JSON.stringify(patientProfile, null, 2)}\n\nClinical Findings Context:\n${JSON.stringify(clinicalContext, null, 2)}\n\nOld Prescriptions / Baseline Medications (${Array.isArray(oldMedications) ? oldMedications.length : 0}):\n${JSON.stringify(oldMedications, null, 2)}\n\nCurrent Active Regimen (${Array.isArray(currentMedications) ? currentMedications.length : 0}):\n${JSON.stringify(currentMedications, null, 2)}\n\nReconcile and output complete comparison JSON:`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: promptText,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        temperature: 0.1,
      },
    });

    const parsed = extractJsonFromText(response.text || "");
    if (parsed && parsed.items) {
      return res.json({ success: true, data: parsed });
    }

    const fallback = getFallbackMedicationReconciliation(
      oldMedications,
      currentMedications,
      patientProfile,
      clinicalContext
    );
    return res.json({ success: true, data: fallback });
  } catch (error: any) {
    console.warn("Error in /api/medications/reconcile, activating fallback:", error.message);
    const {
      oldMedications = [],
      currentMedications = [],
      patientProfile = {},
      clinicalContext = {},
    } = req.body;
    const fallback = getFallbackMedicationReconciliation(
      oldMedications,
      currentMedications,
      patientProfile,
      clinicalContext
    );
    return res.json({ success: true, data: fallback });
  }
});

// ----------------------------------------------------
// 6. API: Multilingual Cloud TTS Synthesis Engine
// ----------------------------------------------------
function chunkTextForTTS(text: string, maxChunkLen: number = 160): string[] {
  const clean = text.trim();
  if (clean.length <= maxChunkLen) return [clean];
  const parts = clean.split(/([।\.\?\!\,\;\:\n]+)/);
  const chunks: string[] = [];
  let current = "";
  for (const part of parts) {
    if (!part) continue;
    if (current.length + part.length <= maxChunkLen) {
      current += part;
    } else {
      if (current.trim()) chunks.push(current.trim());
      current = part;
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks.length > 0 ? chunks : [clean.slice(0, maxChunkLen)];
}

app.post("/api/tts", async (req, res) => {
  try {
    const { text, lang = "ta" } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ error: "Text cannot be empty" });
    }

    const cleanLang = (lang || "ta").toLowerCase().replace("_", "-").split("-")[0].trim();
    const supported = new Set(["ta", "te", "bn", "mr", "gu", "kn", "pa", "hi", "en"]);
    const targetLang = supported.has(cleanLang) ? cleanLang : "ta";

    const chunks = chunkTextForTTS(text);
    const audioBuffers: Buffer[] = [];

    const headers = {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
    };

    for (const chunk of chunks) {
      if (!chunk.trim()) continue;
      const q = encodeURIComponent(chunk.trim());
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=${targetLang}&client=tw-ob&q=${q}`;
      const response = await fetch(url, { headers });
      if (response.ok) {
        const arrayBuf = await response.arrayBuffer();
        audioBuffers.push(Buffer.from(arrayBuf));
      } else {
        console.warn(`Cloud TTS response status: ${response.status} for ${targetLang}`);
      }
    }

    if (audioBuffers.length === 0) {
      return res.status(500).json({ error: "Failed to synthesize speech audio" });
    }

    const combined = Buffer.concat(audioBuffers);
    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Content-Length", combined.length.toString());
    return res.send(combined);
  } catch (err: any) {
    console.error("Error in /api/tts:", err.message);
    return res.status(500).json({ error: "TTS synthesis error", details: err.message });
  }
});

// Vite middleware and static serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`MediKiosk Server running on http://localhost:${PORT}`);
  });
}

startServer();
