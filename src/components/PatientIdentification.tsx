import React, { useState } from 'react';
import {
  ShieldCheck,
  Volume2,
  VolumeX,
  QrCode,
  Smartphone,
  User,
  Building2,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Lock,
  Zap,
} from 'lucide-react';
import { LanguageCode, OPDMode, PatientProfile } from '../types';
import { INDIAN_LANGUAGES, SAMPLE_PATIENTS } from '../data/mockData';
import { speakText, stopSpeaking } from '../utils/speech';
import { t } from '../utils/translations';

interface PatientIdentificationProps {
  patient: PatientProfile;
  onUpdatePatient: (updated: Partial<PatientProfile>) => void;
  selectedLanguage: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  opdMode: OPDMode;
  onOpdModeChange: (mode: OPDMode) => void;
  onProceed: () => void;
  guidedStep?: number;
}

export const PatientIdentification: React.FC<PatientIdentificationProps> = ({
  patient,
  onUpdatePatient,
  selectedLanguage,
  onLanguageChange,
  opdMode,
  onOpdModeChange,
  onProceed,
  guidedStep,
}) => {
  const [isPlayingConsentAudio, setIsPlayingConsentAudio] = useState(false);
  const [activeInputTab, setActiveInputTab] = useState<'abha' | 'manual'>('abha');

  const consentAudioText: Record<LanguageCode, string> = {
    hi: 'नमस्ते। डिजिटल व्यक्तिगत डेटा संरक्षण अधिनियम 2023 के तहत आपकी सहमति से आपका स्वास्थ्य इतिहास रिकॉर्ड किया जा रहा है। यह केवल आपके डॉक्टर के परामर्श के लिए सुरक्षित रखा जाएगा।',
    en: 'Welcome. Under the Digital Personal Data Protection Act 2023, your medical history is being recorded with your explicit consent for this clinical OPD consultation.',
    ta: 'வணக்கம். உங்கள் மருத்துவ வரலாறு உங்கள் ஒப்புதலுடன் பாதுகாப்பாக பதிவு செய்யப்படுகிறது.',
    te: 'నమస్కారం. మీ సమ్మతితో మీ వైద్య చరిత్ర సురక్షితంగా రికార్డ్ చేయబడుతోంది.',
    bn: 'নমস্কার। আপনার স্বাস্থ্য ইতিহাস আপনার সম্মতিতে সুরক্ষিতভাবে নথিভুক্ত করা হচ্ছে।',
    mr: 'नमस्कार. डिजिटल डेटा संरक्षण कायद्यांतर्गत तुमची वैद्यकीय माहिती सुरक्षित ठेवली जाईल.',
    gu: 'નમસ્તે. તમારી તબીબી માહિતી તમારી સંમતિથી સુરક્ષિત રીતે રેકોર્ડ કરવામાં આવી રહી છે.',
    kn: 'ನಮಸ್ಕಾರ. ನಿಮ್ಮ ಸಮ್ಮತಿಯೊಂದಿಗೆ ನಿಮ್ಮ ವೈದ್ಯಕೀಯ ಇತಿಹಾಸವನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ದಾಖಲಿಸಲಾಗುತ್ತಿದೆ.',
    pa: 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ। ਤੁਹਾਡੀ ਸਿਹਤ ਸੰਬੰਧੀ ਜਾਣਕਾਰੀ ਤੁਹਾਡੀ ਸਹਿਮਤੀ ਨਾਲ ਸੁਰੱਖਿਅਤ ਰੱਖੀ ਜਾਵੇਗੀ।',
  };

  const toggleConsentAudio = async () => {
    if (isPlayingConsentAudio) {
      stopSpeaking();
      setIsPlayingConsentAudio(false);
    } else {
      setIsPlayingConsentAudio(true);
      await speakText(consentAudioText[selectedLanguage] || consentAudioText.hi, selectedLanguage);
      setIsPlayingConsentAudio(false);
    }
  };

  const handleSelectSample = (sample: PatientProfile) => {
    onUpdatePatient({
      ...sample,
      tokenNumber: `${opdMode === 'ayush' ? 'AYU' : 'OPD'}-${Math.floor(100 + Math.random() * 900)}`,
      registeredAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
  };

  if (guidedStep) {
    const SmartphoneIcon = Smartphone;
    const UserIcon = User;
    const QrCodeIcon = QrCode;
    const ShieldCheckIcon = ShieldCheck;
    const Volume2Icon = Volume2;
    const VolumeXIcon = VolumeX;
    const ZapIcon = Zap;

    return (
      <div className="max-w-3xl mx-auto py-4 px-4">
        {/* Step 2: Patient Name / ID */}
        {guidedStep === 2 && (
          <div className="space-y-5">
            {/* Instruction Callout */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg relative overflow-hidden">
              <div className="absolute -right-8 -top-8 w-32 h-32 bg-blue-500/10 rounded-full blur-xl pointer-events-none" />
              <h2 className="text-xl font-bold text-white mb-1 tracking-tight">{t('patientNameAndId', selectedLanguage)}</h2>
              <p className="text-sm text-slate-300">{t('instrName', selectedLanguage)}</p>
              
              {/* Quick Demo Case Selector */}
              <div className="bg-slate-800/60 border border-slate-700 p-3 rounded-xl mt-4">
                <p className="text-xs font-semibold text-slate-300 flex items-center mb-2">
                  <ZapIcon className="w-3.5 h-3.5 mr-1 text-amber-400" />
                  1-Click Demo Profiles:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {SAMPLE_PATIENTS.map((sample) => (
                    <button
                      key={sample.abhaId}
                      id={`load-sample-${sample.name.toLowerCase().replace(/\s+/g, '-')}`}
                      onClick={() => handleSelectSample(sample)}
                      className={`text-xs px-2.5 py-1 rounded-lg border transition ${
                        patient.name === sample.name
                          ? 'bg-blue-600 text-white border-blue-400 shadow'
                          : 'bg-slate-700/60 text-slate-300 border-slate-600 hover:bg-slate-700'
                      }`}
                    >
                      {sample.name.split(' ')[0]} ({sample.gender === 'Female' ? 'F' : 'M'}, {sample.age}Y)
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Inputs Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-5">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {t('selectCheckInMethod', selectedLanguage)}
                </span>
                <div className="flex bg-slate-800 p-0.5 rounded-lg text-xs">
                  <button
                    id="tab-abha"
                    onClick={() => setActiveInputTab('abha')}
                    className={`px-3 py-1.5 rounded-md font-semibold transition ${
                      activeInputTab === 'abha' ? 'bg-blue-600 text-white' : 'text-slate-400'
                    }`}
                  >
                    ABHA ID
                  </button>
                  <button
                    id="tab-manual"
                    onClick={() => setActiveInputTab('manual')}
                    className={`px-3 py-1.5 rounded-md font-semibold transition ${
                      activeInputTab === 'manual' ? 'bg-blue-600 text-white' : 'text-slate-400'
                    }`}
                  >
                    Manual / Token
                  </button>
                </div>
              </div>

              {activeInputTab === 'abha' ? (
                <div className="space-y-5">
                  <div className="bg-blue-950/40 border border-blue-800/50 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold">
                        <QrCodeIcon className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-xs text-blue-300 font-medium">ABHA Health Card Linked</p>
                        <p className="text-base font-mono text-white font-semibold">
                          {patient.abhaId || '91-4829-1094-8201'}
                        </p>
                      </div>
                    </div>
                    <span className="bg-emerald-500/20 text-emerald-300 text-xs px-3 py-1.5 rounded-full border border-emerald-500/30 flex items-center">
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                      ABDM Verified
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-slate-350">{t('patientNameLabel', selectedLanguage)}</label>
                      <div className="relative">
                        <UserIcon className="w-5 h-5 text-slate-550 absolute left-3 top-3" />
                        <input
                          id="patient-name-input"
                          type="text"
                          value={patient.name}
                          onChange={(e) => onUpdatePatient({ name: e.target.value })}
                          placeholder="e.g. Rameshwar Prasad Sharma"
                          className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-base rounded-xl pl-10 pr-3 py-2.5 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-slate-350">{t('mobileLabel', selectedLanguage)}</label>
                      <div className="relative">
                        <SmartphoneIcon className="w-5 h-5 text-slate-550 absolute left-3 top-3" />
                        <input
                          id="patient-mobile-input"
                          type="text"
                          value={patient.mobile}
                          onChange={(e) => onUpdatePatient({ mobile: e.target.value })}
                          placeholder="+91 98765 43210"
                          className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-base rounded-xl pl-10 pr-3 py-2.5 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-350">{t('patientNameLabel', selectedLanguage)}</label>
                    <input
                      id="patient-name-manual-input"
                      type="text"
                      value={patient.name}
                      onChange={(e) => onUpdatePatient({ name: e.target.value })}
                      placeholder="e.g. Rameshwar Prasad"
                      className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-base rounded-xl px-3 py-2.5 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-350">{t('tokenNumberLabel', selectedLanguage)}</label>
                    <input
                      id="patient-token-input"
                      type="text"
                      value={patient.tokenNumber}
                      onChange={(e) => onUpdatePatient({ tokenNumber: e.target.value })}
                      placeholder="OPD-123"
                      className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-base rounded-xl px-3 py-2.5 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step 3: Language Selection */}
        {guidedStep === 3 && (
          <div className="space-y-5">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
              <h2 className="text-xl font-bold text-white mb-1 tracking-tight">{t('selectLanguageLabel', selectedLanguage)}</h2>
              <p className="text-sm text-slate-300">{t('instrLanguage', selectedLanguage)}</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {INDIAN_LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    id={`lang-tile-${lang.code}`}
                    onClick={() => onLanguageChange(lang.code)}
                    className={`p-4 rounded-xl border text-center transition-all flex flex-col items-center justify-center cursor-pointer ${
                      selectedLanguage === lang.code
                        ? 'bg-blue-600/30 border-blue-400 text-blue-250 ring-2 ring-blue-500/30 font-bold scale-102 shadow-md'
                        : 'bg-slate-800/70 border-slate-700/80 text-slate-300 hover:bg-slate-800 hover:border-slate-600 hover:scale-101'
                    }`}
                  >
                    <span className="text-lg font-bold">{lang.nativeName}</span>
                    <span className="text-xs text-slate-405 font-normal mt-0.5">{lang.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Basic Patient Details */}
        {guidedStep === 4 && (
          <div className="space-y-5">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
              <h2 className="text-xl font-bold text-white mb-1 tracking-tight">{t('basicPatientDetails', selectedLanguage)}</h2>
              <p className="text-sm text-slate-300">{t('instrDetails', selectedLanguage)}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Form entries */}
              <div className="md:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-350">{t('ageLabel', selectedLanguage)}</label>
                    <input
                      id="patient-age-input"
                      type="number"
                      value={patient.age}
                      onChange={(e) => onUpdatePatient({ age: parseInt(e.target.value) || 0 })}
                      className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-base rounded-xl px-3 py-2.5 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-350">{t('genderLabel', selectedLanguage)}</label>
                    <select
                      id="patient-gender-select"
                      value={patient.gender}
                      aria-label="Select Patient Gender"
                      onChange={(e) => onUpdatePatient({ gender: e.target.value as any })}
                      className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-base rounded-xl px-3 py-2.5 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                    >
                      <option value="Male">{t('male', selectedLanguage)}</option>
                      <option value="Female">{t('female', selectedLanguage)}</option>
                      <option value="Other">{t('otherGender', selectedLanguage)}</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-350">{t('opdClinicalDepartment', selectedLanguage)}</label>
                  <select
                    id="patient-dept-select"
                    value={patient.department}
                    aria-label="Select OPD Clinical Department"
                    onChange={(e) => onUpdatePatient({ department: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-base rounded-xl px-3 py-2.5 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                  >
                    <option value="Cardiology & General Medicine">Cardiology & Medicine</option>
                    <option value="AYUSH - Kayachikitsa & Panchakarma">AYUSH (Ayurveda OPD)</option>
                    <option value="Pulmonology & Chest Clinic">Pulmonology (Chest)</option>
                    <option value="Orthopedics & Joint Clinic">Orthopedics</option>
                    <option value="Gastroenterology">Gastroenterology</option>
                    <option value="Endocrinology & Diabetes">Diabetes & Endocrine</option>
                  </select>
                </div>
              </div>

              {/* Consent check */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="inline-flex items-center text-xs font-bold text-emerald-400">
                      <ShieldCheckIcon className="w-4 h-4 mr-1" />
                      {t('consentTitle', selectedLanguage)}
                    </span>

                    {/* Audio Explanation Button */}
                    <button
                      id="consent-audio-btn"
                      onClick={toggleConsentAudio}
                      className="px-2 py-1 rounded-lg bg-slate-800 text-blue-300 hover:bg-slate-700 text-xs flex items-center border border-slate-700 transition cursor-pointer"
                      title="Listen to consent explanation"
                    >
                      {isPlayingConsentAudio ? (
                        <>
                          <VolumeXIcon className="w-3.5 h-3.5 mr-1 text-rose-400 animate-pulse" />
                          {t('stopVoiceBtn', selectedLanguage)}
                        </>
                      ) : (
                        <>
                          <Volume2Icon className="w-3.5 h-3.5 mr-1 text-blue-400" />
                          {t('listenConsentBtn', selectedLanguage)}
                        </>
                      )}
                    </button>
                  </div>

                  <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3 text-xs text-slate-350 space-y-2 mb-4 leading-relaxed">
                    <p>
                      <strong>{t('consentNoticeLabel', selectedLanguage)}</strong>{' '}
                      {consentAudioText[selectedLanguage] || consentAudioText.en}
                    </p>
                  </div>

                  {/* Consent Checkbox */}
                  <label
                    htmlFor="consent-checkbox"
                    className="flex items-start space-x-3 p-3 bg-slate-800/50 border border-slate-700/80 rounded-xl cursor-pointer hover:bg-slate-800 transition"
                  >
                    <input
                      id="consent-checkbox"
                      type="checkbox"
                      checked={patient.consentGranted}
                      onChange={(e) => onUpdatePatient({ consentGranted: e.target.checked })}
                      className="mt-0.5 w-4 h-4 text-blue-600 bg-slate-900 border-slate-700 rounded focus:ring-blue-500"
                    />
                    <span className="text-xs text-slate-205 font-medium">
                      {t('consentBody', selectedLanguage)}
                    </span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-6 px-4">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-900/50 via-indigo-900/40 to-slate-900 border border-blue-500/30 rounded-2xl p-6 mb-6 shadow-xl relative overflow-hidden">
        <div className="absolute -right-8 -top-8 w-40 h-40 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 bg-blue-500/20 text-blue-300 px-3 py-1 rounded-full text-xs font-semibold border border-blue-500/30 mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t('step1BannerTitle', selectedLanguage)}</span>
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              {t('step1Heading', selectedLanguage)}
            </h2>
            <p className="text-sm text-slate-300 mt-1 max-w-xl">
              {t('step1Subheading', selectedLanguage)}
            </p>
          </div>

          {/* Quick Demo Case Selector */}
          <div className="bg-slate-800/90 border border-slate-700 p-3 rounded-xl">
            <p className="text-xs font-semibold text-slate-300 flex items-center mb-2">
              <Zap className="w-3.5 h-3.5 mr-1 text-amber-400" />
              1-Click Demo Profiles:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {SAMPLE_PATIENTS.map((sample) => (
                <button
                  key={sample.abhaId}
                  id={`load-sample-${sample.name.toLowerCase().replace(/\s+/g, '-')}`}
                  onClick={() => handleSelectSample(sample)}
                  className={`text-xs px-2.5 py-1 rounded-lg border transition ${
                    patient.name === sample.name
                      ? 'bg-blue-600 text-white border-blue-400 shadow'
                      : 'bg-slate-700/60 text-slate-300 border-slate-600 hover:bg-slate-700'
                  }`}
                >
                  {sample.name.split(' ')[0]} ({sample.gender === 'Female' ? 'F' : 'M'}, {sample.age}Y)
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left 2 Cols: Form & ABHA */}
        <div className="md:col-span-2 space-y-6">
          {/* Language Selection Grid */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
              {t('selectLanguageLabel', selectedLanguage)}
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {INDIAN_LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  id={`lang-tile-${lang.code}`}
                  onClick={() => onLanguageChange(lang.code)}
                  className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center ${
                    selectedLanguage === lang.code
                      ? 'bg-blue-600/30 border-blue-400 text-blue-200 ring-2 ring-blue-500/30 font-bold'
                      : 'bg-slate-800/70 border-slate-700/80 text-slate-300 hover:bg-slate-800 hover:border-slate-600'
                  }`}
                >
                  <span className="text-base font-semibold">{lang.nativeName}</span>
                  <span className="text-[11px] text-slate-400 font-normal">{lang.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Identification Details */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                {t('patientIdentityLabel', selectedLanguage)}
              </label>
              <div className="flex bg-slate-800 p-0.5 rounded-lg text-xs">
                <button
                  id="tab-abha"
                  onClick={() => setActiveInputTab('abha')}
                  className={`px-3 py-1 rounded-md font-medium transition ${
                    activeInputTab === 'abha' ? 'bg-blue-600 text-white' : 'text-slate-400'
                  }`}
                >
                  ABHA ID
                </button>
                <button
                  id="tab-manual"
                  onClick={() => setActiveInputTab('manual')}
                  className={`px-3 py-1 rounded-md font-medium transition ${
                    activeInputTab === 'manual' ? 'bg-blue-600 text-white' : 'text-slate-400'
                  }`}
                >
                  Manual / Token
                </button>
              </div>
            </div>

            {activeInputTab === 'abha' ? (
              <div className="space-y-4">
                <div className="bg-blue-950/40 border border-blue-800/50 rounded-xl p-3 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold">
                      <QrCode className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs text-blue-300 font-medium">ABHA Health Card Linked</p>
                      <p className="text-sm font-mono text-white font-semibold">
                        {patient.abhaId || '91-4829-1094-8201'}
                      </p>
                    </div>
                  </div>
                  <span className="bg-emerald-500/20 text-emerald-300 text-xs px-2 py-1 rounded-full border border-emerald-500/30 flex items-center">
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                    ABDM Verified
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">{t('patientNameLabel', selectedLanguage)}</label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                      <input
                        id="patient-name-input"
                        type="text"
                        value={patient.name}
                        onChange={(e) => onUpdatePatient({ name: e.target.value })}
                        placeholder="e.g. Rameshwar Prasad Sharma"
                        className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-sm rounded-xl pl-9 pr-3 py-2 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1">{t('mobileLabel', selectedLanguage)}</label>
                    <div className="relative">
                      <Smartphone className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                      <input
                        id="patient-mobile-input"
                        type="text"
                        value={patient.mobile}
                        onChange={(e) => onUpdatePatient({ mobile: e.target.value })}
                        placeholder="+91 98765 43210"
                        className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-sm rounded-xl pl-9 pr-3 py-2 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">{t('patientNameLabel', selectedLanguage)}</label>
                  <input
                    id="patient-name-manual-input"
                    type="text"
                    value={patient.name}
                    onChange={(e) => onUpdatePatient({ name: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-sm rounded-xl px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">{t('tokenNumberLabel', selectedLanguage)}</label>
                  <input
                    id="patient-token-input"
                    type="text"
                    value={patient.tokenNumber}
                    onChange={(e) => onUpdatePatient({ tokenNumber: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-sm rounded-xl px-3 py-2"
                  />
                </div>
              </div>
            )}

            {/* Age, Gender & Department Row */}
            <div className="grid grid-cols-3 gap-3 mt-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">{t('ageLabel', selectedLanguage)}</label>
                <input
                  id="patient-age-input"
                  type="number"
                  value={patient.age}
                  onChange={(e) => onUpdatePatient({ age: parseInt(e.target.value) || 0 })}
                  className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-sm rounded-xl px-3 py-2 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">{t('genderLabel', selectedLanguage)}</label>
                <select
                  id="patient-gender-select"
                  value={patient.gender}
                  aria-label="Select Patient Gender"
                  onChange={(e) => onUpdatePatient({ gender: e.target.value as any })}
                  className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-sm rounded-xl px-3 py-2 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                >
                  <option value="Male">{t('male', selectedLanguage)}</option>
                  <option value="Female">{t('female', selectedLanguage)}</option>
                  <option value="Other">{t('otherGender', selectedLanguage)}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">OPD Department</label>
                <select
                  id="patient-dept-select"
                  value={patient.department}
                  aria-label="Select OPD Clinical Department"
                  onChange={(e) => onUpdatePatient({ department: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-sm rounded-xl px-3 py-2 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                >
                  <option value="Cardiology & General Medicine">Cardiology & Medicine</option>
                  <option value="AYUSH - Kayachikitsa & Panchakarma">AYUSH (Ayurveda OPD)</option>
                  <option value="Pulmonology & Chest Clinic">Pulmonology (Chest)</option>
                  <option value="Orthopedics & Joint Clinic">Orthopedics</option>
                  <option value="Gastroenterology">Gastroenterology</option>
                  <option value="Endocrinology & Diabetes">Diabetes & Endocrine</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Right 1 Col: DPDPA 2023 Consent & Launch */}
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col justify-between h-full">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="inline-flex items-center text-xs font-bold text-emerald-400">
                  <ShieldCheck className="w-4 h-4 mr-1" />
                  {t('consentTitle', selectedLanguage)}
                </span>

                {/* Audio Explanation Button */}
                <button
                  id="consent-audio-btn"
                  onClick={toggleConsentAudio}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 text-blue-300 hover:bg-slate-700 text-xs flex items-center border border-slate-700 transition"
                  title="Listen to consent explanation in selected language"
                >
                  {isPlayingConsentAudio ? (
                    <>
                      <VolumeX className="w-3.5 h-3.5 mr-1 text-rose-400 animate-pulse" />
                      {t('stopVoiceBtn', selectedLanguage)}
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5 mr-1 text-blue-400" />
                      {t('listenConsentBtn', selectedLanguage)}
                    </>
                  )}
                </button>
              </div>

              <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3 text-xs text-slate-300 space-y-2 mb-4 leading-relaxed">
                <p>
                  <strong>{selectedLanguage === 'hi' ? 'सहमति सूचना:' : 'Consent Notice:'}</strong>{' '}
                  {consentAudioText[selectedLanguage] || consentAudioText.en}
                </p>
                <p className="text-[11px] text-slate-400">
                  • Data is stored ephemerally and transmitted to your attending physician's HIS station via ABDM FHIR standard.
                </p>
              </div>

              {/* Consent Checkbox */}
              <label
                htmlFor="consent-checkbox"
                className="flex items-start space-x-3 p-3 bg-slate-800/50 border border-slate-700/80 rounded-xl cursor-pointer hover:bg-slate-800 transition"
              >
                <input
                  id="consent-checkbox"
                  type="checkbox"
                  checked={patient.consentGranted}
                  onChange={(e) => onUpdatePatient({ consentGranted: e.target.checked })}
                  className="mt-0.5 w-4 h-4 text-blue-600 bg-slate-900 border-slate-700 rounded focus:ring-blue-500"
                />
                <span className="text-xs text-slate-200 font-medium">
                  {t('consentBody', selectedLanguage)}
                </span>
              </label>
            </div>

            {/* Launch Next Step Button */}
            <div className="mt-6 pt-4 border-t border-slate-800">
              <button
                id="proceed-to-interview-btn"
                onClick={onProceed}
                disabled={!patient.consentGranted || !patient.name}
                className={`w-full py-3.5 px-4 rounded-xl font-bold text-sm flex items-center justify-center space-x-2 shadow-lg transition-all ${
                  patient.consentGranted && patient.name
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-blue-600/30'
                    : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                }`}
              >
                <span>{t('proceedToInterviewBtn', selectedLanguage)}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <p className="text-[11px] text-center text-slate-500 mt-2">
                Token: <strong className="text-slate-300">{patient.tokenNumber}</strong> • Wait Time ~ 4 min
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
