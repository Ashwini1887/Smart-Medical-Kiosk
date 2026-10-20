import { LanguageCode, PatientProfile } from '../types';
import { TRANSLATIONS } from './translations';

export interface NavigationGuidanceData {
  stepNumber: number;
  stepTitle: string;
  actionButtonLabel: string;
  guidanceText: string;
  speechText: string;
  isActionReady: boolean;
  hint?: string;
}

interface StepGuidanceConfig {
  stepNumber: number;
  actionButtonName: Record<LanguageCode, string>;
  title: Record<LanguageCode, string>;
  defaultGuidance: Record<LanguageCode, string>;
  speechPrompt: Record<LanguageCode, string>;
  getConditionalGuidance?: (
    patient: PatientProfile,
    lang: LanguageCode,
    options?: { isDocUploaded?: boolean; isInterviewComplete?: boolean }
  ) => {
    guidanceText: string;
    speechText: string;
    isActionReady: boolean;
    hint?: string;
  };
}

export const STEP_GUIDANCE_CONFIGS: Record<number, StepGuidanceConfig> = {
  1: {
    stepNumber: 1,
    actionButtonName: {
      en: 'Start Check-In',
      hi: 'Start Check-In',
      ta: 'செக்-இன் தொடங்கவும்',
      te: 'చెక్-ఇన్ ప్రారంభించండి',
      bn: 'চেক-ইন শুরু করুন',
      mr: 'चेक-इन सुरू करा',
      gu: 'ચેક-ઇન શરૂ કરો',
      kn: 'ಚೆಕ್-ಇನ್ ಪ್ರಾರಂಭಿಸಿ',
      pa: 'ਚੈੱਕ-ਇਨ ਸ਼ੁਰੂ ਕਰੋ',
    },
    title: {
      en: 'Next Step: Start Registration',
      hi: 'अगला चरण: पंजीकरण शुरू करें',
      ta: 'அடுத்த படி: பதிவைத் தொடங்குங்கள்',
      te: 'తదుపరి దశ: నమోదు ప్రారంభించండి',
      bn: 'পরবর্তী ধাপ: নিবন্ধন শুরু করুন',
      mr: 'पुढील टप्पा: नोंदणी सुरू करा',
      gu: 'આગળનું પગલું: નોંધણી શરૂ કરો',
      kn: 'ಮುಂದಿನ ಹಂತ: ನೋಂದಣಿ ಪ್ರಾರಂಭಿಸಿ',
      pa: 'ਅਗਲਾ ਕਦਮ: ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਸ਼ੁਰੂ ਕਰੋ',
    },
    defaultGuidance: {
      en: 'Please tap the "Start Check-In" button to begin your registration.',
      hi: 'पंजीकरण शुरू करने के लिए "Start Check-In" बटन पर टैप करें।',
      ta: 'பதிவைத் தொடங்க "செக்-இன் தொடங்கவும்" பொத்தானைத் தட்டவும்.',
      te: 'నమోదును ప్రారంభించడానికి "చెక్-ఇన్ ప్రారంభించండి" బటన్‌పై నొక్కండి.',
      bn: 'নিবন্ধন শুরু করতে "চেক-ইন শুরু করুন" বোতামে আলতো চাপুন।',
      mr: 'नोंदणी सुरू करण्यासाठी "चेक-इन सुरू करा" बटणावर टॅप करा.',
      gu: 'નોંધણી શરૂ કરવા માટે "ચેક-ઇન શરૂ કરો" બટન પર ટેપ કરો.',
      kn: 'ನೋಂದಣಿ ಪ್ರಾರಂಭಿಸಲು "ಚೆಕ್-ಇನ್ ಪ್ರಾರಂಭಿಸಿ" ಬಟನ್ ಒತ್ತಿರಿ.',
      pa: 'ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਸ਼ੁਰੂ ਕਰਨ ਲਈ "ਚੈੱਕ-ਇਨ ਸ਼ੁਰੂ ਕਰੋ" ਬਟਨ ਦਬਾਓ।',
    },
    speechPrompt: {
      en: 'Welcome to MediKiosk. Please tap the Start Check-In button to begin.',
      hi: 'मेडिकियोस्क में आपका स्वागत है। पंजीकरण शुरू करने के लिए Start Check-In बटन पर टैप करें।',
      ta: 'மெடிகியோஸ்கிற்கு உங்களை வரவேற்கிறோம். தொடங்க செக்-இன் தொடங்கவும் பொத்தானைத் தட்டவும்.',
      te: 'మెడికియోస్క్‌కు స్వాగతం. ప్రారంభించడానికి చెక్-ఇన్ ప్రారంభించండి బటన్‌పై నొక్కండి.',
      bn: 'মেডিকিয়স্কে আপনাকে স্বাগত। শুরু করতে চেক-ইন শুরু করুন বোতামে চাপুন।',
      mr: 'मेडिकिओस्कमध्ये आपले स्वागत आहे. सुरू करण्यासाठी चेक-इन सुरू करा बटण दाबा.',
      gu: 'મેડિકિયોસ્ક પર આપનું સ્વાગત છે. શરૂ કરવા માટે ચેક-ઇન શરૂ કરો બટન દબાવો.',
      kn: 'ಮೆಡಿಕಿಯೋಸ್ಕ್‌ಗೆ ಸುಸ್ವಾಗತ. ಪ್ರಾರಂಭಿಸಲು ಚೆಕ್-ಇನ್ ಪ್ರಾರಂಭಿಸಿ ಬಟನ್ ಒತ್ತಿರಿ.',
      pa: 'ਮੈਡੀਕਿਓਸਕ ਵਿੱਚ ਤੁਹਾਡਾ ਸੁਆਗਤ ਹੈ। ਸ਼ੁਰੂ ਕਰਨ ਲਈ ਚੈੱਕ-ਇਨ ਸ਼ੁਰੂ ਕਰੋ ਬਟਨ ਦਬਾਓ।',
    },
  },
  2: {
    stepNumber: 2,
    actionButtonName: TRANSLATIONS.btnContinue,
    title: {
      en: 'Next Step: Basic Demographics',
      hi: 'अगला चरण: बुनियादी पहचान दर्ज करें',
      ta: 'அடுத்த படி: அடிப்படை விவரங்களை உள்ளிடவும்',
      te: 'తదుపరి దశ: ప్రాథమిక వివరాలను నమోదు చేయండి',
      bn: 'পরবর্তী ধাপ: প্রাথমিক বিবরণ লিখুন',
      mr: 'पुढील टप्पा: मूलभूत माहिती प्रविष्ट करा',
      gu: 'આગળનું પગલું: પ્રાથમિક વિગતો દાખલ કરો',
      kn: 'ಮುಂದಿನ ಹಂತ: ಮೂಲ ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ',
      pa: 'ਅਗਲਾ ਕਦਮ: ਮੂਲ ਵੇਰਵੇ ਦਰਜ ਕਰੋ',
    },
    defaultGuidance: {
      en: `Please tap "${TRANSLATIONS.btnContinue.en}" to proceed.`,
      hi: `आगे बढ़ने के लिए "${TRANSLATIONS.btnContinue.hi}" पर टैप करें।`,
      ta: `தொடர "${TRANSLATIONS.btnContinue.ta}" பொத்தானைத் தட்டவும்.`,
      te: `ముందుకు సాగడానికి "${TRANSLATIONS.btnContinue.te}" పై నొక్కండి.`,
      bn: `এগিয়ে যেতে "${TRANSLATIONS.btnContinue.bn}" বোতামে চাপুন।`,
      mr: `पुढे जाण्यासाठी "${TRANSLATIONS.btnContinue.mr}" वर टॅप करा.`,
      gu: `આગળ વધવા માટે "${TRANSLATIONS.btnContinue.gu}" પર ટેપ કરો.`,
      kn: `ಮುಂದೆ ಹೋಗಲು "${TRANSLATIONS.btnContinue.kn}" ಒತ್ತಿರಿ.`,
      pa: `ਅੱਗੇ ਵਧਣ ਲਈ "${TRANSLATIONS.btnContinue.pa}" ਦਬਾਓ।`,
    },
    speechPrompt: {
      en: `Please verify your name and tap ${TRANSLATIONS.btnContinue.en}.`,
      hi: `कृपया अपना नाम दर्ज करें और ${TRANSLATIONS.btnContinue.hi} पर टैप करें।`,
      ta: `உங்கள் பெயரை சரிபார்த்து ${TRANSLATIONS.btnContinue.ta} தட்டவும்.`,
      te: `మీ పేరు నమోదు చేసి ${TRANSLATIONS.btnContinue.te} పై నొక్కండి.`,
      bn: `আপনার নাম লিখুন এবং ${TRANSLATIONS.btnContinue.bn} চাপুন।`,
      mr: `आपले नाव प्रविष्ट करा आणि ${TRANSLATIONS.btnContinue.mr} वर टॅप करा.`,
      gu: `તમારું નામ દાખલ કરો અને ${TRANSLATIONS.btnContinue.gu} દબાવો.`,
      kn: `ನಿಮ್ಮ ಹೆಸರನ್ನು ನಮೂದಿಸಿ ಮತ್ತು ${TRANSLATIONS.btnContinue.kn} ಒತ್ತಿರಿ.`,
      pa: `ਆਪਣਾ ਨਾਮ ਦਰਜ ਕਰੋ ਅਤੇ ${TRANSLATIONS.btnContinue.pa} ਦਬਾਓ।`,
    },
    getConditionalGuidance: (patient, lang) => {
      const isNameEntered = Boolean(patient.name && patient.name.trim().length > 0);
      if (!isNameEntered) {
        const messages: Record<LanguageCode, { text: string; speech: string }> = {
          en: {
            text: `Please enter your Full Name, then tap "${TRANSLATIONS.btnContinue.en}".`,
            speech: `Please enter your name, then tap ${TRANSLATIONS.btnContinue.en} to proceed.`,
          },
          hi: {
            text: `कृपया अपना पूरा नाम दर्ज करें, फिर "${TRANSLATIONS.btnContinue.hi}" पर टैप करें।`,
            speech: `कृपया अपना नाम लिखें, फिर ${TRANSLATIONS.btnContinue.hi} बटन दबाएं।`,
          },
          ta: {
            text: `தயவுசெய்து உங்கள் முழுப் பெயரை உள்ளிட்டு, "${TRANSLATIONS.btnContinue.ta}" தட்டவும்.`,
            speech: `உங்கள் பெயரை உள்ளிட்டு ${TRANSLATIONS.btnContinue.ta} தட்டவும்.`,
          },
          te: {
            text: `దయచేసి మీ పూర్తి పేరు నమోదు చేసి, "${TRANSLATIONS.btnContinue.te}" పై నొక్కండి.`,
            speech: `మీ పేరు నమోదు చేసి ${TRANSLATIONS.btnContinue.te} నొక్కండి.`,
          },
          bn: {
            text: `অনুগ্রহ করে আপনার পুরো নাম লিখুন, তারপর "${TRANSLATIONS.btnContinue.bn}" চাপুন।`,
            speech: `আপনার নাম লিখে ${TRANSLATIONS.btnContinue.bn} চাপুন।`,
          },
          mr: {
            text: `कृपया आपले पूर्ण नाव प्रविष्ट करा, नंतर "${TRANSLATIONS.btnContinue.mr}" वर टॅप करा.`,
            speech: `आपले नाव लिहून ${TRANSLATIONS.btnContinue.mr} वर टॅप करा.`,
          },
          gu: {
            text: `કૃપા કરીને તમારું પૂરું નામ દાખલ કરો, પછી "${TRANSLATIONS.btnContinue.gu}" પર ટેપ કરો.`,
            speech: `તમારું નામ લખીને ${TRANSLATIONS.btnContinue.gu} દબાવો.`,
          },
          kn: {
            text: `ದಯವಿಟ್ಟು ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರನ್ನು ನಮೂದಿಸಿ, ನಂತರ "${TRANSLATIONS.btnContinue.kn}" ಒತ್ತಿರಿ.`,
            speech: `ನಿಮ್ಮ ಹೆಸರು ಬರೆದು ${TRANSLATIONS.btnContinue.kn} ಒತ್ತಿರಿ.`,
          },
          pa: {
            text: `ਕਿਰਪਾ ਕਰਕੇ ਆਪਣਾ ਪੂਰਾ ਨਾਮ ਦਰਜ ਕਰੋ, ਫਿਰ "${TRANSLATIONS.btnContinue.pa}" ਦਬਾਓ।`,
            speech: `ਆਪਣਾ ਨਾਮ ਲਿਖ ਕੇ ${TRANSLATIONS.btnContinue.pa} ਦਬਾਓ।`,
          },
        };
        const msg = messages[lang] || messages.en;
        return {
          guidanceText: msg.text,
          speechText: msg.speech,
          isActionReady: false,
          hint: 'Name required',
        };
      }
      const readyMessages: Record<LanguageCode, { text: string; speech: string }> = {
        en: {
          text: `Name entered. Please tap "${TRANSLATIONS.btnContinue.en}" to proceed to language selection.`,
          speech: `Please tap ${TRANSLATIONS.btnContinue.en} to proceed to language selection.`,
        },
        hi: {
          text: `नाम दर्ज हो गया। भाषा चुनने के लिए "${TRANSLATIONS.btnContinue.hi}" पर टैप करें।`,
          speech: `भाषा चुनने के लिए ${TRANSLATIONS.btnContinue.hi} पर टैप करें।`,
        },
        ta: {
          text: `பெயர் உள்ளிடப்பட்டது. மொழியைத் தேர்ந்தெடுக்க "${TRANSLATIONS.btnContinue.ta}" தட்டவும்.`,
          speech: `மொழியைத் தேர்ந்தெடுக்க ${TRANSLATIONS.btnContinue.ta} தட்டவும்.`,
        },
        te: {
          text: `పేరు నమోదైంది. భాషను ఎంచుకోవడానికి "${TRANSLATIONS.btnContinue.te}" పై నొక్కండి.`,
          speech: `భాష ఎంపిక కోసం ${TRANSLATIONS.btnContinue.te} నొక్కండి.`,
        },
        bn: {
          text: `নাম লেখা হয়েছে। ভাষা নির্বাচনের জন্য "${TRANSLATIONS.btnContinue.bn}" চাপুন।`,
          speech: `ভাষা বেছে নিতে ${TRANSLATIONS.btnContinue.bn} চাপুন।`,
        },
        mr: {
          text: `नाव प्रविष्ट केले. भाषा निवडण्यासाठी "${TRANSLATIONS.btnContinue.mr}" वर टॅप करा.`,
          speech: `भाषा निवडण्यासाठी ${TRANSLATIONS.btnContinue.mr} दाबा.`,
        },
        gu: {
          text: `નામ દાખલ થયું. ભાષા પસંદ કરવા માટે "${TRANSLATIONS.btnContinue.gu}" પર ટેપ કરો.`,
          speech: `ભાષા પસંદ કરવા માટે ${TRANSLATIONS.btnContinue.gu} દબાવો.`,
        },
        kn: {
          text: `ಹೆಸರು ನಮೂದಿಸಲಾಗಿದೆ. ಭಾಷೆಯನ್ನು ಆಯ್ಕೆ ಮಾಡಲು "${TRANSLATIONS.btnContinue.kn}" ಒತ್ತಿರಿ.`,
          speech: `ಭಾಷೆ ಆಯ್ಕೆ ಮಾಡಲು ${TRANSLATIONS.btnContinue.kn} ಒತ್ತಿರಿ.`,
        },
        pa: {
          text: `ਨਾਮ ਦਰਜ ਹੋ ਗਿਆ। ਭਾਸ਼ਾ ਚੁਣਨ ਲਈ "${TRANSLATIONS.btnContinue.pa}" ਦਬਾਓ।`,
          speech: `ਭਾਸ਼ਾ ਚੁਣਨ ਲਈ ${TRANSLATIONS.btnContinue.pa} ਦਬਾਓ।`,
        },
      };
      const msg = readyMessages[lang] || readyMessages.en;
      return {
        guidanceText: msg.text,
        speechText: msg.speech,
        isActionReady: true,
      };
    },
  },
  3: {
    stepNumber: 3,
    actionButtonName: TRANSLATIONS.btnContinue,
    title: {
      en: 'Next Step: Language Selection',
      hi: 'अगला चरण: भाषा का चयन',
      ta: 'அடுத்த படி: மொழி தேர்வு',
      te: 'తదుపరి దశ: భాష ఎంపిక',
      bn: 'পরবর্তী ধাপ: ভাষা নির্বাচন',
      mr: 'पुढील टप्पा: भाषा निवड',
      gu: 'આગળનું પગલું: ભાષા પસંદગી',
      kn: 'ಮುಂದಿನ ಹಂತ: ಭಾಷೆ ಆಯ್ಕೆ',
      pa: 'ਅਗਲਾ ਕਦਮ: ਭਾਸ਼ਾ ਦੀ ਚੋਣ',
    },
    defaultGuidance: {
      en: `Select your preferred language card above, then tap "${TRANSLATIONS.btnContinue.en}" to proceed.`,
      hi: `ऊपर अपनी पसंदीदा भाषा कार्ड चुनें, फिर आगे बढ़ने के लिए "${TRANSLATIONS.btnContinue.hi}" पर टैप करें।`,
      ta: `உங்கள் விருப்ப மொழியைத் தேர்ந்தெடுத்து, தொடர "${TRANSLATIONS.btnContinue.ta}" தட்டவும்.`,
      te: `మీకు అనుకూలమైన భాషను ఎంచుకుని, ముందుకు సాగడానికి "${TRANSLATIONS.btnContinue.te}" నొక్కండి.`,
      bn: `আপনার পছন্দের ভাষা নির্বাচন করুন এবং এগিয়ে যেতে "${TRANSLATIONS.btnContinue.bn}" চাপুন।`,
      mr: `आपली पसंतीची भाषा निवडा आणि पुढे जाण्यासाठी "${TRANSLATIONS.btnContinue.mr}" वर टॅप करा.`,
      gu: `તમારી પસંદગીની ભાષા પસંદ કરો અને આગળ વધવા "${TRANSLATIONS.btnContinue.gu}" પર ટેપ કરો.`,
      kn: `ನಿಮ್ಮ ಆದ್ಯತೆಯ ಭಾಷೆಯನ್ನು ಆರಿಸಿ, ನಂತರ "${TRANSLATIONS.btnContinue.kn}" ಒತ್ತಿರಿ.`,
      pa: `ਆਪਣੀ ਪਸੰਦੀਦਾ ਭਾਸ਼ਾ ਚੁਣੋ ਅਤੇ ਅੱਗੇ ਵਧਣ ਲਈ "${TRANSLATIONS.btnContinue.pa}" ਦਬਾਓ।`,
    },
    speechPrompt: {
      en: `Please select your language and tap ${TRANSLATIONS.btnContinue.en}.`,
      hi: `अपनी पसंदीदा भाषा चुनें और ${TRANSLATIONS.btnContinue.hi} पर टैप करें।`,
      ta: `உங்கள் மொழியைத் தேர்ந்தெடுத்து ${TRANSLATIONS.btnContinue.ta} தட்டவும்.`,
      te: `మీ భాషను ఎంచుకుని ${TRANSLATIONS.btnContinue.te} నొక్కండి.`,
      bn: `আপনার ভাষা বেছে নিয়ে ${TRANSLATIONS.btnContinue.bn} চাপুন।`,
      mr: `आपली भाषा निवडा आणि ${TRANSLATIONS.btnContinue.mr} दाबा.`,
      gu: `તમારી ભાષા પસંદ કરો અને ${TRANSLATIONS.btnContinue.gu} દબાવો.`,
      kn: `ನಿಮ್ಮ ಭಾಷೆ ಆರಿಸಿ ${TRANSLATIONS.btnContinue.kn} ಒತ್ತಿರಿ.`,
      pa: `ਆਪਣੀ ਭਾਸ਼ਾ ਚੁਣੋ ਅਤੇ ${TRANSLATIONS.btnContinue.pa} ਦਬਾਓ।`,
    },
  },
  4: {
    stepNumber: 4,
    actionButtonName: TRANSLATIONS.btnContinue,
    title: {
      en: 'Next Step: Consent & Department',
      hi: 'अगला चरण: सहमति एवं ओपीडी विभाग',
      ta: 'அடுத்த படி: சம்மதம் மற்றும் துறை',
      te: 'తదుపరి దశ: సమ్మతి మరియు విభాగం',
      bn: 'পরবর্তী ধাপ: সম্মতি ও বিভাগ',
      mr: 'पुढील टप्पा: संमती आणि विभाग',
      gu: 'આગળનું પગલું: સંમતિ અને વિભાગ',
      kn: 'ಮುಂದಿನ ಹಂತ: ಸಮ್ಮತಿ ಮತ್ತು ಇಲಾಖೆ',
      pa: 'ਅਗਲਾ ਕਦਮ: ਸਹਿਮਤੀ ਅਤੇ ਵਿਭਾਗ',
    },
    defaultGuidance: {
      en: `Review OPD consent, select your department, then tap "${TRANSLATIONS.btnContinue.en}" to proceed.`,
      hi: `सहमति विवरण पढ़ें, अपना विभाग चुनें और "${TRANSLATIONS.btnContinue.hi}" पर टैप करें।`,
      ta: `சம்மதத்தை மதிப்பாய்வு செய்து, துறையைத் தேர்ந்தெடுத்து "${TRANSLATIONS.btnContinue.ta}" தட்டவும்.`,
      te: `సమ్మతిని సమీక్షించి, విభాగాన్ని ఎంచుకుని "${TRANSLATIONS.btnContinue.te}" నొక్కండి.`,
      bn: `সম্মতি পর্যালোচনা করুন, বিভাগ বেছে নিন এবং "${TRANSLATIONS.btnContinue.bn}" চাপুন।`,
      mr: `संमती तपासा, विभाग निवडा आणि "${TRANSLATIONS.btnContinue.mr}" वर टॅप करा.`,
      gu: `સંમતિ ચકાસો, વિભાગ પસંદ કરો અને "${TRANSLATIONS.btnContinue.gu}" પર ટેપ કરો.`,
      kn: `ಸಮ್ಮತಿಯನ್ನು ಪರಿಶೀಲಿಸಿ, ವಿಭಾಗವನ್ನು ಆರಿಸಿ ಮತ್ತು "${TRANSLATIONS.btnContinue.kn}" ಒತ್ತಿರಿ.`,
      pa: `ਸਹਿਮਤੀ ਦੀ ਜਾਂਚ ਕਰੋ, ਵਿਭਾਗ ਚੁਣੋ ਅਤੇ "${TRANSLATIONS.btnContinue.pa}" ਦਬਾਓ।`,
    },
    speechPrompt: {
      en: `Please grant consent and select department, then tap ${TRANSLATIONS.btnContinue.en}.`,
      hi: `कृपया सहमति दें, विभाग चुनें और ${TRANSLATIONS.btnContinue.hi} पर टैप करें।`,
      ta: `சம்மதம் அளித்து, துறையைத் தேர்ந்தெடுத்து ${TRANSLATIONS.btnContinue.ta} தட்டவும்.`,
      te: `సమ్మతి తెలిపి, విభాగాన్ని ఎంచుకుని ${TRANSLATIONS.btnContinue.te} నొక్కండి.`,
      bn: `সম্মতি দিন, বিভাগ নির্বাচন করুন এবং ${TRANSLATIONS.btnContinue.bn} চাপুন।`,
      mr: `कृपया संमती द्या, विभाग निवडा आणि ${TRANSLATIONS.btnContinue.mr} दाबा.`,
      gu: `કૃપા કરીને સંમતિ આપો, વિભાગ પસંદ કરો અને ${TRANSLATIONS.btnContinue.gu} દબાવો.`,
      kn: `ದಯವಿಟ್ಟು ಸಮ್ಮತಿ ನೀಡಿ, ವಿಭಾಗವನ್ನು ಆರಿಸಿ ${TRANSLATIONS.btnContinue.kn} ಒತ್ತಿರಿ.`,
      pa: `ਕਿਰਪਾ ਕਰਕੇ ਸਹਿਮਤੀ ਦਿਓ, ਵਿਭਾਗ ਚੁਣੋ ਅਤੇ ${TRANSLATIONS.btnContinue.pa} ਦਬਾਓ।`,
    },
    getConditionalGuidance: (patient, lang) => {
      if (!patient.consentGranted) {
        const messages: Record<LanguageCode, { text: string; speech: string }> = {
          en: {
            text: `Please accept the consent terms and choose your department before tapping "${TRANSLATIONS.btnContinue.en}".`,
            speech: `Please grant consent to enable ${TRANSLATIONS.btnContinue.en}.`,
          },
          hi: {
            text: `कृपया आगे बढ़ने के लिए सहमति दें और अपना विभाग चुनें, फिर "${TRANSLATIONS.btnContinue.hi}" पर टैप करें।`,
            speech: `कृपया आगे बढ़ने के लिए सहमति दें, फिर ${TRANSLATIONS.btnContinue.hi} पर टैप करें।`,
          },
          ta: {
            text: `தயவுசெய்து சம்மதம் அளித்து துறையைத் தேர்ந்தெடுக்கவும், பிறகு "${TRANSLATIONS.btnContinue.ta}" தட்டவும்.`,
            speech: `தயவுசெய்து சம்மதம் அளித்து ${TRANSLATIONS.btnContinue.ta} தட்டவும்.`,
          },
          te: {
            text: `దయచేసి సమ్మతి తెలిపి విభాగాన్ని ఎంచుకోండి, తర్వాత "${TRANSLATIONS.btnContinue.te}" నొక్కండి.`,
            speech: `దయచేసి సమ్మతి తెలిపి ${TRANSLATIONS.btnContinue.te} నొక్కండి.`,
          },
          bn: {
            text: `অনুগ্রহ করে সম্মতি প্রদান করুন এবং বিভাগ নির্বাচন করুন, তারপর "${TRANSLATIONS.btnContinue.bn}" চাপুন।`,
            speech: `অনুগ্রহ করে সম্মতি দিয়ে ${TRANSLATIONS.btnContinue.bn} চাপুন।`,
          },
          mr: {
            text: `कृपया संमती द्या आणि विभाग निवडा, नंतर "${TRANSLATIONS.btnContinue.mr}" वर टॅप करा.`,
            speech: `कृपया संमती देऊन ${TRANSLATIONS.btnContinue.mr} दाबा.`,
          },
          gu: {
            text: `કૃપા કરીને સંમતિ આપો અને વિભાગ પસંદ કરો, પછી "${TRANSLATIONS.btnContinue.gu}" પર ટેપ કરો.`,
            speech: `કૃપા કરીને સંમતિ આપીને ${TRANSLATIONS.btnContinue.gu} દબાવો.`,
          },
          kn: {
            text: `ದಯವಿಟ್ಟು ಸಮ್ಮತಿ ನೀಡಿ ಮತ್ತು ವಿಭಾಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ, ನಂತರ "${TRANSLATIONS.btnContinue.kn}" ಒತ್ತಿರಿ.`,
            speech: `ದಯವಿಟ್ಟು ಸಮ್ಮತಿ ನೀಡಿ ${TRANSLATIONS.btnContinue.kn} ಒತ್ತಿರಿ.`,
          },
          pa: {
            text: `ਕਿਰਪਾ ਕਰਕੇ ਸਹਿਮਤੀ ਦਿਓ ਅਤੇ ਵਿਭਾਗ ਚੁਣੋ, ਫਿਰ "${TRANSLATIONS.btnContinue.pa}" ਦਬਾਓ।`,
            speech: `ਕਿਰਪਾ ਕਰਕੇ ਸਹਿਮਤੀ ਦੇ ਕੇ ${TRANSLATIONS.btnContinue.pa} ਦਬਾਓ।`,
          },
        };
        const msg = messages[lang] || messages.en;
        return {
          guidanceText: msg.text,
          speechText: msg.speech,
          isActionReady: false,
          hint: 'Consent required',
        };
      }
      const readyMessages: Record<LanguageCode, { text: string; speech: string }> = {
        en: {
          text: `Consent confirmed. Tap "${TRANSLATIONS.btnContinue.en}" to proceed to medical history & documents.`,
          speech: `Consent confirmed. Tap ${TRANSLATIONS.btnContinue.en} to proceed.`,
        },
        hi: {
          text: `सहमति दर्ज हो गई। मेडिकल रिकॉर्ड के लिए "${TRANSLATIONS.btnContinue.hi}" पर टैप करें।`,
          speech: `सहमति दर्ज हो गई। ${TRANSLATIONS.btnContinue.hi} पर टैप करें।`,
        },
        ta: {
          text: `சம்மதம் பெறப்பட்டது. மருத்துவ பதிவுகளுக்குச் செல்ல "${TRANSLATIONS.btnContinue.ta}" தட்டவும்.`,
          speech: `சம்மதம் பெறப்பட்டது. ${TRANSLATIONS.btnContinue.ta} தட்டவும்.`,
        },
        te: {
          text: `సమ్మతి ధృవీకరించబడింది. వైద్య రికಾರ್డులకు వెళ్ళడానికి "${TRANSLATIONS.btnContinue.te}" నొక్కండి.`,
          speech: `సమ్మతి ధృవీకరించబడింది. ${TRANSLATIONS.btnContinue.te} నొక్కండి.`,
        },
        bn: {
          text: `সম্মতি নিশ্চিত হয়েছে। চিকিৎসা তথ্যের জন্য "${TRANSLATIONS.btnContinue.bn}" চাপুন।`,
          speech: `সম্মতি নিশ্চিত হয়েছে। ${TRANSLATIONS.btnContinue.bn} চাপুন।`,
        },
        mr: {
          text: `संमती निश्चित झाली. वैद्यकीय नोंदींसाठी "${TRANSLATIONS.btnContinue.mr}" वर टॅप करा.`,
          speech: `संमती निश्चित झाली. ${TRANSLATIONS.btnContinue.mr} दाबा.`,
        },
        gu: {
          text: `સંમતિ પુષ્ટિ થઈ. મેડિકલ રેકોર્ડ માટે "${TRANSLATIONS.btnContinue.gu}" પર ટેપ કરો.`,
          speech: `સંમતિ પુષ્ટિ થઈ. ${TRANSLATIONS.btnContinue.gu} દબાવો.`,
        },
        kn: {
          text: `ಸಮ್ಮತಿ ದೃಢೀಕರಿಸಲಾಗಿದೆ. ವೈದ್ಯಕೀಯ ದಾಖಲೆಗಳಿಗಾಗಿ "${TRANSLATIONS.btnContinue.kn}" ಒತ್ತಿರಿ.`,
          speech: `ಸಮ್ಮತಿ ದೃಢೀಕರಿಸಲಾಗಿದೆ. ${TRANSLATIONS.btnContinue.kn} ಒತ್ತಿರಿ.`,
        },
        pa: {
          text: `ਸਹਿਮਤੀ ਦੀ ਪੁਸ਼ਟੀ ਹੋਈ। ਮੈਡੀਕਲ ਰਿਕਾਰਡ ਲਈ "${TRANSLATIONS.btnContinue.pa}" ਦਬਾਓ।`,
          speech: `ਸਹਿਮਤੀ ਦੀ ਪੁਸ਼ਟੀ ਹੋਈ। ${TRANSLATIONS.btnContinue.pa} ਦਬਾਓ।`,
        },
      };
      const rMsg = readyMessages[lang] || readyMessages.en;
      return {
        guidanceText: rMsg.text,
        speechText: rMsg.speech,
        isActionReady: true,
      };
    },
  },
  5: {
    stepNumber: 5,
    actionButtonName: TRANSLATIONS.btnStartQuestions,
    title: {
      en: 'Next Step: Document Scan or AI Questions',
      hi: 'अगला चरण: दस्तावेज स्कैन या बातचीत',
      ta: 'அடுத்த படி: ஆவண ஸ்கேன் அல்லது கேள்விகள்',
      te: 'తదుపరి దశ: డాక్యుమెంట్ స్కాన్ లేదా ప్రశ్నలు',
      bn: 'পরবর্তী ধাপ: নথি স্ক্যান বা প্রশ্নাবলি',
      mr: 'पुढील टप्पा: कागदपत्रे किंवा प्रश्नोत्तरे',
      gu: 'આગળનું પગલું: દસ્તાવેજ અથવા પ્રશ્નોત્તરી',
      kn: 'ಮುಂದಿನ ಹಂತ: ದಾಖಲೆ ಅಥವಾ ಪ್ರಶ್ನೋತ್ತರ',
      pa: 'ਅਗਲਾ ਕਦਮ: ਦਸਤਾਵੇਜ਼ ਜਾਂ ਸਵਾਲ-ਜਵਾਬ',
    },
    defaultGuidance: {
      en: `Upload your medical papers or tap "${TRANSLATIONS.btnStartQuestions.en}" to begin symptom intake. You may also tap "${TRANSLATIONS.btnSkipReport.en}" if you have no old records.`,
      hi: `अपने मेडिकल पर्चे अपलोड करें या बातचीत शुरू करने के लिए "${TRANSLATIONS.btnStartQuestions.hi}" पर टैप करें। पुराने पर्चे न होने पर "${TRANSLATIONS.btnSkipReport.hi}" भी कर सकते हैं।`,
      ta: `மருத்துவ ஆவணங்களைப் பதிவேற்றவும் அல்லது தொடங்க "${TRANSLATIONS.btnStartQuestions.ta}" தட்டவும். பழைய ஆவணங்கள் இல்லையென்றால் "${TRANSLATIONS.btnSkipReport.ta}" தட்டலாம்.`,
      te: `వైద్య పత్రాలను అప్‌లోడ్ చేయండి లేదా ప్రారంభించడానికి "${TRANSLATIONS.btnStartQuestions.te}" నొక్కండి. పాత రికార్డులు లేకపోతే "${TRANSLATIONS.btnSkipReport.te}" కూడా చేయవచ్చు.`,
      bn: `আপনার চিকিৎসা নথি আপলোড করুন অথবা শুরু করতে "${TRANSLATIONS.btnStartQuestions.bn}" চাপুন। পুরনো কাগজ না থাকলে "${TRANSLATIONS.btnSkipReport.bn}" করতে পারেন।`,
      mr: `वैद्यकीय कागदपत्रे अपलोड करा किंवा सुरू करण्यासाठी "${TRANSLATIONS.btnStartQuestions.mr}" वर टॅप करा. जुनी कागदपत्रे नसल्यास "${TRANSLATIONS.btnSkipReport.mr}" करू शकता.`,
      gu: `મેડિકલ દસ્તાવેજો અપલોડ કરો અથવા શરૂ કરવા માટે "${TRANSLATIONS.btnStartQuestions.gu}" ટેપ કરો. જૂના રેકોર્ડ ન હોય તો "${TRANSLATIONS.btnSkipReport.gu}" પણ કરી શકો છો.`,
      kn: `ವೈದ್ಯಕೀಯ ದಾಖಲೆಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಅಥವಾ "${TRANSLATIONS.btnStartQuestions.kn}" ಒತ್ತಿರಿ. ಹಳೆಯ ದಾಖಲೆಗಳಿಲ್ಲದಿದ್ದರೆ "${TRANSLATIONS.btnSkipReport.kn}" ಮಾಡಬಹುದು.`,
      pa: `ਮੈਡੀਕਲ ਦਸਤਾਵੇਜ਼ ਅਪਲੋਡ ਕਰੋ ਜਾਂ ਸ਼ੁਰੂ ਕਰਨ ਲਈ "${TRANSLATIONS.btnStartQuestions.pa}" ਦਬਾਓ। ਪੁਰਾਣੇ ਰਿਕਾਰਡ ਨਾ ਹੋਣ 'ਤੇ "${TRANSLATIONS.btnSkipReport.pa}" ਵੀ ਕਰ ਸਕਦੇ ਹੋ।`,
    },
    speechPrompt: {
      en: `Upload your medical documents or tap ${TRANSLATIONS.btnStartQuestions.en} to describe your symptoms.`,
      hi: `अपने पुराने पर्चे अपलोड करें या लक्षण बताने के लिए ${TRANSLATIONS.btnStartQuestions.hi} पर टैप करें।`,
      ta: `ஆவணங்களைப் பதிவேற்றவும் அல்லது ${TRANSLATIONS.btnStartQuestions.ta} தட்டவும்.`,
      te: `పత్రాలను అప్‌లోడ్ చేయండి లేదా ${TRANSLATIONS.btnStartQuestions.te} నొక్కండి.`,
      bn: `নথি আপলোড করুন অথবা ${TRANSLATIONS.btnStartQuestions.bn} চাপুন।`,
      mr: `कागदपत्रे अपलोड करा किंवा ${TRANSLATIONS.btnStartQuestions.mr} दाबा.`,
      gu: `દસ્તાવેજો અપલોડ કરો અથવા ${TRANSLATIONS.btnStartQuestions.gu} દબાવો.`,
      kn: `ದಾಖಲೆಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಅಥವಾ ${TRANSLATIONS.btnStartQuestions.kn} ಒತ್ತಿರಿ.`,
      pa: `ਦਸਤਾਵੇਜ਼ ਅਪਲੋਡ ਕਰੋ ਜਾਂ ${TRANSLATIONS.btnStartQuestions.pa} ਦਬਾਓ।`,
    },
    getConditionalGuidance: (patient, lang, options) => {
      if (options?.isDocUploaded) {
        const uploadedMessages: Record<LanguageCode, { text: string; speech: string }> = {
          en: {
            text: `Medical document uploaded. Tap "${TRANSLATIONS.btnStartQuestions.en}" to begin symptom questions.`,
            speech: `Medical document uploaded. Tap ${TRANSLATIONS.btnStartQuestions.en} to begin symptom questions.`,
          },
          hi: {
            text: `मेडिकल पर्चा अपलोड हो गया। बातचीत शुरू करने के लिए "${TRANSLATIONS.btnStartQuestions.hi}" पर टैप करें।`,
            speech: `मेडिकल पर्चा अपलोड हो गया। बातचीत शुरू करने के लिए ${TRANSLATIONS.btnStartQuestions.hi} पर टैप करें।`,
          },
          ta: {
            text: `மருத்துவ ஆவணம் பதிவேற்றப்பட்டது. தொடங்க "${TRANSLATIONS.btnStartQuestions.ta}" தட்டவும்.`,
            speech: `மருத்துவ ஆவணம் பதிவேற்றப்பட்டது. தொடங்க ${TRANSLATIONS.btnStartQuestions.ta} தட்டவும்.`,
          },
          te: {
            text: `వైద్య పత్రం అప్‌లోడ్ చేయబడింది. ప్రారంభించడానికి "${TRANSLATIONS.btnStartQuestions.te}" నొక్కండి.`,
            speech: `వైద్య పత్రం అప్‌లోడ్ చేయబడింది. ప్రారంభించడానికి ${TRANSLATIONS.btnStartQuestions.te} నొక్కండి.`,
          },
          bn: {
            text: `চিকিৎসা নথি আপলোড হয়েছে। শুরু করতে "${TRANSLATIONS.btnStartQuestions.bn}" চাপুন।`,
            speech: `চিকিৎসা নথি আপলোড হয়েছে। শুরু করতে ${TRANSLATIONS.btnStartQuestions.bn} চাপুন।`,
          },
          mr: {
            text: `वैद्यकीय कागदपत्र अपलोड झाले. सुरू करण्यासाठी "${TRANSLATIONS.btnStartQuestions.mr}" वर टॅप करा.`,
            speech: `वैद्यकीय कागदपत्र अपलोड झाले. सुरू करण्यासाठी ${TRANSLATIONS.btnStartQuestions.mr} दाबा.`,
          },
          gu: {
            text: `મેડિકલ દસ્તાવેજ અપલોડ થયો. શરૂ કરવા માટે "${TRANSLATIONS.btnStartQuestions.gu}" પર ટેપ કરો.`,
            speech: `મેડિકલ દસ્તાવેજ અપલોડ થયો. શરૂ કરવા માટે ${TRANSLATIONS.btnStartQuestions.gu} દબાવો.`,
          },
          kn: {
            text: `ವೈದ್ಯಕೀಯ ದಾಖಲೆ ಅಪ್‌ಲೋಡ್ ಆಗಿದೆ. ಪ್ರಾರಂಭಿಸಲು "${TRANSLATIONS.btnStartQuestions.kn}" ಒತ್ತಿರಿ.`,
            speech: `ವೈದ್ಯಕೀಯ ದಾಖಲೆ ಅಪ್‌ಲೋಡ್ ಆಗಿದೆ. ಪ್ರಾರಂಭಿಸಲು ${TRANSLATIONS.btnStartQuestions.kn} ಒತ್ತಿರಿ.`,
          },
          pa: {
            text: `ਮੈਡੀਕਲ ਦਸਤਾਵੇਜ਼ ਅਪਲੋਡ ਹੋ ਗਿਆ। ਸ਼ੁਰੂ ਕਰਨ ਲਈ "${TRANSLATIONS.btnStartQuestions.pa}" ਦਬਾਓ।`,
            speech: `ਮੈਡੀਕਲ ਦਸਤਾਵੇਜ਼ ਅਪਲੋਡ ਹੋ ਗਿਆ। ਸ਼ੁਰੂ ਕਰਨ ਲਈ ${TRANSLATIONS.btnStartQuestions.pa} ਦਬਾਓ।`,
          },
        };
        const uMsg = uploadedMessages[lang] || uploadedMessages.en;
        return {
          guidanceText: uMsg.text,
          speechText: uMsg.speech,
          isActionReady: true,
        };
      }
      const guidance = STEP_GUIDANCE_CONFIGS[5].defaultGuidance[lang] || STEP_GUIDANCE_CONFIGS[5].defaultGuidance.en;
      const speech = STEP_GUIDANCE_CONFIGS[5].speechPrompt[lang] || STEP_GUIDANCE_CONFIGS[5].speechPrompt.en;
      return {
        guidanceText: guidance,
        speechText: speech,
        isActionReady: true,
      };
    },
  },
  6: {
    stepNumber: 6,
    actionButtonName: TRANSLATIONS.btnReviewAnswers,
    title: {
      en: 'Next Step: Symptom Interview',
      hi: 'अगला चरण: लक्षणों की बातचीत',
      ta: 'அடுத்த படி: அறிகுறிகள் பற்றிய உரையாடல்',
      te: 'తదుపరి దశ: లక్షణాల సంభాషణ',
      bn: 'পরবর্তী ধাপ: লক্ষণ সংক্রান্ত সাক্ষাৎকার',
      mr: 'पुढील टप्पा: लक्षणांची माहिती',
      gu: 'આગળનું પગલું: લક્ષણોની પ્રશ્નોત્તરી',
      kn: 'ಮುಂದಿನ ಹಂತ: ರೋಗಲಕ್ಷಣಗಳ ಸಂಭಾಷಣೆ',
      pa: 'ਅਗਲਾ ਕਦਮ: ਲੱਛਣਾਂ ਦੀ ਗੱਲਬਾਤ',
    },
    defaultGuidance: {
      en: `Answer the clinical questions on screen, then tap "${TRANSLATIONS.btnReviewAnswers.en}" to verify your intake summary.`,
      hi: `स्क्रीन पर आ रहे सवालों के जवाब दें, फिर अपनी जानकारी जांचने के लिए "${TRANSLATIONS.btnReviewAnswers.hi}" पर टैप करें।`,
      ta: `கேள்விகளுக்குப் பதிலளித்து, விவரங்களை சரிபார்க்க "${TRANSLATIONS.btnReviewAnswers.ta}" தட்டவும்.`,
      te: `ప్రశ్నలకు సమాధానమిచ్చి, వివరాలను సమీక్షించడానికి "${TRANSLATIONS.btnReviewAnswers.te}" నొక్కండి.`,
      bn: `প্রশ্নের উত্তর দিন এবং তথ্য যাচাই করতে "${TRANSLATIONS.btnReviewAnswers.bn}" চাপুন।`,
      mr: `प्रश्नांची उत्तरे द्या आणि माहिती तपासण्यासाठी "${TRANSLATIONS.btnReviewAnswers.mr}" वर टॅप करा.`,
      gu: `પ્રશ્નોના ઉત્તર આપો અને વિગતો ચકાસવા માટે "${TRANSLATIONS.btnReviewAnswers.gu}" પર ટેપ કરો.`,
      kn: `ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿ, ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಲು "${TRANSLATIONS.btnReviewAnswers.kn}" ಒತ್ತಿರಿ.`,
      pa: `ਸਵਾਲਾਂ ਦੇ ਜਵਾਬ ਦਿਓ ਅਤੇ ਵੇਰਵੇ ਜਾਂਚਣ ਲਈ "${TRANSLATIONS.btnReviewAnswers.pa}" ਦਬਾਓ।`,
    },
    speechPrompt: {
      en: `Answer the questions and tap ${TRANSLATIONS.btnReviewAnswers.en} when you are ready.`,
      hi: `सवालों के जवाब दें और तैयार होने पर ${TRANSLATIONS.btnReviewAnswers.hi} पर टैप करें।`,
      ta: `பதிலளித்த பிறகு ${TRANSLATIONS.btnReviewAnswers.ta} தட்டவும்.`,
      te: `సమాధానాలు ఇచ్చిన తర్వాత ${TRANSLATIONS.btnReviewAnswers.te} నొక్కండి.`,
      bn: `উত্তর দেওয়ার পর ${TRANSLATIONS.btnReviewAnswers.bn} চাপুন।`,
      mr: `उत्तरे दिल्यावर ${TRANSLATIONS.btnReviewAnswers.mr} दाबा.`,
      gu: `જવાબો આપ્યા પછી ${TRANSLATIONS.btnReviewAnswers.gu} દબાવો.`,
      kn: `ಉತ್ತರಿಸಿದ ನಂತರ ${TRANSLATIONS.btnReviewAnswers.kn} ಒತ್ತಿರಿ.`,
      pa: `ਜਵਾਬ ਦੇਣ ਤੋਂ ਬਾਅਦ ${TRANSLATIONS.btnReviewAnswers.pa} ਦਬਾਓ।`,
    },
  },
  7: {
    stepNumber: 7,
    actionButtonName: TRANSLATIONS.btnSubmitDoctor,
    title: {
      en: 'Next Step: Review & Confirm',
      hi: 'अगला चरण: विवरण जांचें एवं सबमिट करें',
      ta: 'அடுத்த படி: சரிபார்த்து சமர்ப்பிக்கவும்',
      te: 'తదుపరి దశ: సమీక్షించి సమర్పించండి',
      bn: 'পরবর্তী ধাপ: পর্যালোচনা ও জমা দিন',
      mr: 'पुढील टप्पा: तपासा आणि सबमिट करा',
      gu: 'આગળનું પગલું: ચકાસો અને સબમિટ કરો',
      kn: 'ಮುಂದಿನ ಹಂತ: ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಸಲ್ಲಿಸಿ',
      pa: 'ਅਗਲਾ ਕਦਮ: ਜਾਂਚ ਕਰੋ ਅਤੇ ਜਮ੍ਹਾਂ ਕਰੋ',
    },
    defaultGuidance: {
      en: `Please verify your check-in summary, then tap "${TRANSLATIONS.btnSubmitDoctor.en}" to send records to consultation screen.`,
      hi: `कृपया अपने विवरण की जांच करें, फिर डॉक्टर को भेजने के लिए "${TRANSLATIONS.btnSubmitDoctor.hi}" पर टैप करें।`,
      ta: `உங்கள் தகவல்களை சரிபார்த்து, மருத்துவருக்கு அனுப்ப "${TRANSLATIONS.btnSubmitDoctor.ta}" தட்டவும்.`,
      te: `మీ సమాచారాన్ని ధృవీకరించి, వైద్యుడికి పంపడానికి "${TRANSLATIONS.btnSubmitDoctor.te}" నొక్కండి.`,
      bn: `আপনার তথ্য যাচাই করুন এবং চিকিৎসকের কাছে পাঠাতে "${TRANSLATIONS.btnSubmitDoctor.bn}" চাপুন।`,
      mr: `आपली माहिती तपासा आणि डॉक्टरांकडे पाठवण्यासाठी "${TRANSLATIONS.btnSubmitDoctor.mr}" वर टॅप करा.`,
      gu: `તમારી વિગતો ચકાસો અને ડૉક્ટરને મોકલવા માટે "${TRANSLATIONS.btnSubmitDoctor.gu}" પર ટેપ કરો.`,
      kn: `ನಿಮ್ಮ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ, ವೈದ್ಯರಿಗೆ ಕಳುಹಿಸಲು "${TRANSLATIONS.btnSubmitDoctor.kn}" ಒತ್ತಿರಿ.`,
      pa: `ਆਪਣੀ ਜਾਣਕਾਰੀ ਦੀ ਜਾਂਚ ਕਰੋ ਅਤੇ ਡਾਕਟਰ ਕੋਲ ਭੇਜਣ ਲਈ "${TRANSLATIONS.btnSubmitDoctor.pa}" ਦਬਾਓ।`,
    },
    speechPrompt: {
      en: `Please check your information and tap ${TRANSLATIONS.btnSubmitDoctor.en}.`,
      hi: `कृपया अपने विवरण की जांच करें और ${TRANSLATIONS.btnSubmitDoctor.hi} पर टैप करें।`,
      ta: `விவரங்களை சரிபார்த்து ${TRANSLATIONS.btnSubmitDoctor.ta} தட்டவும்.`,
      te: `వివరాలు సరిచూసుకుని ${TRANSLATIONS.btnSubmitDoctor.te} నొక్కండి.`,
      bn: `তথ্য যাচাই করে ${TRANSLATIONS.btnSubmitDoctor.bn} চাপুন।`,
      mr: `माहिती तपासून ${TRANSLATIONS.btnSubmitDoctor.mr} दाबा.`,
      gu: `વિગતો ચકાસીને ${TRANSLATIONS.btnSubmitDoctor.gu} દબાવો.`,
      kn: `ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ${TRANSLATIONS.btnSubmitDoctor.kn} ಒತ್ತಿರಿ.`,
      pa: `ਜਾਣਕਾਰੀ ਜਾਂਚ ਕੇ ${TRANSLATIONS.btnSubmitDoctor.pa} ਦਬਾਓ।`,
    },
  },
  8: {
    stepNumber: 8,
    actionButtonName: {
      en: 'Please Wait',
      hi: 'प्रतीक्षा करें',
      ta: 'காத்திருக்கவும்',
      te: 'వేచి ఉండండి',
      bn: 'অপেক্ষা করুন',
      mr: 'प्रतीक्षा करा',
      gu: 'રાહ જુઓ',
      kn: 'ದಯವಿಟ್ಟು ಕಾಯಿರಿ',
      pa: 'ਉਡੀਕ ਕਰੋ',
    },
    title: {
      en: 'Submitting Records to Doctor',
      hi: 'जानकारी डॉक्टर को भेजी जा रही है',
      ta: 'தகவல்கள் மருத்துவருக்கு அனுப்பப்படுகின்றன',
      te: 'సమాచారం వైద్యుడికి పంపబడుతోంది',
      bn: 'তথ্য চিকিৎসকের কাছে পাঠানো হচ্ছে',
      mr: 'माहिती डॉक्टरांकडे पाठवली जात आहे',
      gu: 'વિગતો ડૉક્ટર પાસે મોકલાઈ રહી છે',
      kn: 'ಮಾಹಿತಿಯನ್ನು ವೈದ್ಯರಿಗೆ ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ',
      pa: 'ਜਾਣਕਾਰੀ ਡਾਕਟਰ ਕੋਲ ਭੇਜੀ ਜਾ ਰਹੀ ਹੈ',
    },
    defaultGuidance: {
      en: 'Please wait a moment while your records are securely synchronized with the OPD queue.',
      hi: 'कृपया कुछ सेकंड प्रतीक्षा करें, आपकी जानकारी डॉक्टर की स्क्रीन पर भेजी जा रही है।',
      ta: 'தயவுசெய்து சிறிது நேரம் காத்திருக்கவும்.',
      te: 'దయచేసి కొద్దిసేపు వేచి ఉండండి.',
      bn: 'অনুগ্রহ করে কিছুক্ষণ অপেক্ষা করুন।',
      mr: 'कृपया थोडा वेळ थांबा.',
      gu: 'કૃપા કરીને થોડી ક્ષણો રાહ જુઓ.',
      kn: 'ದಯವಿಟ್ಟು ಸ್ವಲ್ಪ ಸಮಯ ಕಾಯಿರಿ.',
      pa: 'ਕਿਰਪਾ ਕਰਕੇ ਥੋੜ੍ਹੀ ਦੇਰ ਉਡੀਕ ਕਰੋ।',
    },
    speechPrompt: {
      en: 'Submitting your details. Please wait a moment.',
      hi: 'जानकारी डॉक्टर को भेजी जा रही है। कृपया प्रतीक्षा करें।',
      ta: 'தகவல்கள் அனுப்பப்படுகின்றன. காத்திருக்கவும்.',
      te: 'సమాచారం పంపబడుతోంది. వేచి ఉండండి.',
      bn: 'তথ্য পাঠানো হচ্ছে। অপেক্ষা করুন।',
      mr: 'माहिती पाठवली जात आहे. थांबा.',
      gu: 'વિગતો મોकલાઈ રહી છે. રાહ જુઓ.',
      kn: 'ಮಾಹಿತಿ ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ. ಕಾಯಿರಿ.',
      pa: 'ਜਾਣਕਾਰੀ ਭੇਜੀ ਜਾ ਰਹੀ ਹੈ। ਉਡੀਕ ਕਰੋ।',
    },
  },
  9: {
    stepNumber: 9,
    actionButtonName: {
      en: 'Open Doctor Station',
      hi: 'डॉक्टर स्टेशन खोलें',
      ta: 'மருத்துவர் திரையைத் திறக்கவும்',
      te: 'డాక్టర్ స్టేషన్‌ను తెరవండి',
      bn: 'ডাক্তার স্টেশন খুলুন',
      mr: 'डॉक्टर स्टेशन उघडा',
      gu: 'ડૉક્ટર સ્ટેશન ખોલો',
      kn: 'ವೈದ್ಯರ ನಿಲ್ದಾಣ ತೆರೆಯಿರಿ',
      pa: 'ਡਾਕਟਰ ਸਟੇਸ਼ਨ ਖੋਲ੍ਹੋ',
    },
    title: {
      en: 'Check-In Completed',
      hi: 'चेक-इन पूर्ण हुआ',
      ta: 'பதிவு முடிந்தது',
      te: 'నమోదు పూర్తయింది',
      bn: 'চেক-ইন সম্পন্ন হয়েছে',
      mr: 'चेक-ইন पूर्ण झाले',
      gu: 'ચેક-ઇન પૂર્ણ થયું',
      kn: 'ಚೆಕ್-ಇನ್ ಪೂರ್ಣಗೊಂಡಿದೆ',
      pa: 'ਚੈੱਕ-ਇਨ ਪੂਰਾ ਹੋਇਆ',
    },
    defaultGuidance: {
      en: 'Please collect your printed token slip, wait outside Room 204, or tap "Open Doctor Station" to view consultation view.',
      hi: 'कृपया अपनी टोकन पर्ची प्राप्त करें, कमरा संख्या 204 के बाहर प्रतीक्षा करें, या डॉक्टर स्क्रीन देखने के लिए "डॉक्टर स्टेशन खोलें" पर टैप करें।',
      ta: 'டோக்கனைப் பெற்று அறை 204 வெளியே காத்திருக்கவும், அல்லது "மருத்துவர் திரையைத் திறக்கவும்" தட்டவும்.',
      te: 'మీ టోకెన్ తీసుకుని గది 204 వద్ద వేచి ఉండండి, లేదా "డాక్టర్ స్టేషన్‌ను తెరవండి" నొక్కండి.',
      bn: 'আপনার টোকেন সংগ্রহ করুন এবং ২০৪ নম্বর কক্ষের বাইরে অপেক্ষা করুন, অথবা "ডাক্তার স্টেশন খুলুন" চাপুন।',
      mr: 'आपली टोकन पावती घ्या आणि रूम २०४ बाहेर थांबा, किंवा "डॉक्टर स्टेशन उघडा" वर टॅप करा.',
      gu: 'તમારી ટોકન સ્લિપ લો અને રૂમ ૨૦૪ બહાર રાહ જુઓ, અથવા "ડૉક્ટર સ્ટેશન ખોલો" ટેપ કરો.',
      kn: 'ಟೋಕನ್ ಪಡೆದು ಕೊಠಡಿ 204 ಹೊರಗೆ ಕಾಯಿರಿ, ಅಥವಾ "ವೈದ್ಯರ ನಿಲ್ದಾಣ ತೆರೆಯಿರಿ" ಒತ್ತಿರಿ.',
      pa: 'ਆਪਣੀ ਟੋਕਨ ਪਰਚੀ ਲਓ ਅਤੇ ਕਮਰਾ 204 ਬਾਹਰ ਉਡੀਕ ਕਰੋ, ਜਾਂ "ਡਾਕਟਰ ਸਟੇਸ਼ਨ ਖੋਲ੍ਹੋ" ਦਬਾਓ।',
    },
    speechPrompt: {
      en: 'Check-in complete. Please collect your token and wait outside consultation room 204.',
      hi: 'चेक-इन पूरा हुआ। कृपया टोकन लें और कमरा नंबर 204 के बाहर प्रतीक्षा करें।',
      ta: 'பதிவு முடிந்தது. அறை 204 வெளியே காத்திருக்கவும்.',
      te: 'నమోదు పూర్తయింది. గది 204 వద్ద వేచి ఉండండి.',
      bn: 'চেক-ইন সম্পন্ন হয়েছে। ২০৪ নম্বর কক্ষের বাইরে অপেক্ষা করুন।',
      mr: 'नोंदणी पूर्ण झाली. रूम २०४ बाहेर थांबा.',
      gu: 'ચેક-ઇન પૂર્ણ થયું. રૂમ ૨૦૪ બહાર રાહ જુઓ.',
      kn: 'ಚೆಕ್-ಇನ್ ಪೂರ್ಣಗೊಂಡಿದೆ. ಕೊಠಡಿ 204 ರ ಹೊರಗೆ ಕಾಯಿರಿ.',
      pa: 'ਚੈੱਕ-ਇਨ ਪੂਰਾ ਹੋਇਆ। ਕਮਰਾ 204 ਬਾਹਰ ਉਡੀਕ ਕਰੋ।',
    },
  },
};


