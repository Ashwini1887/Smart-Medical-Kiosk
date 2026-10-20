import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Volume2,
  VolumeX,
  QrCode,
  Printer,
  ShieldCheck,
  Stethoscope,
  ArrowRight,
  Sparkles,
  Building2,
  Clock,
  User,
  HeartPulse,
  Pill,
  AlertCircle,
} from 'lucide-react';
import {
  ChatMessage,
  DigitizedMedicalDocument,
  LanguageCode,
  OPDMode,
  PatientProfile,
  PhysicianClinicalSummary,
  ExtractedMedication,
} from '../types';
import { speakText, stopSpeaking } from '../utils/speech';
import { t, getPatientSalutation } from '../utils/translations';
import { getMedicineUse } from '../utils/medicineKnowledge';

interface PatientReviewAndSubmitProps {
  patient: PatientProfile;
  selectedLanguage: LanguageCode;
  opdMode: OPDMode;
  transcript: ChatMessage[];
  documents: DigitizedMedicalDocument[];
  summary: PhysicianClinicalSummary | null;
  onOpenDoctorStation: () => void;
}

export const PatientReviewAndSubmit: React.FC<PatientReviewAndSubmitProps> = ({
  patient,
  selectedLanguage,
  opdMode,
  transcript,
  documents,
  summary,
  onOpenDoctorStation,
}) => {
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isAbdmPushed, setIsAbdmPushed] = useState(false);
  const [apiMeds, setApiMeds] = useState<ExtractedMedication[]>([]);

  const salutation = getPatientSalutation(patient.name, patient.gender, selectedLanguage);

  // Fetch verified medicines from patient dashboard API if available
  useEffect(() => {
    const fetchDashboardMeds = async () => {
      const patientId = patient.patient_id;
      if (!patientId) return;
      try {
        const res = await fetch(`/api/patients/${patientId}/dashboard?language=${selectedLanguage}`);
        if (res.ok) {
          const data = await res.json();
          if (data.prescribedMedicines && Array.isArray(data.prescribedMedicines)) {
            setApiMeds(data.prescribedMedicines);
          }
        }
      } catch (e) {
        // Fallback to local session data
      }
    };
    fetchDashboardMeds();
  }, [patient.patient_id, selectedLanguage]);

  // Combine actual medicines from current session (reconciled summary, uploaded documents, or API)
  const combinedMeds: ExtractedMedication[] = React.useMemo(() => {
    const map = new Map<string, ExtractedMedication>();

    // 1. From Physician Reconciled Summary
    if (summary?.currentMedicationsReconciled) {
      for (const m of summary.currentMedicationsReconciled) {
        if (m.name && !map.has(m.name.toLowerCase().trim())) {
          map.set(m.name.toLowerCase().trim(), m);
        }
      }
    }

    // 2. From Digitized Medical Documents
    for (const doc of documents) {
      if (doc.medications) {
        for (const m of doc.medications) {
          if (m.name && !map.has(m.name.toLowerCase().trim())) {
            map.set(m.name.toLowerCase().trim(), m);
          }
        }
      }
    }

    // 3. From Dashboard API
    for (const m of apiMeds) {
      if (m.name && !map.has(m.name.toLowerCase().trim())) {
        map.set(m.name.toLowerCase().trim(), m);
      }
    }

    return Array.from(map.values());
  }, [summary, documents, apiMeds]);

  const getConfirmationAudio = () => {
    switch (selectedLanguage) {
      case 'ta':
        return `நன்றி ${patient.name}. உங்கள் மருத்துவ வரலாறு மற்றும் ${documents.length} ஆவணங்கள் மருத்துவருக்கு அனுப்பப்பட்டது. உங்கள் டோக்கன் எண் ${patient.tokenNumber}. அறை எண் 204-ல் காத்திருக்கவும்.`;
      case 'te':
        return `ధన్యవాదాలు ${patient.name}. మీ వైద్య చరిత్ర మరియు ${documents.length} పత్రాలు వైద్యుడికి పంపబడ్డాయి. మీ టోకెన్ సంఖ్య ${patient.tokenNumber}. దయచేసి గది 204 వద్ద వేచి ఉండండి.`;
      case 'bn':
        return `ধন্যবাদ ${patient.name}। আপনার স্বাস্থ্য ইতিহাস এবং ${documents.length}টি নথি চিকিৎসকের কাছে পাঠানো হয়েছে। আপনার টোকেন নম্বর ${patient.tokenNumber}। অনুগ্রহ করে ২০৪ নম্বর কক্ষের সামনে অপেক্ষা করুন।`;
      case 'mr':
        return `धन्यवाद ${patient.name}. तुमची वैद्यकीय माहिती आणि ${documents.length} कागदपत्रे डॉक्टरांकडे पाठवली आहेत. तुमचा टोकन नंबर ${patient.tokenNumber} आहे. कृपया रूम नंबर 204 बाहेर थांबा.`;
      case 'gu':
        return `આભાર ${patient.name}. તમારો તબીબી ઇતિહાસ અને ${documents.length} દસ્તાવેજો ડૉક્ટર પાસે મોકલી દેવાયા છે. તમારો ટોકન નંબર ${patient.tokenNumber} છે. કૃપા કરીને રૂમ ૨૦૪ બહાર રાહ જુઓ.`;
      case 'kn':
        return `ಧನ್ಯವಾದಗಳು ${patient.name}. ನಿಮ್ಮ ವೈದ್ಯಕೀಯ ವಿವರಗಳು ಮತ್ತು ${documents.length} ದಾಖಲೆಗಳನ್ನು ವೈದ್ಯರಿಗೆ ಕಳುಹಿಸಲಾಗಿದೆ. ನಿಮ್ಮ ಟೋಕನ್ ಸಂಖ್ಯೆ ${patient.tokenNumber}.`;
      case 'pa':
        return `ਧੰਨਵਾਦ ${patient.name}। ਤੁਹਾਡਾ ਸਿਹਤ ਰਿਕਾਰਡ ਅਤੇ ${documents.length} ਦਸਤਾਵੇਜ਼ ਡਾਕਟਰ ਕੋਲ ਭੇਜ ਦਿੱਤੇ ਗਏ ਹਨ। ਤੁਹਾਡਾ ਟੋਕਨ ਨੰਬਰ ${patient.tokenNumber} ਹੈ। ਕਮਰਾ 204 ਬਾਹਰ ਉਡੀਕ ਕਰੋ।`;
      case 'en':
        return `Thank you ${patient.name}. Your clinical history and ${documents.length} scanned documents have been securely pushed to your doctor's screen. Your token number is ${patient.tokenNumber}. Please wait outside Consultation Room 204.`;
      default: // hi
        return `धन्यवाद ${patient.name} जी। आपका क्लिनिकल इतिहास और ${documents.length} दस्तावेज सुरक्षित रूप से डॉक्टर के कंप्यूटर पर भेज दिए गए हैं। आपका टोकन नंबर ${patient.tokenNumber} है। कृपया ओपीडी कक्ष संख्या 204 के बाहर प्रतीक्षा करें।`;
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsAbdmPushed(true);
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  const handleAudioPlayback = async () => {
    if (isPlayingAudio) {
      stopSpeaking();
      setIsPlayingAudio(false);
    } else {
      setIsPlayingAudio(true);
      await speakText(getConfirmationAudio(), selectedLanguage);
      setIsPlayingAudio(false);
    }
  };

  const handlePrintTicket = () => {
    window.print();
  };

  return (
    <div className="max-w-4xl mx-auto py-6 px-4">
      {/* Success Notification Banner */}
      <div className="bg-gradient-to-r from-emerald-950/60 via-slate-900 to-emerald-950/40 border border-emerald-500/40 rounded-2xl p-6 mb-6 shadow-xl text-center relative overflow-hidden">
        <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto mb-3 ring-4 ring-emerald-500/10">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-bold text-white">
          {t('summarySuccessTitle', selectedLanguage)}
        </h2>
        <p className="text-sm text-emerald-300 mt-1 max-w-lg mx-auto">
          {t('summarySuccessSubtitle', selectedLanguage)}
        </p>

        {/* Audio confirmation prompt */}
        <div className="mt-4 flex justify-center">
          <button
            id="play-summary-audio-btn"
            onClick={handleAudioPlayback}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-blue-300 border border-slate-700 text-xs font-semibold flex items-center shadow transition cursor-pointer"
          >
            {isPlayingAudio ? (
              <>
                <VolumeX className="w-4 h-4 mr-2 text-rose-400 animate-pulse" />
                {t('stopVoiceBtn', selectedLanguage)}
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 mr-2 text-blue-400" />
                {t('listenConsentBtn', selectedLanguage)} ({patient.tokenNumber})
              </>
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Column: Printable OPD Token Slip */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg relative print:bg-white print:text-black">
          <div className="border-b border-dashed border-slate-700 pb-4 mb-4 text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              AIIMS NEW DELHI • OPD APEX CENTER
            </p>
            <p className="text-xs text-slate-500">ABDM Digital Health Check-In Token</p>

            {/* Token Badge */}
            <div className="my-3 py-3 px-4 bg-blue-500/10 border border-blue-500/30 rounded-xl inline-block">
              <span className="text-xs text-blue-300 font-semibold block uppercase">
                {t('tokenNumberLabel', selectedLanguage)}
              </span>
              <span className="text-3xl font-black text-white tracking-widest font-mono">
                {patient.tokenNumber}
              </span>
            </div>

            <p className="text-xs text-emerald-400 font-semibold flex items-center justify-center">
              <Building2 className="w-3.5 h-3.5 mr-1" />
              Assigned: Consultation Room 204 (OPD Block 4B)
            </p>
          </div>

          <div className="space-y-2 text-xs text-slate-300">
            <div className="flex justify-between py-1 border-b border-slate-800">
              <span className="text-slate-400">{t('patientNameLabel', selectedLanguage)}:</span>
              <span className="font-semibold text-white">{patient.name}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800">
              <span className="text-slate-400">{t('ageLabel', selectedLanguage)} / {t('genderLabel', selectedLanguage)}:</span>
              <span>
                {patient.age} Y / {patient.gender === 'Female' ? t('female', selectedLanguage) : t('male', selectedLanguage)}
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800">
              <span className="text-slate-400">ABHA ID:</span>
              <span className="font-mono text-blue-300">{patient.abhaId}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800">
              <span className="text-slate-400">OPD Stream:</span>
              <span className="font-semibold text-emerald-300">{patient.department}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800">
              <span className="text-slate-400">Scanned Documents:</span>
              <span>{documents.length} Medical Papers Digitized</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-400">Check-in Time:</span>
              <span>{patient.registeredAt} • Estimated Wait: 3-5 min</span>
            </div>
          </div>

          {/* Action Buttons on Slip */}
          <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between gap-2">
            <button
              id="print-token-slip-btn"
              onClick={handlePrintTicket}
              className="flex-1 py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold flex items-center justify-center border border-slate-700 transition cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 mr-1.5" />
              {t('printTokenBtn', selectedLanguage)}
            </button>
          </div>
        </div>

        {/* Right Column: ABDM Integration & Switch to Doctor Station */}
        <div className="space-y-6">
          {/* ABDM Sync Status Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center">
              <ShieldCheck className="w-4 h-4 mr-1.5 text-emerald-400" />
              ABDM National Health Network Status
            </h3>

            <div className="space-y-3">
              <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-3 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-white">ABHA Profile Linked</p>
                    <p className="text-[11px] text-slate-400 font-mono">{patient.abhaAddress || 'ramesh.sharma@abdm'}</p>
                  </div>
                </div>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded font-bold">
                  VERIFIED
                </span>
              </div>

              <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-3 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold">
                    <HeartPulse className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-white">FHIR R4 Bundle Synthesized</p>
                    <p className="text-[11px] text-slate-400">Condition, Observation & Meds mapped</p>
                  </div>
                </div>
                <span className="text-[10px] bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded font-bold">
                  READY
                </span>
              </div>
            </div>
          </div>

          {/* Direct CTA: See Doctor's Consultation View */}
          <div className="bg-gradient-to-tr from-indigo-900/40 to-blue-900/30 border border-indigo-500/30 rounded-2xl p-5 shadow-lg">
            <h3 className="text-sm font-bold text-white flex items-center mb-1">
              <Stethoscope className="w-4 h-4 mr-1.5 text-indigo-400" />
              Experience Physician Consultation View
            </h3>
            <p className="text-xs text-slate-300 mb-4 leading-relaxed">
              Switch immediately to the Doctor OPD Consultation Dashboard to view the complete 5-second clinical summary, abnormal lab flags, and timeline prepared from this kiosk intake.
            </p>

            <button
              id="switch-to-doctor-station-cta"
              onClick={onOpenDoctorStation}
              className="w-full py-3 px-4 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-600/30 flex items-center justify-center space-x-2 transition cursor-pointer ring-2 ring-indigo-400/40 animate-pulse"
            >
              <span>{t('openDoctorStationBtn', selectedLanguage)}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ============================================================ */}
      {/* CRITICAL FEATURE: MY PRESCRIBED MEDICINES ON PATIENT DASHBOARD */}
      {/* ============================================================ */}
      <div id="patient-prescribed-medicines-section" className="mt-8 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-5">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <Pill className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                {t('myPrescribedMedicines', selectedLanguage)}
              </h3>
              <p className="text-[11px] text-slate-400">
                {t('prescribedMedsSubtitle', selectedLanguage)}
              </p>
            </div>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 font-semibold">
            {combinedMeds.length} {t('medicinesUnitLabel', selectedLanguage)}
          </span>
        </div>

        {combinedMeds.length === 0 ? (
          <div className="py-8 px-4 text-center bg-slate-950/60 rounded-xl border border-dashed border-slate-800">
            <Pill className="w-8 h-8 mx-auto mb-2 text-slate-600" />
            <p className="text-sm text-slate-400 font-medium">
              {t('noMedicinesAvailable', selectedLanguage)}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {combinedMeds.map((med, idx) => {
              const useData = getMedicineUse(med.name, selectedLanguage);
              return (
                <div
                  key={idx}
                  className="bg-slate-950/90 border border-slate-800/90 rounded-xl p-4 flex flex-col justify-between hover:border-slate-700 transition shadow-inner"
                >
                  <div>
                    {/* Medicine Name */}
                    <div className="flex items-start justify-between gap-2 border-b border-slate-800/80 pb-2.5 mb-3">
                      <h4 className="text-sm font-bold text-white leading-tight">
                        {med.name}
                      </h4>
                      {useData.isConfirmed && (
                        <span className="text-[10px] bg-blue-500/20 text-blue-300 border border-blue-500/30 px-2 py-0.5 rounded font-semibold shrink-0">
                          {useData.normalizedName || 'Verified'}
                        </span>
                      )}
                    </div>

                    {/* Medicine Details: Dosage, Frequency, Duration */}
                    <div className="space-y-1.5 text-xs text-slate-300 mb-3">
                      <div className="flex justify-between">
                        <span className="text-slate-400 font-medium">{t('dosageLabel', selectedLanguage)}</span>
                        <span className="font-semibold text-slate-100">{med.dosage || '1 tablet'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400 font-medium">{t('frequencyLabel', selectedLanguage)}</span>
                        <span className="font-semibold text-slate-100">{med.frequency || 'As directed'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400 font-medium">{t('durationLabel', selectedLanguage)}</span>
                        <span className="font-semibold text-slate-100">{med.duration || 'As directed'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Uses Section */}
                  <div className="mt-2 pt-2.5 border-t border-slate-800/80">
                    <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wide block mb-1">
                      {t('usesLabel', selectedLanguage)}
                    </span>
                    {useData.isConfirmed && useData.uses ? (
                      <p className="text-xs text-slate-200 leading-relaxed bg-emerald-950/30 border border-emerald-500/20 p-2.5 rounded-lg">
                        {useData.uses}
                      </p>
                    ) : (
                      <div className="bg-amber-950/30 border border-amber-500/30 rounded-lg p-2.5 flex items-start space-x-1.5">
                        <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                        <p className="text-xs text-amber-200 leading-snug">
                          {useData.unconfirmedMessage}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

