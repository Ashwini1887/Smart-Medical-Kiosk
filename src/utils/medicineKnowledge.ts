import { LanguageCode } from '../types';

export interface MedicineUseInfo {
  uses: string | null;
  isConfirmed: boolean;
  verificationRequired: boolean;
  unconfirmedMessage?: string;
  normalizedName?: string;
}

// Translations for unconfirmed medicine advisory
const UNCONFIRMED_MESSAGES: Record<LanguageCode, string> = {
  en: 'Medicine name could not be confirmed. Please ask the doctor/pharmacist for clarification.',
  hi: 'दवा के नाम की पुष्टि नहीं हो सकी। कृपया स्पष्टीकरण के लिए डॉक्टर या फार्मासिस्ट से पूछें।',
  ta: 'மருந்தின் பெயரை உறுதிப்படுத்த முடியவில்லை. விளக்கம் பெற மருத்துவர் அல்லது மருந்தாளரிடம் கேட்கவும்.',
  te: 'మందు పేరు ధృవీకరించబడలేదు. దయచేసి వివరణ కోసం వైద్యుడిని లేదా ఫార్మసిస్ట్‌ను సంప్రదించండి.',
  bn: 'ওষুধের নাম নিশ্চিত করা যায়নি। স্পষ্টীকরণের জন্য অনুগ্রহ করে ডাক্তার বা ফার্মাসিস্টের সাথে পরামর্শ করুন।',
  mr: 'औषधाच्या नावाची पुष्टी होऊ शकली नाही. कृपया स्पष्टीकरणासाठी डॉक्टर किंवा फार्मासिस्टशी संपर्क साधा.',
  gu: 'દવાનું નામ પુષ્ટિ થઈ શક્યું નથી. કૃપા કરીને સ્પષ્ટતા માટે ડૉક્ટર અથવા ફાર્માસિસ્ટને પૂછો.',
  kn: 'ಔಷಧದ ಹೆಸರನ್ನು ದೃಢೀಕರಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಸ್ಪಷ್ಟೀಕರಣಕ್ಕಾಗಿ ವೈದ್ಯರನ್ನು ಅಥವಾ ಔಷಧಿಕಾರರನ್ನು ಕೇಳಿ.',
  pa: 'ਦਵਾਈ ਦੇ ਨਾਮ ਦੀ ਪੁਸ਼ਟੀ ਨਹੀਂ ਹੋ ਸਕੀ। ਕਿਰਪਾ ਕਰਕੇ ਸਪੱਸ਼ਟੀਕਰਨ ਲਈ ਡਾਕਟਰ ਜਾਂ ਫਾਰਮਾਸਿਸਟ ਨਾਲ ਸੰਪਰਕ ਕਰੋ।',
};

// UI Label translations for "Uses:"
export const USES_LABELS: Record<LanguageCode, string> = {
  en: 'Uses',
  hi: 'उपयोग',
  ta: 'பயன்பாடுகள்',
  te: 'ఉపయోగాలు',
  bn: 'ব্যবহার',
  mr: 'उपयोग',
  gu: 'ઉપયોગ',
  kn: 'ಉಪಯೋಗಗಳು',
  pa: 'ਵਰਤੋਂ',
};

// Controlled Knowledge Base for General Medicine Uses
// Multi-lingual entries covering 9 languages
interface ControlledMedicineEntry {
  canonicalName: string;
  synonyms: string[];
  uses: Record<LanguageCode, string>;
}