/**
 * Helper to retrieve context-aware and dynamic button-aware navigation guidance for any step.
 */
export function getNavigationGuidance(
  stepNumber: number,
  patient: PatientProfile,
  lang: LanguageCode = 'hi',
  options?: { isDocUploaded?: boolean; isInterviewComplete?: boolean }
): NavigationGuidanceData {
  const language = lang || 'hi';
  const config = STEP_GUIDANCE_CONFIGS[stepNumber] || STEP_GUIDANCE_CONFIGS[1];

  const actionButton = config.actionButtonName[language] || config.actionButtonName.en;
  const title = config.title[language] || config.title.en;

  if (config.getConditionalGuidance) {
    const conditional = config.getConditionalGuidance(patient, language, options);
    return {
      stepNumber: config.stepNumber,
      stepTitle: title,
      actionButtonLabel: actionButton,
      guidanceText: conditional.guidanceText,
      speechText: conditional.speechText,
      isActionReady: conditional.isActionReady,
      hint: conditional.hint,
    };
  }

  const defaultGuidance = config.defaultGuidance[language] || config.defaultGuidance.en;
  const speechPrompt = config.speechPrompt[language] || config.speechPrompt.en;

  return {
    stepNumber: config.stepNumber,
    stepTitle: title,
    actionButtonLabel: actionButton,
    guidanceText: defaultGuidance,
    speechText: speechPrompt,
    isActionReady: true,
  };
}
