import React, { useState, useEffect, useRef } from 'react';
import {
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Sparkles,
  AlertTriangle,
  FileText,
  Clock,
  ArrowRight,
  ShieldCheck,
  Stethoscope,
  Square,
  Type,
  Ear,
} from 'lucide-react';
import {
  ChatMessage,
  LanguageCode,
  OPDMode,
  PatientProfile,
  QuickOption,
  RedFlagAlert,
} from '../types';
import { speakText, stopSpeaking } from '../utils/speech';
import { t, getPatientSalutation } from '../utils/translations';

interface ConversationalIntakeEngineProps {
  patient: PatientProfile;
  selectedLanguage: LanguageCode;
  opdMode: OPDMode;
  onProceedToDocs: (extractedHistory: any, transcript: ChatMessage[]) => void;
  onRedFlagDetected: (alert: RedFlagAlert) => void;
  guided?: boolean;
}

export const ConversationalIntakeEngine: React.FC<ConversationalIntakeEngineProps> = ({
  patient,
  selectedLanguage,
  opdMode,
  onProceedToDocs,
  onRedFlagDetected,
  guided,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [autoPlayAudio, setAutoPlayAudio] = useState(true);
  const [speechSpeed, setSpeechSpeed] = useState<number>(0.85);
  const [isSpeakingNow, setIsSpeakingNow] = useState(false);
  const [largeTextMode, setLargeTextMode] = useState(false);
  const [currentRedFlag, setCurrentRedFlag] = useState<RedFlagAlert | null>(null);
  const [extractedHistory, setExtractedHistory] = useState<any>({
    chiefComplaint: '',
    duration: '',
    onset: '',
    severityScale: '',
    associatedSymptoms: [],
    pastMedicalConditions: [],
    currentMedications: [],
  });

  const chatContainerRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Helper to generate natural native greetings by language and gender
  const getInitialGreeting = () => {
    const salutation = getPatientSalutation(patient.name, patient.gender, selectedLanguage);

    if (opdMode === 'ayush') {
      switch (selectedLanguage) {
        case 'ta':
          return {
            text: `${salutation.greetingPrefix} நான் உங்கள் ஆயுஷ் மருத்துவ உதவியாளர். உங்களுக்கு இன்று என்ன முக்கிய உடல் அல்லது செரிமான பிரச்சனை உள்ளது?`,
            en: `Welcome ${patient.name}! I am your AYUSH assistant. What is your chief health or digestion complaint today?`,
            opts: [
              { label: 'மூட்டு வலி & இறுக்கம்', englishLabel: 'Joint pain & stiffness', value: 'Bilateral Knee & Joint Pain' },
              { label: 'செரிமானமின்மை & வாயு', englishLabel: 'Indigestion & gas', value: 'Gas, Bloating & Constipation' },
              { label: 'தூக்கமின்மை & மன அழுத்தம்', englishLabel: 'Insomnia & stress', value: 'Insomnia and high stress' },
            ],
          };
        case 'te':
          return {
            text: `${salutation.greetingPrefix} నేను మీ ఆయుష్ క్లినికల్ సహాయకుడిని. ఈరోజు మీకు జీర్ణక్రియ లేదా కీళ్ల నొప్పుల సమస్య ఉందా?`,
            en: `Welcome ${patient.name}! What is your chief health or digestion complaint today?`,
            opts: [
              { label: 'కీళ్ల నొప్పులు & బిగుతు', englishLabel: 'Joint pain & stiffness', value: 'Bilateral Knee & Joint Pain' },
              { label: 'గ్యాస్ & అజీర్ణం', englishLabel: 'Indigestion & gas', value: 'Gas, Bloating & Constipation' },
              { label: 'నిద్రలేమి & ఒత్తిడి', englishLabel: 'Insomnia & stress', value: 'Insomnia and high stress' },
            ],
          };
        case 'bn':
          return {
            text: `${salutation.greetingPrefix} আমি আপনার আয়ুষ সহায়ক। আজ আপনার প্রধান শারীরিক বা হজমের কী সমস্যা হচ্ছে?`,
            en: `Welcome ${patient.name}! What is your chief health or digestion complaint today?`,
            opts: [
              { label: 'হাঁটু ও জয়েন্টে ব্যথা', englishLabel: 'Joint pain & stiffness', value: 'Bilateral Knee & Joint Pain' },
              { label: 'গ্যাস, বদহজম ও পেট ফাঁপা', englishLabel: 'Indigestion & gas', value: 'Gas, Bloating & Constipation' },
              { label: 'অনিদ্রা ও মানসিক চাপ', englishLabel: 'Insomnia & stress', value: 'Insomnia and high stress' },
            ],
          };
        case 'mr':
          return {
            text: `${salutation.greetingPrefix} मी तुमचा आयुष सहाय्यक आहे. आज तुम्हाला पोटदुखी, अपचन किंवा सांधेदुखीचा काही त्रास आहे का?`,
            en: `Welcome ${patient.name}! What is your chief health or digestion complaint today?`,
            opts: [
              { label: 'सांधेदुखी व जखडणे', englishLabel: 'Joint pain & stiffness', value: 'Bilateral Knee & Joint Pain' },
              { label: 'गॅस, अपचन व बद्धकोष्ठता', englishLabel: 'Indigestion & gas', value: 'Gas, Bloating & Constipation' },
              { label: 'निद्रानाश व ताण', englishLabel: 'Insomnia & stress', value: 'Insomnia and high stress' },
            ],
          };
        case 'gu':
          return {
            text: `${salutation.greetingPrefix} હું તમારો આયુષ સહાયક છું. આજે તમને પાચન કે સાંધાના દુખાવાની શું તકલીફ છે?`,
            en: `Welcome ${patient.name}! What is your chief health or digestion complaint today?`,
            opts: [
              { label: 'સાંધાનો દુખાવો અને જકડન', englishLabel: 'Joint pain & stiffness', value: 'Bilateral Knee & Joint Pain' },
              { label: 'ગેસ, અપચો અને કબજિયાત', englishLabel: 'Indigestion & gas', value: 'Gas, Bloating & Constipation' },
              { label: 'ઊંઘ ન આવવી અને તણાવ', englishLabel: 'Insomnia & stress', value: 'Insomnia and high stress' },
            ],
          };
        case 'kn':
          return {
            text: `${salutation.greetingPrefix} ನಾನು ನಿಮ್ಮ ಆಯುಷ್ ಸಹಾಯಕ. ಇಂದು ನಿಮಗೆ ಜೀರ್ಣಕ್ರಿಯೆ ಅಥವಾ ಕೀಲು ನೋವಿನ ಸಮಸ್ಯೆ ಇದೆಯೇ?`,
            en: `Welcome ${patient.name}! What is your chief health or digestion complaint today?`,
            opts: [
              { label: 'ಕೀಲು ನೋವು ಮತ್ತು ಬಿಗಿತ', englishLabel: 'Joint pain & stiffness', value: 'Bilateral Knee & Joint Pain' },
              { label: 'ಅಜೀರ್ಣ ಮತ್ತು ಗ್ಯಾಸ್', englishLabel: 'Indigestion & gas', value: 'Gas, Bloating & Constipation' },
              { label: 'ನಿದ್ರಾಹೀನತೆ ಮತ್ತು ಒತ್ತಡ', englishLabel: 'Insomnia & stress', value: 'Insomnia and high stress' },
            ],
          };
        case 'pa':
          return {
            text: `${salutation.greetingPrefix} ਮੈਂ ਤੁਹਾਡਾ ਆਯੁਸ਼ ਸਹਾਇਕ ਹਾਂ। ਅੱਜ ਤੁਹਾਨੂੰ ਜੋੜਾਂ ਦੇ ਦਰਦ ਜਾਂ ਪਾਚਨ ਦੀ ਕੀ ਤਕਲੀਫ਼ ਹੈ?`,
            en: `Welcome ${patient.name}! What is your chief health or digestion complaint today?`,
            opts: [
              { label: 'ਜੋੜਾਂ ਵਿੱਚ ਦਰਦ ਅਤੇ ਅਕੜਾਅ', englishLabel: 'Joint pain & stiffness', value: 'Bilateral Knee & Joint Pain' },
              { label: 'ਗੈਸ, ਬਦਹਜ਼ਮੀ ਅਤੇ ਕਬਜ਼', englishLabel: 'Indigestion & gas', value: 'Gas, Bloating & Constipation' },
              { label: 'ਨੀਂਦ ਨਾ ਆਉਣਾ ਅਤੇ ਤਣਾਅ', englishLabel: 'Insomnia & stress', value: 'Insomnia and high stress' },
            ],
          };
        case 'en':
          return {
            text: `${salutation.greetingPrefix} I am your AYUSH clinical intake assistant. What is your chief symptom or digestion complaint today?`,
            en: `Welcome ${patient.name}! What is your chief symptom or digestion complaint today?`,
            opts: [
              { label: 'Joint pain & morning stiffness', englishLabel: 'Joint pain', value: 'Bilateral Knee & Joint Pain' },
              { label: 'Gas, indigestion & constipation', englishLabel: 'Indigestion', value: 'Gas, Bloating & Constipation' },
              { label: 'Insomnia & chronic stress', englishLabel: 'Insomnia', value: 'Insomnia and high stress' },
            ],
          };
        default: // hi
          return {
            text: `${salutation.greetingPrefix} मैं आपका आयुष क्लिनिकल सहायक हूँ। आज आपको क्या मुख्य शारीरिक या पाचन सम्बन्धी तकलीफ हो ${salutation.verbAgreement}? (जैसे- जोड़ों का दर्द, गैस/अपच, या अनिद्रा)`,
            en: `Namaste ${patient.name}! What is your chief health or digestion complaint today?`,
            opts: [
              { label: 'जोड़ों में दर्द व अकड़न', englishLabel: 'Joint pain & stiffness', value: 'Bilateral Knee & Joint Pain' },
              { label: 'पेट में गैस, भारीपन व अपच', englishLabel: 'Indigestion & gas', value: 'Gas, Bloating & Constipation' },
              { label: 'अनिद्रा व मानसिक तनाव', englishLabel: 'Insomnia & stress', value: 'Insomnia and high stress' },
              { label: 'त्वचा विकार व खुजली', englishLabel: 'Skin allergy/rash', value: 'Skin allergy & burning sensation' },
            ],
          };
      }
    }

    // Allopathy OPD Greetings by Language
    switch (selectedLanguage) {
      case 'ta':
        return {
          text: `${salutation.greetingPrefix} மருத்துவரை சந்திக்கும் முன் உங்கள் முக்கிய அறிகுறி என்ன? (எ.கா. நெஞ்சு வலி, மூச்சுத் திணறல் அல்லது காய்ச்சல்)`,
          en: `Welcome ${patient.name}! What is your chief symptom or reason for consulting the doctor today?`,
          opts: [
            { label: 'நெஞ்சு பாரம் / வலி (Chest Pain)', englishLabel: 'Chest heaviness on walking', value: 'Chest heaviness on walking since 3 weeks' },
            { label: 'மூச்சுத் திணறல் (Shortness of Breath)', englishLabel: 'Breathlessness on stairs', value: 'Exertional dyspnea' },
            { label: 'காய்ச்சல் & உடல் வலி (Fever)', englishLabel: 'High fever and chills', value: 'Fever with chills for 3 days' },
            { label: 'வயிற்று வலி & வாந்தி (Abdomen pain)', englishLabel: 'Severe epigastric pain', value: 'Severe epigastric pain and vomiting' },
          ],
        };
      case 'te':
        return {
          text: `${salutation.greetingPrefix} ఈరోజు డాక్టర్‌ను కలవడానికి మీ ముఖ్య కారణం లేదా లక్షణం ఏమిటి? (ఉదా. ఛాతీలో నొప్పి, ఆయాసం లేదా జ్వరం)`,
          en: `Welcome ${patient.name}! What is your chief symptom or reason for consulting the doctor today?`,
          opts: [
            { label: 'ఛాతీలో నొప్పి / బరువు (Chest Pain)', englishLabel: 'Chest heaviness on walking', value: 'Chest heaviness on walking since 3 weeks' },
            { label: 'ఆయాసం & శ్వాస ఆడకపోవడం', englishLabel: 'Shortness of breath', value: 'Exertional dyspnea' },
            { label: 'జ్వరం & ఒళ్లు నొప్పులు (Fever)', englishLabel: 'High fever & chills', value: 'Fever with chills for 3 days' },
            { label: 'కడుపు నొప్పి (Stomach Pain)', englishLabel: 'Severe stomach pain', value: 'Severe epigastric pain' },
          ],
        };
      case 'bn':
        return {
          text: `${salutation.greetingPrefix} আজ ডাক্তার দেখানোর প্রধান কারণ বা কষ্ট কী? (যেমন- বুকে চাপ বা ব্যথা, শ্বাসকষ্ট, বা জ্বর)`,
          en: `Welcome ${patient.name}! What is your chief symptom or reason for consulting the doctor today?`,
          opts: [
            { label: 'বুকে ভার বা ব্যথা (Chest Pain)', englishLabel: 'Chest heaviness on walking', value: 'Chest heaviness on walking since 3 weeks' },
            { label: 'হাঁটার সময় শ্বাসকষ্ট (Dyspnea)', englishLabel: 'Shortness of breath', value: 'Exertional dyspnea' },
            { label: 'জ্বর ও শরীর ব্যথা (Fever)', englishLabel: 'Fever with body ache', value: 'Fever with chills for 3 days' },
            { label: 'পেটে ব্যথা ও বমি (Abdominal pain)', englishLabel: 'Severe epigastric pain', value: 'Severe epigastric pain' },
          ],
        };
      case 'mr':
        return {
          text: `${salutation.greetingPrefix} आज डॉक्टरांना दाखवण्याचे तुमचे मुख्य कारण किंवा त्रास कोणता आहे? (उदा. छातीत कळ, धाप लागणे, किंवा ताप)`,
          en: `Welcome ${patient.name}! What is your chief symptom or reason for consulting the doctor today?`,
          opts: [
            { label: 'चालताना छातीत कळ / जडपणा', englishLabel: 'Chest heaviness on walking', value: 'Chest heaviness on walking since 3 weeks' },
            { label: 'धाप लागणे (Shortness of breath)', englishLabel: 'Exertional dyspnea', value: 'Exertional dyspnea' },
            { label: 'ताप आणि अंगदुखी (Fever)', englishLabel: 'Fever and body ache', value: 'Fever with chills for 3 days' },
            { label: 'पोटात दुखणे व मळमळ (Stomach pain)', englishLabel: 'Severe stomach pain', value: 'Severe epigastric pain' },
          ],
        };
      case 'gu':
        return {
          text: `${salutation.greetingPrefix} આજે ડૉક્ટરને બતાવવાનું મુખ્ય કારણ અથવા તકલીફ શું છે? (જેમ કે છાતીમાં દુખાવો, શ્વાસ ચડવો, કે તાવ)`,
          en: `Welcome ${patient.name}! What is your chief symptom or reason for consulting the doctor today?`,
          opts: [
            { label: 'ચાલતી વખતે છાતીમાં ભારેપણું', englishLabel: 'Chest heaviness on walking', value: 'Chest heaviness on walking since 3 weeks' },
            { label: 'શ્વાસ ચડવો (Shortness of breath)', englishLabel: 'Exertional dyspnea', value: 'Exertional dyspnea' },
            { label: 'તાવ અને કળતર (Fever)', englishLabel: 'Fever and body pain', value: 'Fever with chills for 3 days' },
            { label: 'પેટમાં દુખાવો અને ઉલ્ટી', englishLabel: 'Severe stomach pain', value: 'Severe epigastric pain' },
          ],
        };
      case 'kn':
        return {
          text: `${salutation.greetingPrefix} ಇಂದು ವೈದ್ಯರನ್ನು ಭೇಟಿಯಾಗಲು ನಿಮ್ಮ ಮುಖ್ಯ ರೋಗಲಕ್ಷಣ ಯಾವುದು? (ಉದಾ. ಎದೆ ನೋವು, ಉಸಿರಾಟದ ತೊಂದರೆ ಅಥವಾ ಜ್ವರ)`,
          en: `Welcome ${patient.name}! What is your chief symptom or reason for consulting the doctor today?`,
          opts: [
            { label: 'ನಡೆದಾಗ ಎದೆಯಲ್ಲಿ ಭಾರ / ನೋವು', englishLabel: 'Chest heaviness on walking', value: 'Chest heaviness on walking since 3 weeks' },
            { label: 'ಉಸಿರಾಟದ ತೊಂದರೆ (Shortness of breath)', englishLabel: 'Exertional dyspnea', value: 'Exertional dyspnea' },
            { label: 'ಜ್ವರ ಮತ್ತು ಮೈಕೈ ನೋವು (Fever)', englishLabel: 'Fever with body pain', value: 'Fever with chills for 3 days' },
            { label: 'ಹೊಟ್ಟೆ ನೋವು (Stomach pain)', englishLabel: 'Severe stomach pain', value: 'Severe epigastric pain' },
          ],
        };
      case 'pa':
        return {
          text: `${salutation.greetingPrefix} ਅੱਜ ਡਾਕਟਰ ਨੂੰ ਦਿਖਾਉਣ ਦਾ ਮੁੱਖ ਕਾਰਨ ਜਾਂ ਤਕਲੀਫ਼ ਕੀ ਹੈ? (ਜਿਵੇਂ ਛਾਤੀ ਵਿੱਚ ਭਾਰਾਪਣ, ਸਾਹ ਚੜ੍ਹਨਾ, ਜਾਂ ਬੁਖ਼ਾਰ)`,
          en: `Welcome ${patient.name}! What is your chief symptom or reason for consulting the doctor today?`,
          opts: [
            { label: 'ਤੁਰਨ ਵੇਲੇ ਛਾਤੀ ਵਿੱਚ ਭਾਰਾਪਣ', englishLabel: 'Chest heaviness on walking', value: 'Chest heaviness on walking since 3 weeks' },
            { label: 'ਸਾਹ ਚੜ੍ਹਨਾ (Shortness of breath)', englishLabel: 'Exertional dyspnea', value: 'Exertional dyspnea' },
            { label: 'ਬੁਖ਼ਾਰ ਅਤੇ ਸਰੀਰ ਦਰਦ (Fever)', englishLabel: 'Fever with body pain', value: 'Fever with chills for 3 days' },
            { label: 'ਪੇਟ ਵਿੱਚ ਦਰਦ (Stomach pain)', englishLabel: 'Severe stomach pain', value: 'Severe epigastric pain' },
          ],
        };
      case 'en':
        return {
          text: `${salutation.greetingPrefix} What is your chief symptom or reason for consulting the doctor today?`,
          en: `Welcome ${patient.name}! What is your chief symptom or reason for consulting the doctor today?`,
          opts: [
            { label: 'Retrosternal chest heaviness on walking', englishLabel: 'Chest heaviness', value: 'Chest heaviness on walking since 3 weeks' },
            { label: 'Shortness of breath on climbing stairs', englishLabel: 'Exertional dyspnea', value: 'Exertional dyspnea' },
            { label: 'High fever and chills for 3 days', englishLabel: 'Fever & chills', value: 'Fever with chills for 3 days' },
            { label: 'Severe epigastric abdominal pain', englishLabel: 'Abdominal pain', value: 'Severe epigastric pain' },
          ],
        };
      default: // hi
        return {
          text: `${salutation.greetingPrefix} आज डॉक्टर को दिखाने का मुख्य कारण या क्या तकलीफ हो ${salutation.verbAgreement}? (जैसे- छाती में भारीपन, सांस फूलना, या बुखार)`,
          en: `Namaste ${patient.name}! What is your chief symptom or reason for consulting the doctor today?`,
          opts: [
            { label: 'चलने पर छाती में भारीपन / जकड़न', englishLabel: 'Chest heaviness on walking', value: 'Chest heaviness on walking since 3 weeks' },
            { label: 'सीढ़ियां चढ़ने पर सांस फूलना', englishLabel: 'Exertional breathlessness', value: 'Exertional dyspnea' },
            { label: '3 दिन से तेज बुखार व बदन दर्द', englishLabel: 'Fever with chills', value: 'Fever with chills for 3 days' },
            { label: 'पेट में तेज दर्द व उल्टी', englishLabel: 'Severe stomach pain', value: 'Severe epigastric pain' },
          ],
        };
    }
  };

  // Play audio readout of active question and touch options
  const playAccessibleAudio = async (
    questionText: string,
    quickOpts: QuickOption[] = [],
    speed: number = speechSpeed
  ) => {
    stopSpeaking();
    setIsSpeakingNow(true);

    let fullSpeech = questionText;
    if (quickOpts && quickOpts.length > 0) {
      const optionsIntro =
        selectedLanguage === 'hi'
          ? '। उत्तर देने के विकल्प हैं: '
          : selectedLanguage === 'ta'
          ? '। உங்கள் பதில் தேர்வுகள்: '
          : selectedLanguage === 'te'
          ? '। ఎంపికలు: '
          : selectedLanguage === 'bn'
          ? '। উত্তরের বিকল্পগুলি হল: '
          : selectedLanguage === 'mr'
          ? '। उत्तराचे पर्याय आहेत: '
          : selectedLanguage === 'gu'
          ? '। ઉત્તરના વિકલ્પો છે: '
          : selectedLanguage === 'kn'
          ? '। ಆಯ್ಕೆಗಳು: '
          : selectedLanguage === 'pa'
          ? '। ਜਵਾਬ ਦੇ ਵਿਕਲਪ ਹਨ: '
          : ' . The selectable answer options are: ';

      const optionsList = quickOpts
        .map((opt, i) => {
          const numPrefix =
            selectedLanguage === 'hi'
              ? `विकल्प ${i + 1}: `
              : selectedLanguage === 'ta'
              ? `விருப்பம் ${i + 1}: `
              : selectedLanguage === 'te'
              ? `ఎంపిక ${i + 1}: `
              : selectedLanguage === 'bn'
              ? `বিকল্প ${i + 1}: `
              : selectedLanguage === 'mr'
              ? `पर्याय ${i + 1}: `
              : selectedLanguage === 'gu'
              ? `વિકલ્પ ${i + 1}: `
              : selectedLanguage === 'kn'
              ? `ಆಯ್ಕೆ ${i + 1}: `
              : selectedLanguage === 'pa'
              ? `ਵਿਕਲਪ ${i + 1}: `
              : `Option ${i + 1}: `;
          const label = opt.label;
          return `${numPrefix} ${label}`;
        })
        .join('. ');

      fullSpeech = `${questionText} ${optionsIntro} ${optionsList}`;
    }

    try {
      await speakText(
        fullSpeech,
        selectedLanguage,
        speed,
        () => setIsSpeakingNow(true),
        () => setIsSpeakingNow(false)
      );
    } catch (e) {
      console.warn('Speech playback ended:', e);
    } finally {
      setIsSpeakingNow(false);
    }
  };

  const handleStopAudio = () => {
    stopSpeaking();
    setIsSpeakingNow(false);
  };

  // Initialize Web Speech Recognition
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;

      const langMap: Record<string, string> = {
        hi: 'hi-IN',
        en: 'en-IN',
        ta: 'ta-IN',
        te: 'te-IN',
        bn: 'bn-IN',
        mr: 'mr-IN',
        gu: 'gu-IN',
        kn: 'kn-IN',
        pa: 'pa-IN',
      };
      recognition.lang = langMap[selectedLanguage] || 'hi-IN';

      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setInputText(transcript);
      };

      recognition.onerror = (err: any) => {
        console.warn('Speech recognition error:', err);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, [selectedLanguage]);

  // Scroll to bottom on new messages
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, isAiThinking]);

  // Initialize welcome greeting on mount or language switch
  useEffect(() => {
    const greetingData = getInitialGreeting();
    const initialMsg: ChatMessage = {
      id: `msg-init-${Date.now()}`,
      sender: 'ai',
      text: greetingData.text,
      textEnglish: greetingData.en,
      audioPromptText: greetingData.text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      category: 'Chief Complaint',
      quickOptions: greetingData.opts,
    };

    setMessages([initialMsg]);

    if (autoPlayAudio) {
      playAccessibleAudio(greetingData.text, greetingData.opts, speechSpeed);
    }

    return () => {
      stopSpeaking();
    };
  }, [selectedLanguage, opdMode, patient.name, patient.gender]);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.start();
          setIsListening(true);
        } catch (e) {
          console.warn('Recognition start error:', e);
        }
      }
    }
  };

  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText || inputText;
    if (!textToSend.trim()) return;

    stopSpeaking();
    setIsSpeakingNow(false);

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'patient',
      text: textToSend.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInputText('');
    setIsAiThinking(true);

    try {
      const res = await fetch('/api/chat/history-interview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: selectedLanguage,
          opdMode: opdMode,
          messages: newHistory.map((m) => ({ role: m.sender, text: m.text })),
          patientProfile: patient,
          currentHistory: extractedHistory,
        }),
      });

      const json = await res.json();

      if (json.success && json.data) {
        const data = json.data;

        // Check for Red Flag
        if (data.redFlag && data.redFlag.isDetected) {
          const defaultMsg = t('redFlagDefaultMessage', selectedLanguage);
          const defaultAct = t('redFlagDefaultAction', selectedLanguage);
          const redAlert: RedFlagAlert = {
            isDetected: true,
            severity: data.redFlag.severity || 'CRITICAL',
            alertMessage: data.redFlag.alertMessage || defaultMsg,
            recommendedAction: data.redFlag.recommendedAction || defaultAct,
            detectedAt: new Date().toLocaleTimeString(),
          };
          setCurrentRedFlag(redAlert);
          onRedFlagDetected(redAlert);
          
          if (autoPlayAudio) {
            const voiceAlertText = `${redAlert.alertMessage}. ${redAlert.recommendedAction}`;
            speakText(voiceAlertText, selectedLanguage, speechSpeed);
          }
        }

        // Update extracted clinical entities
        if (data.extractedEntities) {
          setExtractedHistory((prev: any) => ({
            ...prev,
            ...data.extractedEntities,
          }));
        }

        const nextQ = data.nextQuestion || data.nextQuestionEnglish || 'Please tell me more.';
        const quickOpts = data.quickOptions || [];

        const aiMsg: ChatMessage = {
          id: `msg-${Date.now() + 1}`,
          sender: 'ai',
          text: nextQ,
          textEnglish: data.nextQuestionEnglish,
          audioPromptText: data.audioPromptText || nextQ,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          category: data.category || 'HPI',
          quickOptions: quickOpts,
          redFlag: data.redFlag?.isDetected ? data.redFlag : undefined,
        };

        setMessages((prev) => [...prev, aiMsg]);

        if (autoPlayAudio) {
          await playAccessibleAudio(nextQ, quickOpts, speechSpeed);
        }
      }
    } catch (err) {
      console.error('Error fetching next interview question:', err);
    } finally {
      setIsAiThinking(false);
    }
  };

  const handleQuickOptionSelect = (option: QuickOption) => {
    if (selectedLanguage !== 'en' && selectedLanguage !== 'hi' && option.label) {
      handleSendMessage(option.label);
    } else {
      handleSendMessage(option.value);
    }
  };

  const handleReadSingleOption = (e: React.MouseEvent, opt: QuickOption) => {
    e.stopPropagation();
    stopSpeaking();
    const optText = opt.label;
    speakText(optText, selectedLanguage, speechSpeed);
  };

  // Get the latest AI message to highlight accessible audio for the active question
  const lastAiMessage = [...messages].reverse().find((m) => m.sender === 'ai');

  return (
    <div className="max-w-5xl mx-auto py-4 px-4 flex flex-col h-[calc(100vh-140px)]">
      {/* Top Banner: Clinical Acuity, Audio Accessibility Controls & Mode */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 mb-3 flex flex-wrap items-center justify-between gap-3 shadow-md">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold">
            {opdMode === 'ayush' ? <Sparkles className="w-5 h-5 text-emerald-400" /> : <Stethoscope className="w-5 h-5" />}
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold text-white">{patient.name}</span>
              <span className="text-[11px] text-slate-400">
                ({patient.age}Y / {patient.gender === 'Female' ? t('female', selectedLanguage) : t('male', selectedLanguage)})
              </span>
              <span className="text-[11px] font-mono bg-slate-800 px-1.5 py-0.5 rounded text-blue-300 border border-slate-700">
                {patient.tokenNumber}
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              {opdMode === 'ayush'
                ? 'AYUSH Dashavidha & Agni-Koshtha Adaptive Clinical Interview'
                : 'Adaptive SOCRATES & Comprehensive Review of Systems Interview'}
            </p>
          </div>
        </div>

        {/* Audio & Accessibility Toolbar for Elderly / Visually Impaired Patients */}
        <div className="flex items-center flex-wrap gap-2">
          {/* Large Text Mode Toggle */}
          <button
            id="toggle-large-text-btn"
            onClick={() => setLargeTextMode(!largeTextMode)}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium border flex items-center transition ${
              largeTextMode
                ? 'bg-amber-600/20 text-amber-300 border-amber-500/40'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
            }`}
            title="Increase font size for easier reading"
          >
            <Type className="w-3.5 h-3.5 mr-1" />
            {largeTextMode ? t('largeFontBtn', selectedLanguage) : 'Standard Font'}
          </button>

          {/* Speech Rate Control */}
          <div className="flex items-center bg-slate-800 border border-slate-700 rounded-lg px-2 py-0.5 text-xs text-slate-300">
            <Ear className="w-3.5 h-3.5 mr-1.5 text-blue-400" />
            <span className="text-[11px] text-slate-400 mr-1.5">{t('speechSpeedLabel', selectedLanguage)}:</span>
            <button
              onClick={() => {
                setSpeechSpeed(0.75);
                if (lastAiMessage) playAccessibleAudio(lastAiMessage.text, lastAiMessage.quickOptions, 0.75);
              }}
              className={`px-1.5 py-0.5 rounded text-[11px] font-semibold transition ${
                speechSpeed === 0.75 ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {t('slowSpeedText', selectedLanguage)}
            </button>
            <button
              onClick={() => {
                setSpeechSpeed(0.85);
                if (lastAiMessage) playAccessibleAudio(lastAiMessage.text, lastAiMessage.quickOptions, 0.85);
              }}
              className={`px-1.5 py-0.5 rounded text-[11px] font-semibold transition ${
                speechSpeed === 0.85 ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              0.85x
            </button>
            <button
              onClick={() => {
                setSpeechSpeed(1.0);
                if (lastAiMessage) playAccessibleAudio(lastAiMessage.text, lastAiMessage.quickOptions, 1.0);
              }}
              className={`px-1.5 py-0.5 rounded text-[11px] font-semibold transition ${
                speechSpeed === 1.0 ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              1.0x
            </button>
          </div>

          {/* Auto Readout Toggle */}
          <button
            id="toggle-audio-btn"
            onClick={() => {
              if (isSpeakingNow || autoPlayAudio) handleStopAudio();
              setAutoPlayAudio(!autoPlayAudio);
            }}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium border flex items-center transition ${
              autoPlayAudio
                ? 'bg-blue-600/20 text-blue-300 border-blue-500/40'
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
          >
            {autoPlayAudio ? <Volume2 className="w-3.5 h-3.5 mr-1" /> : <VolumeX className="w-3.5 h-3.5 mr-1" />}
            {t('autoSpeakLabel', selectedLanguage)} {autoPlayAudio ? 'ON' : 'OFF'}
          </button>

          {/* Finish & Next Step */}
          {!guided ? (
            <button
              id="finish-interview-btn"
              onClick={() => onProceedToDocs(extractedHistory, messages)}
              className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center shadow transition"
            >
              <span>{t('scanDocsBtn', selectedLanguage)}</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </button>
          ) : (
            <button
              id="finish-interview-btn"
              onClick={() => onProceedToDocs(extractedHistory, messages)}
              className="hidden"
            />
          )}
        </div>
      </div>

      {/* Active Audio Accessibility Action Bar */}
      {lastAiMessage && (
        <div className="bg-gradient-to-r from-blue-950/70 via-indigo-950/50 to-slate-900 border border-blue-500/30 rounded-xl px-4 py-2.5 mb-3 flex items-center justify-between shadow-sm">
          <div className="flex items-center space-x-3">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
              isSpeakingNow ? 'bg-blue-500 text-white animate-pulse' : 'bg-blue-600/20 text-blue-400'
            }`}>
              {isSpeakingNow ? <Volume2 className="w-4 h-4" /> : <Ear className="w-4 h-4" />}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold text-blue-200">
                  {t('audioAssistBadge', selectedLanguage)}
                </span>
                {isSpeakingNow && (
                  <span className="text-[10px] bg-blue-500 text-white px-2 py-0.2 rounded-full font-bold animate-pulse">
                    SPEAKING...
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-300">
                {t('audioAssistDesc', selectedLanguage)}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {isSpeakingNow ? (
              <button
                id="stop-active-audio-btn"
                onClick={handleStopAudio}
                className="bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center shadow transition"
              >
                <Square className="w-3.5 h-3.5 mr-1.5 fill-current" />
                {t('stopVoiceBtn', selectedLanguage)}
              </button>
            ) : (
              <button
                id="read-aloud-active-question-btn"
                onClick={() => playAccessibleAudio(lastAiMessage.text, lastAiMessage.quickOptions, speechSpeed)}
                className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold px-3.5 py-1.5 rounded-lg flex items-center shadow-md shadow-blue-600/20 transition"
              >
                <Volume2 className="w-3.5 h-3.5 mr-1.5" />
                {t('readQuestionOptionsBtn', selectedLanguage)}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Critical Red Flag Alert Banner */}
      {currentRedFlag && (
        <div className="bg-rose-950/80 border-2 border-rose-500 rounded-xl p-3 mb-3 text-rose-200 flex items-center justify-between animate-pulse shadow-lg">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-rose-600 text-white flex items-center justify-center font-bold">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-rose-300">
                🚨 RED FLAG EMERGENCY TRIAGE DETECTED
              </p>
              <p className="text-sm font-semibold text-white">{currentRedFlag.alertMessage}</p>
              <p className="text-xs text-rose-300/90">{currentRedFlag.recommendedAction}</p>
            </div>
          </div>
          <span className="bg-rose-600 text-white font-bold text-xs px-3 py-1.5 rounded-lg">
            PRIORITY 1
          </span>
        </div>
      )}

      {/* Main Chat Conversation Container */}
      <div
        ref={chatContainerRef}
        className="flex-1 bg-slate-950/80 border border-slate-800 rounded-2xl p-4 overflow-y-auto space-y-4 shadow-inner"
      >
        {messages.map((msg, msgIdx) => {
          const isLatestAiMsg = msg.sender === 'ai' && msgIdx === messages.length - 1;

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.sender === 'patient' ? 'items-end' : 'items-start'}`}
            >
              {/* Sender Label & Category */}
              <div className="flex items-center space-x-2 mb-1 px-1">
                <span className="text-[11px] font-semibold text-slate-400">
                  {msg.sender === 'ai' ? 'MediKiosk Assistant' : patient.name.split(' ')[0]}
                </span>
                {msg.category && (
                  <span className="text-[10px] bg-blue-500/20 text-blue-300 px-1.5 py-0.2 rounded border border-blue-500/30">
                    {msg.category}
                  </span>
                )}
                <span className="text-[10px] text-slate-500">{msg.timestamp}</span>
              </div>

              {/* Bubble */}
              <div
                className={`max-w-[85%] md:max-w-[75%] rounded-2xl px-4 py-3 shadow-md ${
                  msg.sender === 'patient'
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-tr-none'
                    : isLatestAiMsg && isSpeakingNow
                    ? 'bg-slate-900 border-2 border-blue-500 text-slate-100 rounded-tl-none ring-2 ring-blue-500/30'
                    : 'bg-slate-900 border border-slate-800 text-slate-100 rounded-tl-none'
                }`}
              >
                <p className={`leading-relaxed ${largeTextMode ? 'text-base md:text-lg font-medium' : 'text-sm md:text-base'}`}>
                  {msg.text}
                </p>

                {msg.textEnglish && msg.textEnglish !== msg.text && (
                  <p className={`text-slate-400 mt-1 italic border-t border-slate-800 pt-1 ${largeTextMode ? 'text-sm' : 'text-xs'}`}>
                    En: {msg.textEnglish}
                  </p>
                )}

                {/* Audio controls for AI message bubbles */}
                {msg.sender === 'ai' && (
                  <div className="mt-2.5 pt-2 border-t border-slate-800 flex items-center flex-wrap gap-2 text-[11px]">
                    <button
                      onClick={() => playAccessibleAudio(msg.text, msg.quickOptions, speechSpeed)}
                      className="text-blue-400 hover:text-blue-300 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 px-2 py-0.5 rounded-lg flex items-center space-x-1 font-semibold transition"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>{t('readQuestionOptionsBtn', selectedLanguage)}</span>
                    </button>

                    <button
                      onClick={() => speakText(msg.text, selectedLanguage, speechSpeed)}
                      className="text-slate-400 hover:text-slate-200 px-2 py-0.5 rounded flex items-center space-x-1"
                    >
                      <Ear className="w-3 h-3" />
                      <span>{t('questionOnlyBtn', selectedLanguage)}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Touch Quick Response Chips */}
              {msg.sender === 'ai' && msg.quickOptions && msg.quickOptions.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-2 max-w-[90%]">
                  {msg.quickOptions.map((opt, i) => (
                    <div
                      key={i}
                      className="inline-flex items-stretch bg-slate-800/95 hover:bg-slate-700/90 border border-slate-700 hover:border-blue-500 rounded-xl overflow-hidden shadow-sm transition group"
                    >
                      {/* Main Tap-to-Answer button */}
                      <button
                        onClick={() => handleQuickOptionSelect(opt)}
                        className={`px-3 py-2 text-left flex flex-col items-start transition ${
                          largeTextMode ? 'text-sm font-semibold' : 'text-xs font-medium text-slate-200'
                        }`}
                      >
                        <span className="text-white flex items-center">
                          <span className="w-4 h-4 rounded-full bg-blue-600/30 text-blue-300 font-bold text-[10px] flex items-center justify-center mr-1.5 shrink-0">
                            {i + 1}
                          </span>
                          {opt.label}
                        </span>
                        {opt.englishLabel && (
                          <span className="text-[10px] text-slate-400 ml-5 opacity-80">{opt.englishLabel}</span>
                        )}
                      </button>

                      {/* Mini Speaker Button for Single Option Readout */}
                      <button
                        onClick={(e) => handleReadSingleOption(e, opt)}
                        className="px-2 bg-slate-900/60 hover:bg-blue-600 text-slate-400 hover:text-white border-l border-slate-700/80 flex items-center justify-center transition"
                        title="Listen to this option alone"
                        aria-label={`Listen to option ${i + 1}: ${opt.label}`}
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {isAiThinking && (
          <div className="flex items-center space-x-2 text-slate-400 text-xs p-2">
            <Sparkles className="w-4 h-4 animate-spin text-blue-400" />
            <span>MediKiosk AI is formulating next clinical question...</span>
          </div>
        )}
      </div>

      {/* Input Bar with Voice & Touch */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 mt-3 shadow-lg">
        {/* Active Microphone Animation indicator */}
        {isListening && (
          <div className="bg-rose-900/40 border border-rose-500/50 rounded-xl px-3 py-1.5 mb-2 flex items-center justify-between text-xs text-rose-300 animate-pulse">
            <span className="flex items-center">
              <Mic className="w-4 h-4 mr-2 text-rose-400" />
              {t('listeningPrompt', selectedLanguage)}
            </span>
            <span className="text-[10px] bg-rose-500 text-white px-2 py-0.5 rounded font-bold">
              LIVE MIC
            </span>
          </div>
        )}

        <div className="flex items-center space-x-2">
          {/* Big Voice Button */}
          <button
            id="mic-listen-btn"
            onClick={toggleListening}
            className={`p-3 rounded-xl transition-all shadow-md flex items-center justify-center ${
              isListening
                ? 'bg-rose-600 text-white ring-4 ring-rose-500/30'
                : 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-500/20'
            }`}
            title="Press to speak in your native language"
          >
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          {/* Text Input Box */}
          <div className="relative flex-1">
            <input
              id="kiosk-chat-input"
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder={t('inputPlaceholder', selectedLanguage)}
              className={`w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:outline-none placeholder:text-slate-500 ${
                largeTextMode ? 'text-base' : 'text-sm'
              }`}
            />
          </div>

          {/* Send Button */}
          <button
            id="send-chat-btn"
            onClick={() => handleSendMessage()}
            disabled={!inputText.trim() || isAiThinking}
            className="p-3 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-600 text-white rounded-xl shadow transition"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