const CONTROLLED_MEDICINE_DATABASE: ControlledMedicineEntry[] = [
  {
    canonicalName: 'Paracetamol',
    synonyms: ['paracetamol', 'pcm', 'dolo', 'dolo 650', 'dolo-650', 'crocin', 'calpol', 'pacimol', 'acetaminophen'],
    uses: {
      en: 'Helps reduce fever and relieve mild to moderate pain.',
      hi: 'बुखार और दर्द को कम करने के लिए।',
      ta: 'காய்ச்சலைக் குறைக்கவும் லேசான வலியைப் போக்கவும் உதவுகிறது.',
      te: 'జ్వరాన్ని తగ్గించడానికి మరియు నొప్పిని తగ్గించడానికి సహాయపడుతుంది.',
      bn: 'জ্বর কমাতে এবং ব্যথা উপশম করতে সাহায্য করে।',
      mr: 'ताप कमी करण्यासाठी आणि अंगदुखीपासून आराम मिळवण्यासाठी.',
      gu: 'તાવ ઘટાડવા અને હળવા દુખાવામાં રાહત આપવા માટે.',
      kn: 'ಜ್ವರವನ್ನು ಕಡಿಮೆ ಮಾಡಲು ಮತ್ತು ನೋವು ನಿವಾರಿಸಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ.',
      pa: 'ਬੁਖ਼ਾਰ ਘਟਾਉਣ ਅਤੇ ਦਰਦ ਤੋਂ ਰਾਹਤ ਪਾਉਣ ਲਈ।'
    }
  },
  {
    canonicalName: 'Pantoprazole',
    synonyms: ['pantoprazole', 'pan', 'pan 40', 'pan d', 'pantocid', 'pantosec', 'pantodac', 'pan-d'],
    uses: {
      en: 'Reduces stomach acid to treat acidity, heartburn, and gastrointestinal ulcers.',
      hi: 'एसिडिटी, सीने में जलन और पेट के छालों को ठीक करने के लिए।',
      ta: 'அமிலத்தன்மை மற்றும் நெஞ்செரிச்சலைக் குறைக்க உதவுகிறது.',
      te: 'ఎసిడిటీ, గ్యాస్ మరియు కడుపులో మంటను తగ్గించడానికి.',
      bn: 'অ্যাসিডিটি, বুকজ্বালা এবং পেটের আলসার নিরাময়ে সাহায্য করে।',
      mr: 'अ‍ॅसिडिटी आणि छातीत होणारी जळजळ कमी करण्यासाठी.',
      gu: 'એસિડિટી અને છાતીમાં બળતરા ઘટાડવા માટે.',
      kn: 'ಅಸಿಡಿಟಿ ಮತ್ತು ಎದೆಯುರಿ ಶಮನಕ್ಕೆ ಸಹಾಯ ಮಾಡುತ್ತದೆ.',
      pa: 'ਐਸੀਡਿਟੀ ਅਤੇ ਛਾਤੀ ਦੀ ਜਲਣ ਘਟਾਉਣ ਲਈ।'
    }
  },
  {
    canonicalName: 'Omeprazole',
    synonyms: ['omeprazole', 'omez', 'omez d', 'ocid', 'omiz'],
    uses: {
      en: 'Relieves excess stomach acid, acid reflux, and stomach discomfort.',
      hi: 'पेट में अतिरिक्त एसिड, गैस और जलन को कम करने के लिए।',
      ta: 'வயிற்று அமிலம் மற்றும் நெஞ்செரிச்சலை போக்க உதவுகிறது.',
      te: 'కడుపులో ఆమ్లత మరియు అజీర్తిని తగ్గించడానికి.',
      bn: 'পেটের অতিরিক্ত অ্যাসিড এবং বুকজ্বালা কমাতে সহায়ক।',
      mr: 'पोटातील अ‍ॅसिड आणि अस्वस्थता दूर करण्यासाठी.',
      gu: 'પેટમાં એસિડ અને ગેસની સમસ્યામાંથી રાહત મેળવવા માટે.',
      kn: 'ಹೊಟ್ಟೆಯ ಆಮ್ಲೀಯತೆ ಮತ್ತು ಗ್ಯಾಸ್ ಸಮಸ್ಯೆಯನ್ನು ನಿವಾರಿಸುತ್ತದೆ.',
      pa: 'ਪੇਟ ਵਿੱਚ ਵਾਧੂ ਤੇਜ਼ਾਬ ਅਤੇ ਗੈਸ ਤੋਂ ਰਾਹਤ ਲਈ।'
    }
  },
  {
    canonicalName: 'Rabeprazole',
    synonyms: ['rabeprazole', 'razo', 'razo d', 'rabiloc', 'happi'],
    uses: {
      en: 'Treats acid reflux, heartburn, and ulcers by lowering acid production.',
      hi: 'एसिडिटी, अपच और पेट में गैस की समस्या से राहत के लिए।',
      ta: 'அமில ரிஃப்ளக்ஸ் மற்றும் நெஞ்செரிச்சலை கட்டுப்படுத்த உதவுகிறது.',
      te: 'ఎసిడిటీ మరియు గ్యాస్ సమస్యలను నియంత్రించడానికి.',
      bn: 'অ্যাসিড রিফ্লাক্স এবং বুকজ্বালা নিয়ন্ত্রণে ব্যবহৃত হয়।',
      mr: 'अ‍ॅसिडिटी आणि पोटातील जळजळ नियंत्रित करण्यासाठी.',
      gu: 'એસિડ રિફ્લક્સ અને છાતીમાં બળતરા નિયંત્રિત કરવા માટે.',
      kn: 'ಅಸಿಡಿಟಿ ಮತ್ತು ಎದೆಯುರಿ ನಿಯಂತ್ರಿಸಲು ನೆರವಾಗುತ್ತದೆ.',
      pa: 'ਐਸਿਡ ਰੀਫਲੈਕਸ ਅਤੇ ਛਾਤੀ ਦੀ ਜਲਣ ਰੋਕਣ ਲਈ।'
    }
  },
  {
    canonicalName: 'Telmisartan',
    synonyms: ['telmisartan', 'telma', 'telma 40', 'telma 80', 'telma am', 'telpres', 'telmikem', 'telsartan'],
    uses: {
      en: 'Lowers high blood pressure and protects the heart and kidneys.',
      hi: 'उच्च रक्तचाप (High BP) को नियंत्रित करने और हृदय की सुरक्षा के लिए।',
      ta: 'உயர் இரத்த அழுத்தத்தைக் குறைக்கவும் இதயத்தைப் பாதுகாக்கவும் உதவுகிறது.',
      te: 'అధిక రక్తపోటును (BP) తగ్గించి గుండెను రక్షించడానికి.',
      bn: 'উচ্চ রক্তচাপ নিয়ন্ত্রণ এবং হৃদরোগের ঝুঁকি কমাতে ব্যবহৃত হয়।',
      mr: 'उच्च रक्तदाब (High BP) नियंत्रित करण्यासाठी आणि हृदयाच्या संरक्षणासाठी.',
      gu: 'હાઈ બ્લડ પ્રેશર નિયંત્રિત કરવા અને હૃદયના રક્ષણ માટે.',
      kn: 'ಅಧಿಕ ರಕ್ತದೊತ್ತಡವನ್ನು ಕಡಿಮೆ ಮಾಡಲು ಮತ್ತು ಹೃದಯದ ಆರೋಗ್ಯಕ್ಕೆ.',
      pa: 'ਹਾਈ ਬਲੱਡ ਪ੍ਰੈਸ਼ਰ (BP) ਨੂੰ ਕਾਬੂ ਕਰਨ ਅਤੇ ਦਿਲ ਦੀ ਸੁਰੱਖਿਆ ਲਈ।'
    }
  },
  {
    canonicalName: 'Amlodipine',
    synonyms: ['amlodipine', 'amlong', 'stamlo', 'amlopres', 'amlovas'],
    uses: {
      en: 'Helps relax blood vessels to lower blood pressure and prevent chest pain (angina).',
      hi: 'रक्तचाप को कम करने और सीने में दर्द (एनजाइना) को रोकने के लिए।',
      ta: 'இரத்த அழுத்தத்தைக் குறைக்கவும் மார்பு வலியைத் தடுக்கவும் உதவுகிறது.',
      te: 'రక్తపోటును తగ్గించడానికి మరియు గుండె నొప్పిని నివారించడానికి.',
      bn: 'রক্তচাপ কমাতে এবং বুকে ব্যথা (এনজাইনা) প্রতিরোধে সাহায্য করে।',
      mr: 'रक्तदाब नियंत्रित ठेवण्यासाठी आणि छातीत दुखणे रोखण्यासाठी.',
      gu: 'બ્લડ પ્રેશર ઘટાડવા અને છાતીના દુખાવાને રોકવા માટે.',
      kn: 'ರಕ್ತದೊತ್ತಡ ಕಡಿಮೆ ಮಾಡಲು ಮತ್ತು ಎದೆನೋವು ತಡೆಗಟ್ಟಲು.',
      pa: 'ਬਲੱਡ ਪ੍ਰੈਸ਼ਰ ਘਟਾਉਣ ਅਤੇ ਛਾਤੀ ਦੇ ਦਰਦ ਨੂੰ ਰੋਕਣ ਲਈ।'
    }
  },
  {
    canonicalName: 'Atorvastatin',
    synonyms: ['atorvastatin', 'atorva', 'lipitor', 'storvas', 'atocor', 'tonact'],
    uses: {
      en: 'Lowers bad cholesterol and triglycerides, reducing the risk of heart disease and stroke.',
      hi: 'कोलेस्ट्रॉल को कम करने और दिल के दौरे व स्ट्रोक के जोखिम को घटाने के लिए।',
      ta: 'கொழுப்பைக் குறைத்து மாரடைப்பு அபாயத்தைத் தடுக்க உதவுகிறது.',
      te: 'కొలెస్ట్రాల్‌ను తగ్గించి గుండె జబ్బుల ప్రమాదాన్ని నివారించడానికి.',
      bn: 'কোলেস্টেরল কমাতে এবং হার্ট অ্যাটাকের ঝুঁকি কমাতে ব্যবহৃত হয়।',
      mr: 'कोलेस्ट्रॉल कमी करण्यासाठी आणि हृदयविकाराचा धोका कमी करण्यासाठी.',
      gu: 'કોલેસ્ટ્રોલ ઘટાડવા અને હૃદયરોગના જોખમને ઘટાડવા માટે.',
      kn: 'ಕೊಲೆಸ್ಟ್ರಾಲ್ ಕಡಿಮೆ ಮಾಡಲು ಮತ್ತು ಹೃದಯಾಘಾತದ ಅಪಾಯ ತಪ್ಪಿಸಲು.',
      pa: 'ਕੋਲੈਸਟ੍ਰੋਲ ਘਟਾਉਣ ਅਤੇ ਦਿਲ ਦੇ ਦੌਰੇ ਦੇ ਖ਼ਤਰੇ ਨੂੰ ਘੱਟ ਕਰਨ ਲਈ।'
    }
  },
  {
    canonicalName: 'Rosuvastatin',
    synonyms: ['rosuvastatin', 'rosuvas', 'rozavel', 'crestor', 'rosave', 'novastat'],
    uses: {
      en: 'Controls cholesterol levels and prevents arterial blockages.',
      hi: 'रक्त में कोलेस्ट्रॉल नियंत्रित करने और धमनियों में रुकावट रोकने के लिए।',
      ta: 'கொலஸ்ட்ரால் அளவைக் கட்டுப்படுத்தவும் இரத்தக் குழாய் அடைப்பைத் தடுக்கவும் உதவுகிறது.',
      te: 'కొలెస్ట్రాల్‌ను నియంత్రించి రక్తనాళాల అడ్డంకులను నివారించడానికి.',
      bn: 'রক্তে কোলেস্টেরল নিয়ন্ত্রণ এবং রক্তনালী ব্লক প্রতিরোধে সাহায্য করে।',
      mr: 'कोलेस्ट्रॉल नियंत्रित करून रक्तवाहिन्यांमधील अडथळे रोखण्यासाठी.',
      gu: 'કોલેસ્ટ્રોલ નિયંત્રિત કરવા અને રક્તવાહિનીઓમાં અવરોધ અટકાવવા માટે.',
      kn: 'ಕೊಲೆಸ್ಟ್ರಾಲ್ ನಿಯಂತ್ರಿಸಲು ಮತ್ತು ರಕ್ತನಾಳಗಳ ಬ್ಲಾಕ್ ತಡೆಯಲು.',
      pa: 'ਕੋਲੈਸਟ੍ਰੋਲ ਨੂੰ ਕੰਟਰੋਲ ਕਰਨ ਅਤੇ ਖੂਨ ਦੀਆਂ ਨਾੜੀਆਂ ਦੀ ਰੁਕਾਵਟ ਰੋਕਣ ਲਈ।'
    }
  },
  {
    canonicalName: 'Metformin',
    synonyms: ['metformin', 'glycomet', 'glyciphage', 'obimet', 'metos', 'gluconorm'],
    uses: {
      en: 'Helps control blood sugar levels in patients with Type 2 diabetes.',
      hi: 'टाइप 2 डायबिटीज में ब्लड शुगर (शुगर) के स्तर को नियंत्रित करने के लिए।',
      ta: 'டைப் 2 நீரிழிவு நோயில் இரத்த சர்க்கரை அளவைக் கட்டுப்படுத்த உதவுகிறது.',
      te: 'టైప్ 2 డయాబెటిస్‌లో బ్లడ్ షుగర్ స్థాయిలను నియంత్రించడానికి.',
      bn: 'টাইপ ২ ডায়াবেটিসে রক্তের শর্করার মাত্রা নিয়ন্ত্রণ করতে সাহায্য করে।',
      mr: 'टाइप २ मधुमेहामध्ये रक्तातील साखरेचे प्रमाण नियंत्रित करण्यासाठी.',
      gu: 'ટાઈપ 2 ડાયાબિટીસમાં બ્લડ સુગરનું સ્તર નિયંત્રિત કરવા માટે.',
      kn: 'ಟೈಪ್ 2 ಮಧುಮೇಹದಲ್ಲಿ ರಕ್ತದ ಸಕ್ಕರೆ ಮಟ್ಟವನ್ನು ನಿಯಂತ್ರಿಸಲು.',
      pa: 'ਟਾਈਪ 2 ਸ਼ੂਗਰ ਵਿੱਚ ਬਲੱਡ ਸ਼ੂਗਰ ਦੇ ਪੱਧਰ ਨੂੰ ਕਾਬੂ ਕਰਨ ਲਈ।'
    }
  },
  {
    canonicalName: 'Glimepiride',
    synonyms: ['glimepiride', 'amaryl', 'glynase', 'glimy', 'zoryl'],
    uses: {
      en: 'Stimulates insulin release from the pancreas to lower blood glucose.',
      hi: 'शरीर में इंसुलिन बनाकर ब्लड शुगर को सामान्य रखने में मदद के लिए।',
      ta: 'இரத்த சர்க்கரை அளவைக் குறைக்க இன்சுலின் சுரப்பை தூண்டுகிறது.',
      te: 'రక్తంలో గ్లూకోజ్ స్థాయిలను తగ్గించడానికి ఇన్సులిన్‌ను ప్రేరేపిస్తుంది.',
      bn: 'রক্তের গ্লুকোজ কমাতে ইনসুলিন তৈরিতে সহায়তা করে।',
      mr: 'इन्सुलिन तयार करण्यास मदत करून रक्तातील साखर कमी करण्यासाठी.',
      gu: 'ઇન્સ્યુલિન ઉત્પાદનને પ્રોત્સાહિત કરી બ્લડ સુગર ઘટાડવા માટે.',
      kn: 'ರಕ್ತದಲ್ಲಿನ ಸಕ್ಕರೆ ಅಂಶವನ್ನು ಕಡಿಮೆ ಮಾಡಲು ಇನ್ಸುಲಿನ್ ಉತ್ಪಾದನೆಗೆ ಸಹಕಾರಿಯಾಗಿದೆ.',
      pa: 'ਇੰਸੁਲਿਨ ਦੇ ਪੱਧਰ ਨੂੰ ਵਧਾ ਕੇ ਬਲੱਡ ਸ਼ੂਗਰ ਘਟਾਉਣ ਲਈ।'
    }
  },
  {
    canonicalName: 'Aspirin',
    synonyms: ['aspirin', 'ecosprin', 'disprin', 'aspin', 'asa', 'ecosprin 75', 'ecosprin 150'],
    uses: {
      en: 'Thins the blood to prevent dangerous clots, heart attacks, and strokes.',
      hi: 'खून को पतला करके रक्त के थक्के (clots) और दिल के दौरे को रोकने के लिए।',
      ta: 'இரத்தம் உறைவதைத் தடுத்து மாரடைப்பு மற்றும் பக்கவாதத்தைத் தடுக்க உதவுகிறது.',
      te: 'రక్తం గడ్డకట్టకుండా చేసి గుండెపోటు మరియు పక్షవాతాన్ని నివారించడానికి.',
      bn: 'রক্ত জমাট বাঁধা রোধ করে হার্ট অ্যাটাক এবং স্ট্রোকের ঝুঁকি কমায়।',
      mr: 'रक्ताच्या गुठळ्या रोखून हृदयविकाराचा झटका आणि पक्षाघात टाळण्यासाठी.',
      gu: 'લોહીને પાતળું કરી લોહી ગંઠાઈ જવાની અને હાર્ટ એટેકની શક્યતા ઘટાડવા માટે.',
      kn: 'ರಕ್ತ ಹೆಪ್ಪುಗಟ್ಟುವುದನ್ನು ತಡೆದು ಹೃದಯಾಘಾತ ಮತ್ತು ಪಾರ್ಶ್ವವಾಯು ತಡೆಗಟ್ಟಲು.',
      pa: 'ਖ਼ੂਨ ਨੂੰ ਪਤਲਾ ਕਰਕੇ ਦਿਲ ਦੇ ਦੌਰੇ ਅਤੇ ਸਟ੍ਰੋਕ ਤੋਂ ਬਚਾਅ ਲਈ।'
    }
  },
  {
    canonicalName: 'Clopidogrel',
    synonyms: ['clopidogrel', 'clopilet', 'plavix', 'deplatt', 'noklot', 'clopivas'],
    uses: {
      en: 'Prevents blood platelets from sticking together to stop clots after heart stent or surgery.',
      hi: 'रक्त में प्लेटलेट्स को चिपकने से रोककर गंभीर थक्कों से बचाव के लिए।',
      ta: 'இரத்தக் கட்டிகள் உருவாவதைத் தடுக்க உதவுகிறது.',
      te: 'రక్తనాళాలలో క్లాట్స్ ఏర్పడకుండా నిరోధించడానికి.',
      bn: 'রক্ত জমাট বাঁধা প্রতিরোধ করে রক্ত চলাচল স্বাভাবিক রাখতে ব্যবহৃত হয়।',
      mr: 'रक्ताच्या गाठी तयार होण्यास प्रतिबंध करण्यासाठी.',
      gu: 'રક્તવાહિનીઓમાં લોહી ગંઠાઈ જતું અટકાવવા માટે.',
      kn: 'ರಕ್ತನಾಳಗಳಲ್ಲಿ ಕ್ಲಾಟ್ ಆಗುವುದನ್ನು ತಡೆಯಲು.',
      pa: 'ਖ਼ੂਨ ਦੇ ਥੱਕੇ ਬਣਨ ਤੋਂ ਰੋਕਣ ਲਈ।'
    }
  },
  {
    canonicalName: 'Amoxicillin',
    synonyms: ['amoxicillin', 'mox', 'moxikind', 'augmentin', 'amoxyclav', 'novamox', 'clavum'],
    uses: {
      en: 'Antibiotic that fights and clears bacterial infections in throat, chest, or ears.',
      hi: 'गले, छाती, कान और अन्य जीवाणु (बैक्टीरियल) संक्रमणों को ठीक करने के लिए।',
      ta: 'பாக்டீரியா தொற்றுகளை குணப்படுத்தும் ஆன்டிபயாடிக் மருந்து.',
      te: 'బ్యాక్టీరియల్ ఇన్ఫెక్షన్లను నయం చేయడానికి యాంటీబయాటిక్.',
      bn: 'গলা, বুক বা কানের ব্যাকটেরিয়াজনিত সংক্রমণ নিরাময়ে অ্যান্টিবায়োটিক।',
      mr: 'जिवाणू संसर्ग (Bacterial infection) बरा करण्यासाठी अँटीबायोटिक.',
      gu: 'બેક્ટેરિયલ ઇન્ફેક્શન મટાડવા માટે એન્ટિબાયોટિક દવા.',
      kn: 'ಬ್ಯಾಕ್ಟೀರಿಯಾದ ಸೋಂಕನ್ನು ನಿವಾರಿಸುವ ಆಂಟಿಬಯೋಟಿಕ್ ಔಷಧ.',
      pa: 'ਬੈਕਟੀਰੀਆ ਦੇ ਸੰਕਰਮਣ ਨੂੰ ਠੀਕ ਕਰਨ ਲਈ ਐਂਟੀਬਾਇਓਟਿਕ।'
    }
  },
  {
    canonicalName: 'Azithromycin',
    synonyms: ['azithromycin', 'azithral', 'aziwok', 'zady', 'azimax', 'azee'],
    uses: {
      en: 'Antibiotic used to treat respiratory infections, throat pain, and chest congestion.',
      hi: 'गले के संक्रमण, खांसी और श्वसन तंत्र के बैक्टीरियल इन्फेक्शन को दूर करने के लिए।',
      ta: 'சுவாசக் குழாய் தொற்று மற்றும் தொண்டை வலியை குணப்படுத்தும் ஆன்டிபயாடிக்.',
      te: 'శ్వాసకోశ ఇన్ఫెక్షన్లు మరియు గొంతు నొప్పిని తగ్గించడానికి యాంటీబయాటిక్.',
      bn: 'শ্বাসতন্ত্রের সংক্রমণ এবং গলার ব্যথা উপশমে ব্যবহৃত অ্যান্টিবায়োটিক।',
      mr: 'श्वसनमार्गाचे संसर्ग आणि घसादुखी बरी करण्यासाठी.',
      gu: 'શ્વાસનળીના ઇન્ફેક્શન અને ગળાના દુખાવા માટે એન્ટિબાયોટિક.',
      kn: 'ಉಸಿರಾಟದ ಸೋಂಕು ಮತ್ತು ಗಂಟಲು ನೋವು ನಿವಾರಿಸಲು ಆಂಟಿಬಯೋಟಿಕ್.',
      pa: 'ਸਾਹ ਦੀ ਨਾਲੀ ਦੇ ਸੰਕਰਮਣ ਅਤੇ ਗਲੇ ਦੇ ਦਰਦ ਲਈ ਐਂਟੀਬਾਇਓਟਿਕ।'
    }
  },
  {
    canonicalName: 'Cetirizine',
    synonyms: ['cetirizine', 'cetzine', 'alerid', 'okacet', 'zyrtec', 'levocetirizine', 'levocet'],
    uses: {
      en: 'Relieves allergy symptoms like runny nose, sneezing, itching, and hives.',
      hi: 'एलर्जी, छींकने, बहती नाक, खुजली और आंखों से पानी आने से राहत के लिए।',
      ta: 'ஒவ்வாமை, தும்மல், அரிப்பு மற்றும் மூக்கு ஒழுகுதல் ஆகியவற்றிலிருந்து நிவாரணம் பெற.',
      te: 'అలర్జీ, తుమ్ములు, దురద మరియు ముక్కు కారడం నుండి ఉపశమనం కోసం.',
      bn: 'অ্যালার্জি, হাঁচি, চুলকানি এবং সর্দি থেকে উপশম পেতে।',
      mr: 'ऍलर्जी, शिंका येणे, खाज सुटणे आणि सर्दीपासून आराम मिळवण्यासाठी.',
      gu: 'એલર્જી, છીંક, ખંજવાળ અને વહેતી શરદીમાંથી રાહત માટે.',
      kn: 'ಅಲರ್ಜಿ, ಸೀನು, ತುರಿಕೆ ಮತ್ತು ನೆಗಡಿಯಿಂದ ಉಪಶಮನಕ್ಕೆ.',
      pa: 'ਐਲਰਜੀ, ਛਿੱਕਾਂ, ਖਾਰਸ਼ ਅਤੇ ਵਗਦੇ ਨੱਕ ਤੋਂ ਰਾਹਤ ਲਈ।'
    }
  },
  {
    canonicalName: 'Montelukast',
    synonyms: ['montelukast', 'montair', 'montair lc', 'telekast', 'montek', 'romilast'],
    uses: {
      en: 'Prevents breathing difficulty and controls asthma and allergic airway constriction.',
      hi: 'अस्थमा (दमा), सांस लेने में तकलीफ और एलर्जी वाली खांसी को नियंत्रित करने के लिए।',
      ta: 'ஆஸ்துமா மற்றும் ஒவ்வாமை சுவாசப் பிரச்சனைகளைத் தடுக்க உதவுகிறது.',
      te: 'ఉబ్బసం (ఆస్తమా) మరియు అలర్జీ శ్వాస సమస్యలను నియంత్రించడానికి.',
      bn: 'হাঁপানি এবং অ্যালার্জিক শ্বাসকষ্ট নিয়ন্ত্রণে সাহায্য করে।',
      mr: 'दमा आणि श्वास घेण्यास होणारा त्रास रोखण्यासाठी.',
      gu: 'અસ્થમા (દમ) અને એલર્જીક શ્વાસની તકલીફને નિયંત્રિત કરવા માટે.',
      kn: 'ಉಬ್ಬಸ ಮತ್ತು ಅಲರ್ಜಿ ಉಸಿರಾಟದ ತೊಂದರೆ ನಿಯಂತ್ರಿಸಲು.',
      pa: 'ਦਮਾ ਅਤੇ ਐਲਰਜੀ ਕਾਰਨ ਸਾਹ ਲੈਣ ਵਿੱਚ ਦਿੱਕਤ ਨੂੰ ਰੋਕਣ ਲਈ।'
    }
  },
  {
    canonicalName: 'Domperidone',
    synonyms: ['domperidone', 'vomistop', 'motilium', 'domstal'],
    uses: {
      en: 'Prevents nausea, vomiting, and fullness or heaviness in the stomach.',
      hi: 'उल्टी, मतली और पेट में भारीपन को रोकने के लिए।',
      ta: 'குமட்டல், வாந்தி மற்றும் வயிற்று உப்புசத்தைத் தடுக்க உதவுகிறது.',
      te: 'వాంతులు, వికారం మరియు కడుపు ఉబ్బరాన్ని నివారించడానికి.',
      bn: 'বমি বমি ভাব, বমি এবং পেটের ভারী ভাব দূর করতে সাহায্য করে।',
      mr: 'उलटी, मळमळ आणि पोट फुगणे रोखण्यासाठी.',
      gu: 'ઉલ્ટી, ઉબકા અને પેટના ભારેપણામાંથી રાહત માટે.',
      kn: 'ವಾಂತಿ, ವಾಕರಿಕೆ ಮತ್ತು ಹೊಟ್ಟೆಯುಬ್ಬರ ತಡೆಯಲು.',
      pa: 'ਉਲਟੀ, ਜੀ ਕੱਚਾ ਹੋਣਾ ਅਤੇ ਪੇਟ ਦੇ ਭਾਰੇਪਣ ਨੂੰ ਰੋਕਣ ਲਈ।'
    }
  },
  {
    canonicalName: 'Isosorbide',
    synonyms: ['isosorbide', 'sorbitrate', 'monotrate', 'isordil', 'imdur'],
    uses: {
      en: 'Dilates heart blood vessels to quickly relieve and prevent chest pain (angina).',
      hi: 'हृदय की रक्त वाहिकाओं को चौड़ा करके सीने के दर्द (एनजाइना) से तुरंत राहत के लिए।',
      ta: 'மார்பு வலியைக் (ஆஞ்சினா) குறைக்க இதய இரத்த நாளங்களை விரிவுபடுத்துகிறது.',
      te: 'గుండె రక్తనాళాలను విస్తరించి ఛాతీ నొప్పి నుండి తక్షణ ఉపశమనం ఇస్తుంది.',
      bn: 'বুকে ব্যথা (অ্যাঞ্জাইনা) দ্রুত উপশম করতে হৃদযন্ত্রের রক্তনালী প্রসারিত করে।',
      mr: 'छातीतील दुखण्यापासून (Angina) आराम मिळवण्यासाठी रक्तवाहिन्या रुंद करते.',
      gu: 'છાતીના દુખાવા (એન્જાઇના) થી રાહત આપવા રક્તવાહિનીઓને પહોળી કરે છે.',
      kn: 'ಎದೆನೋವನ್ನು (ಆಂಜಿನಾ) ನಿವಾರಿಸಲು ರಕ್ತನಾಳಗಳನ್ನು ಹಿಗ್ಗಿಸುತ್ತದೆ.',
      pa: 'ਛਾਤੀ ਦੇ ਦਰਦ (ਐਨਜਾਈਨਾ) ਤੋਂ ਤੁਰੰਤ ਰਾਹਤ ਲਈ ਦਿਲ ਦੀਆਂ ਨਾੜੀਆਂ ਨੂੰ ਖੋਲ੍ਹਦਾ ਹੈ।'
    }
  },
  {
    canonicalName: 'Ibuprofen',
    synonyms: ['ibuprofen', 'brufen', 'combiflam', 'ibugesic', 'flexon'],
    uses: {
      en: 'Relieves inflammatory pain, swelling, headaches, and joint ache.',
      hi: 'सूजन, जोड़ों के दर्द, सिरदर्द और बदन दर्द को कम करने के लिए।',
      ta: 'வீக்கம், மூட்டு வலி மற்றும் தலைவலியைப் போக்க உதவுகிறது.',
      te: 'వాపు, కీళ్ల నొప్పులు మరియు తలనొప్పిని తగ్గించడానికి.',
      bn: 'প্রদাহ, জয়েন্টের ব্যথা மற்றும் মাথাব্যথা উপশম করতে সাহায্য করে।',
      mr: 'सूज, सांधेदुखी, डोकेदुखी आणि अंगदुखी कमी करण्यासाठी.',
      gu: 'સોજો, સાંધાનો દુખાવો અને માથાનો દુખાવો ઘટાડવા માટે.',
      kn: 'ಊತ, ಕೀಲು ನೋವು ಮತ್ತು ತಲೆನೋವು ಕಡಿಮೆ ಮಾಡಲು.',
      pa: 'ਸੋਜ, ਜੋੜਾਂ ਦੇ ਦਰਦ ਅਤੇ ਸਿਰਦਰਦ ਨੂੰ ਘਟਾਉਣ ਲਈ।'
    }
  },
  {
    canonicalName: 'Dapagliflozin',
    synonyms: ['dapagliflozin', 'forxiga', 'oxra', 'dapa', 'dapaglyn'],
    uses: {
      en: 'Removes excess sugar through urine and protects both heart and kidney function.',
      hi: 'पेशाब के जरिए अतिरिक्त शुगर बाहर निकालने और दिल व गुर्दों की सुरक्षा के लिए।',
      ta: 'சிறுநீர் வழியாக சர்க்கரையை வெளியேற்றி இதயம் மற்றும் சிறுநீரகத்தைப் பாதுகாக்கிறது.',
      te: 'మూత్రం ద్వారా అదనపు చక్కెరను తొలగించి గుండె మరియు మూత్రపిండాలను రక్షిస్తుంది.',
      bn: 'প্রস্রাবের মাধ্যমে অতিরিক্ত চিনি দূর করে এবং হৃৎপিণ্ড ও কিডনি রক্ষা করে।',
      mr: 'मूत्रावाटे अतिरिक्त साखर बाहेर टाकून हृदय आणि मूत्रपिंडाचे रक्षण करण्यासाठी.',
      gu: 'પેશાબ દ્વારા વધારાની ખાંડ દૂર કરી હૃદય અને કિડનીનું રક્ષણ કરવા માટે.',
      kn: 'ಮೂತ್ರದ ಮೂಲಕ ಸಕ್ಕರೆಯನ್ನು ಹೊರಹಾಕಿ ಹೃದಯ ಮತ್ತು ಮೂತ್ರಪಿಂಡಗಳನ್ನು ರಕ್ಷಿಸುತ್ತದೆ.',
      pa: 'ਪਿਸ਼ਾਬ ਰਾਹੀਂ ਵਾਧੂ ਸ਼ੂਗਰ ਬਾਹਰ ਕੱਢ ਕੇ ਦਿਲ ਅਤੇ ਗੁਰਦਿਆਂ ਦੀ ਰੱਖਿਆ ਲਈ।'
    }
  },
  {
    canonicalName: 'Empagliflozin',
    synonyms: ['empagliflozin', 'jardiance', 'gibtulio'],
    uses: {
      en: 'Lowers blood sugar in diabetes while reducing cardiac stress and hospitalizations.',
      hi: 'शुगर को नियंत्रित करने और हृदय व गुर्दों पर पड़ने वाले दबाव को कम करने के लिए।',
      ta: 'இரத்த சர்க்கரையைக் குறைத்து இதயப் பாதுகாப்பை வழங்குகிறது.',
      te: 'బ్లడ్ షుగర్‌ను తగ్గించి గుండెపై భారాన్ని తగ్గిస్తుంది.',
      bn: 'রক্তের শর্করা কমায় এবং হৃদযন্ত্র ও কিডনির সুস্থতা বজায় রাখে।',
      mr: 'साखरेचे प्रमाण कमी करून हृदयावरील ताण कमी करण्यासाठी.',
      gu: 'બ્લડ સુગર ઘટાડવા અને હૃદય પરનો તણાવ ઓછો કરવા માટે.',
      kn: 'ರಕ್ತದ ಸಕ್ಕರೆಯನ್ನು ಕಡಿಮೆ ಮಾಡಿ ಹೃದಯದ ಆರೋಗ್ಯವನ್ನು ಕಾಪಾಡುತ್ತದೆ.',
      pa: 'ਬਲੱਡ ਸ਼ੂਗਰ ਨੂੰ ਘਟਾਉਣ ਅਤੇ ਦਿਲ ਤੇ ਗੁਰਦਿਆਂ ਦਾ ਤਣਾਅ ਘੱਟ ਕਰਨ ਲਈ।'
    }
  },
  // AYUSH / Ayurvedic Classical Formulations
  {
    canonicalName: 'Triphala',
    synonyms: ['triphala', 'triphala churna', 'triphala guggulu', 'triphla', 'trifala'],
    uses: {
      en: 'Ayurvedic formulation for digestive health, bowel cleansing, and natural detoxification.',
      hi: 'पाचन क्रिया सुधारने, कब्ज दूर करने और पेट को प्राकृतिक रूप से साफ रखने के लिए।',
      ta: 'செரிமானத்தை மேம்படுத்தவும் மலச்சிக்கலைப் போக்கவும் உதவும் ஆயுர்வேத மருந்து.',
      te: 'జీర్ణక్రియను మెరుగుపరచడానికి మరియు మలబద్ధకం నివారణకు ఆయుర్వేద ఔషధం.',
      bn: 'হজম শক্তি বৃদ্ধি மற்றும் কোষ্ঠকাঠিন্য দূর করতে আয়ুর্বেদিক ওষুধ।',
      mr: 'पचनक्रिया सुधारण्यासाठी आणि बद्धकोष्ठता दूर करण्यासाठी आयुर्वेदिक औषध.',
      gu: 'પાચનતંત્ર સુધારવા અને કબજિયાત દૂર કરવા માટે આયુર્વેદિક દવા.',
      kn: 'ಜೀರ್ಣಕ್ರಿಯೆಯನ್ನು ಸುಧಾರಿಸಲು ಮತ್ತು ಮಲಬದ್ಧತೆ ನಿವಾರಣೆಗೆ ಆಯುರ್ವೇದ ಔಷಧಿ.',
      pa: 'ਹਾਜ਼ਮਾ ਸੁਧਾਰਨ ਅਤੇ ਕਬਜ਼ ਦੂਰ ਕਰਨ ਲਈ ਆਯੁਰਵੈਦਿਕ ਦਵਾਈ।'
    }
  },
  {
    canonicalName: 'Ashwagandha',
    synonyms: ['ashwagandha', 'ashwagandha churna', 'ashwagandharishta', 'withania'],
    uses: {
      en: 'Ayurvedic herb that reduces stress, boosts physical strength, and improves vitality.',
      hi: 'मानसिक तनाव कम करने, शारीरिक शक्ति व ऊर्जा बढ़ाने और रोग प्रतिरोधक क्षमता के लिए।',
      ta: 'மன அழுத்தத்தைக் குறைக்கவும் உடல் வலிமை மற்றும் நோய் எதிர்ப்பு சக்தியை அதிகரிக்கவும்.',
      te: 'ఒత్తిడిని తగ్గించి, శారీరక బలాన్ని మరియు రోగనిరోధక శక్తిని పెంచడానికి.',
      bn: 'মানসিক চাপ কমাতে এবং শারীরিক শক্তি ও রোগ প্রতিরোধ ক্ষমতা বাড়াতে।',
      mr: 'मानसिक ताण कमी करण्यासाठी आणि शारीरिक ताकद वाढवण्यासाठी.',
      gu: 'માનસિક તણાવ ઘટાડવા અને શારીરિક શક્તિ વધારવા માટે.',
      kn: 'ಮಾನಸಿಕ ಒತ್ತಡ ಕಡಿಮೆ ಮಾಡಲು ಮತ್ತು ದೈಹಿಕ ಶಕ್ತಿ ಹೆಚ್ಚಿಸಲು.',
      pa: 'ਮਾਨਸਿਕ ਤਣਾਅ ਘਟਾਉਣ ਅਤੇ ਸਰੀਰਕ ਸ਼ਕਤੀ ਵਧਾਉਣ ਲਈ।'
    }
  },
  {
    canonicalName: 'Arjunarishta',
    synonyms: ['arjunarishta', 'arjuna', 'arjun kwath', 'arjuna arishta', 'arjunarishtam'],
    uses: {
      en: 'Ayurvedic cardiac tonic supporting healthy heart muscle strength and blood circulation.',
      hi: 'हृदय की मांसपेशियों को मजबूत बनाने और स्वस्थ रक्त संचार बनाए रखने के लिए।',
      ta: 'இதய தசைகளை வலுப்படுத்தவும் சீரான இரத்த ஓட்டத்திற்கும் உதவும் ஆயுர்வேத டானிக்.',
      te: 'గుండె కండరాలను బలోపేతం చేయడానికి మరియు రక్తప్రసరణను మెరుగుపరచడానికి.',
      bn: 'হৃদযন্ত্রের কার্যক্ষমতা বৃদ্ধি এবং রক্ত চলাচল স্বাভাবিক রাখতে আয়ুর্বেদিক টনিক।',
      mr: 'हृदयाचे स्नायू बळकट करण्यासाठी आणि रक्तप्रवाह सुधारण्यासाठी.',
      gu: 'હૃદયના સ્નાયુઓને મજબૂત કરવા અને રક્ત પરિભ્રમણ સુધારવા માટે.',
      kn: 'ಹೃದಯದ ಸ್ನಾಯುಗಳನ್ನು ಬಲಪಡಿಸಲು ಮತ್ತು ರಕ್ತ ಪರಿಚಲನೆಗೆ ಆಯುರ್ವೇದ ಟಾನಿಕ್.',
      pa: 'ਦਿਲ ਦੀਆਂ ਮਾਸਪੇਸ਼ੀਆਂ ਨੂੰ ਮਜ਼ਬੂਤ ਕਰਨ ਅਤੇ ਖ਼ੂਨ ਦੇ ਗੇੜ ਨੂੰ ਸੁਧਾਰਨ ਲਈ।'
    }
  },
  {
    canonicalName: 'Yograj Guggulu',
    synonyms: ['yograj', 'yograj guggulu', 'maha yograj guggulu', 'yograj guggul'],
    uses: {
      en: 'Traditional Ayurvedic remedy for joint pains, arthritis, stiffness, and Vata disorders.',
      hi: 'जोड़ों के दर्द, गठिया (वात विकार), सूजन और अकड़न को दूर करने के लिए।',
      ta: 'மூட்டு வலி, வாதக் கோளாறுகள் மற்றும் இறுக்கத்தை குணப்படுத்தும் ஆயுர்வேத மருந்து.',
      te: 'కీళ్ల నొప్పులు, వాతం మరియు కండరాల బిగుతును తగ్గించడానికి.',
      bn: 'জয়েন্টে ব্যথা, বাত এবং পেশীর শক্ত ভাব দূর করতে সাহায্য করে।',
      mr: 'सांधेदुखी, वातविकार आणि अंगदुखीपासून आराम मिळवण्यासाठी.',
      gu: 'સાંધાના દુખાવા, વાયુ અને સોજાને દૂર કરવા માટે.',
      kn: 'ಕೀಲು ನೋವು, ವಾತ ದೋಷ ಮತ್ತು ಕೀಲು ಬಿಗಿತ ನಿವಾರಣೆಗೆ.',
      pa: 'ਜੋੜਾਂ ਦੇ ਦਰਦ, ਗਠੀਆ ਅਤੇ ਸੋਜ ਨੂੰ ਠੀਕ ਕਰਨ ਲਈ।'
    }
  }
];

// Helper to sanitize and normalize medication name token for matching
export function normalizeMedicineQuery(name: string): string {
  if (!name) return '';
  return name
    .toLowerCase()
    .replace(/\b(tab|tablets?|caps?|capsules?|syp|syrup|inj|injection|oint|ointment|cream|churna|vati|arishta|kwath|guggulu|drops?|gel)\b/gi, '')
    .replace(/\b\d+(\.\d+)?\s*(mg|mcg|g|ml|iu|units?|gm)\b/gi, '')
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Returns medicine use explanation in the requested patient language.
 * Adheres strictly to safety rules:
 * 1. Checks if medicine identity is reliable and recognized.
 * 2. If unclear, empty, or unrecognized -> returns uses = null, verificationRequired = true, and translated confirmation warning.
 * 3. Never hallucinates or guesses.
 */
export function getMedicineUse(
  rawMedicineName: string | undefined | null,
  lang: LanguageCode = 'hi'
): MedicineUseInfo {
  const language = lang || 'hi';
  const fallbackWarning = UNCONFIRMED_MESSAGES[language] || UNCONFIRMED_MESSAGES.en;

  if (!rawMedicineName || typeof rawMedicineName !== 'string') {
    return {
      uses: null,
      isConfirmed: false,
      verificationRequired: true,
      unconfirmedMessage: fallbackWarning,
    };
  }

  const cleanName = rawMedicineName.trim();
  if (
    cleanName.length < 2 ||
    cleanName.toLowerCase() === 'unclear' ||
    cleanName.toLowerCase() === 'unknown' ||
    cleanName.toLowerCase() === 'n/a' ||
    cleanName.toLowerCase() === 'unconfirmed'
  ) {
    return {
      uses: null,
      isConfirmed: false,
      verificationRequired: true,
      unconfirmedMessage: fallbackWarning,
    };
  }

  const queryToken = normalizeMedicineQuery(cleanName);
  if (!queryToken) {
    return {
      uses: null,
      isConfirmed: false,
      verificationRequired: true,
      unconfirmedMessage: fallbackWarning,
    };
  }

  // Find exact or substring match in controlled database
  for (const entry of CONTROLLED_MEDICINE_DATABASE) {
    const isMatch = entry.synonyms.some((synonym) => {
      const synToken = normalizeMedicineQuery(synonym);
      return (
        queryToken === synToken ||
        queryToken.startsWith(synToken + ' ') ||
        queryToken.includes(' ' + synToken) ||
        synToken.includes(queryToken) ||
        (queryToken.length > 3 && synToken.startsWith(queryToken))
      );
    });

    if (isMatch) {
      const useText = entry.uses[language] || entry.uses.en || entry.uses.hi;
      return {
        uses: useText,
        isConfirmed: true,
        verificationRequired: false,
        normalizedName: entry.canonicalName,
      };
    }
  }

  // If not matched in controlled knowledge base, do NOT hallucinate or guess
  return {
    uses: null,
    isConfirmed: false,
    verificationRequired: true,
    unconfirmedMessage: fallbackWarning,
  };
}
