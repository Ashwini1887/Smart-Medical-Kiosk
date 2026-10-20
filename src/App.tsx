/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { KioskStepIndicator } from './components/KioskStepIndicator';
import { PatientIdentification } from './components/PatientIdentification';
import { ConversationalIntakeEngine } from './components/ConversationalIntakeEngine';
import { DocumentDigitizerEngine } from './components/DocumentDigitizerEngine';
import { PatientReviewAndSubmit } from './components/PatientReviewAndSubmit';
import { DoctorConsultationStation } from './components/DoctorConsultationStation';
import { TriageLiveMonitor } from './components/TriageLiveMonitor';
import { AbdmFhirExplorer } from './components/AbdmFhirExplorer';
import { MedicationReconciliationEngine } from './components/MedicationReconciliationEngine';
import { NavigationGuidance } from './components/NavigationGuidance';
import { getNavigationGuidance } from './utils/navigationGuidance';
import { 
  ArrowLeft, 
  ArrowRight, 
  Play, 
  Volume2, 
  VolumeX, 
  ShieldCheck, 
  CheckCircle2, 
  User, 
  FileText, 
  CheckSquare, 
  MessageSquareText, 
  Home, 
  Loader2, 
  Sparkles, 
  HeartPulse, 
  Stethoscope 
} from 'lucide-react';
import { t } from './utils/translations';
import { speakText, stopSpeaking, setCurrentSpeechLanguage } from './utils/speech';
import {
  ActiveAppView,
  ChatMessage,
  DigitizedMedicalDocument,
  LanguageCode,
  OPDMode,
  PatientProfile,
  PhysicianClinicalSummary,
  RedFlagAlert,
} from './types';
import { SAMPLE_PATIENTS, createSampleDocumentImage } from './data/mockData';

// Welcome / Start Screen Component
const WelcomeScreen: React.FC<{ onStart: () => void; selectedLanguage: LanguageCode }> = ({ onStart, selectedLanguage }) => {
  return (
    <div className="max-w-3xl mx-auto py-12 px-4 text-center">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute -right-16 -top-16 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-16 -bottom-16 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="w-24 h-24 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 text-white flex items-center justify-center mx-auto mb-6 shadow-xl shadow-blue-500/20 ring-4 ring-blue-500/15 animate-pulse">
          <HeartPulse className="w-12 h-12" />
        </div>

        <h1 className="text-4xl font-extrabold text-white tracking-tight mb-3">
          {t('welcomeTitle', selectedLanguage)}
        </h1>
        <p className="text-base text-slate-300 max-w-xl mx-auto mb-8 leading-relaxed">
          {t('welcomeSubtitle', selectedLanguage)}
        </p>

        <div className="bg-slate-950 border border-slate-800/80 rounded-2xl p-5 max-w-lg mx-auto mb-8 text-left space-y-2.5">
          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">
            {t('howItWorks', selectedLanguage)}
          </p>
          <div className="grid grid-cols-1 gap-2.5 text-sm text-slate-300">
            <div className="flex items-center space-x-3">
              <span className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 text-xs font-bold flex items-center justify-center shrink-0">1</span>
              <span>{t('howItWorksStep1', selectedLanguage)}</span>
            </div>
            <div className="flex items-center space-x-3">
              <span className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 text-xs font-bold flex items-center justify-center shrink-0">2</span>
              <span>{t('howItWorksStep2', selectedLanguage)}</span>
            </div>
            <div className="flex items-center space-x-3">
              <span className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 text-xs font-bold flex items-center justify-center shrink-0">3</span>
              <span>{t('howItWorksStep3', selectedLanguage)}</span>
            </div>
            <div className="flex items-center space-x-3">
              <span className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 text-xs font-bold flex items-center justify-center shrink-0">4</span>
              <span>{t('howItWorksStep4', selectedLanguage)}</span>
            </div>
          </div>
        </div>

        <button
          id="welcome-start-checkin-btn"
          onClick={onStart}
          className="px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-lg rounded-2xl shadow-lg shadow-blue-500/20 hover:scale-102 active:scale-98 transition flex items-center justify-center space-x-3.5 mx-auto cursor-pointer ring-4 ring-blue-400/40 ring-offset-2 ring-offset-slate-900 animate-pulse"
        >
          <Play className="w-5 h-5 fill-current" />
          <span>{t('btnStartCheckIn', selectedLanguage)}</span>
        </button>
      </div>
    </div>
  );
};

// Review & Confirm Screen Component
const ReviewConfirmScreen: React.FC<{
  patient: PatientProfile;
  documents: DigitizedMedicalDocument[];
  transcript: ChatMessage[];
  selectedLanguage: LanguageCode;
  onSubmit: () => void;
}> = ({ patient, documents, transcript, selectedLanguage, onSubmit }) => {
  return (
    <div className="max-w-3xl mx-auto py-6 px-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight flex items-center">
            <CheckSquare className="w-6 h-6 mr-2 text-blue-400" />
            {t('reviewConfirmTitle', selectedLanguage)}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            {t('reviewConfirmSubtitle', selectedLanguage)}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Patient Profile Details Card */}
          <div className="bg-slate-950/80 border border-slate-800/85 rounded-2xl p-4 space-y-3.5">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center">
              <User className="w-4 h-4 mr-1.5 text-blue-400" />
              {t('patientInfoCardTitle', selectedLanguage)}
            </h3>
            <div className="space-y-2 text-sm text-slate-200">
              <div className="flex justify-between border-b border-slate-800 pb-1.5">
                <span className="text-slate-400">{t('patientNameLabel', selectedLanguage)}:</span>
                <span className="font-bold text-white">{patient.name || 'N/A'}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-1.5">
                <span className="text-slate-400">{t('ageLabel', selectedLanguage)} / {t('genderLabel', selectedLanguage)}:</span>
                <span>{patient.age} Y / {patient.gender === 'Female' ? t('female', selectedLanguage) : t('male', selectedLanguage)}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-1.5">
                <span className="text-slate-400">{t('mobileLabel', selectedLanguage)}:</span>
                <span className="font-mono">{patient.mobile || 'N/A'}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-1.5">
                <span className="text-slate-400">ABHA ID:</span>
                <span className="font-mono text-blue-300">{patient.abhaId || 'Linked'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">{t('opdClinicalDepartment', selectedLanguage)}:</span>
                <span className="text-emerald-400 font-semibold">{patient.department}</span>
              </div>
            </div>
          </div>

          {/* Scanned Records Card */}
          <div className="bg-slate-950/80 border border-slate-800/85 rounded-2xl p-4 space-y-3.5 flex flex-col justify-between">
            <div>
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center">
                <FileText className="w-4 h-4 mr-1.5 text-amber-400" />
                {t('medicalDocsCardTitle', selectedLanguage)}
              </h3>
              
              {documents.length === 0 ? (
                <p className="text-xs text-slate-400 italic py-5 text-center">
                  {t('noDocsUploaded', selectedLanguage)}
                </p>
              ) : (
                <div className="space-y-1.5 max-h-32 overflow-y-auto mt-2 pr-1">
                  {documents.map((d) => (
                    <div key={d.id} className="text-xs bg-slate-900 border border-slate-800 p-2 rounded-lg flex items-center justify-between">
                      <span className="truncate text-slate-200 font-medium">{d.fileName}</span>
                      <span className="text-[10px] bg-amber-500/20 text-amber-300 px-1.5 py-0.2 rounded shrink-0 ml-1">
                        {d.documentType}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-emerald-950/30 border border-emerald-500/20 rounded-xl p-2.5 text-[11px] text-emerald-300 flex items-center mt-3">
              <ShieldCheck className="w-4 h-4 mr-1.5 text-emerald-400 shrink-0" />
              <span>{t('abdmPrivacyNotice', selectedLanguage)}</span>
            </div>
          </div>
        </div>

        {/* Symptoms Summary */}
        <div className="bg-slate-950/80 border border-slate-800/85 rounded-2xl p-4 space-y-3">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center">
            <MessageSquareText className="w-4 h-4 mr-1.5 text-indigo-405" />
            {t('intakeSynopsisTitle', selectedLanguage)}
          </h3>

          {transcript.filter(m => m.sender === 'patient').length === 0 ? (
            <p className="text-xs text-slate-400 italic py-2">
              {t('noSymptomsRecorded', selectedLanguage)}
            </p>
          ) : (
            <div className="text-xs space-y-2 max-h-40 overflow-y-auto bg-slate-900/60 p-3 rounded-xl border border-slate-800 leading-relaxed text-slate-350">
              {transcript.filter(m => m.sender === 'patient').slice(0, 3).map((m, idx) => (
                <p key={m.id}>
                  • <strong>Ans {idx + 1}:</strong> {m.text}
                </p>
              ))}
              {transcript.filter(m => m.sender === 'patient').length > 3 && (
                <p className="text-[10px] text-slate-550 italic pl-3">
                  +{transcript.filter(m => m.sender === 'patient').length - 3} more answers...
                </p>
              )}
            </div>
          )}
        </div>

        {/* Prompt to Submit */}
        <div className="pt-2 text-center border-t border-slate-850 flex flex-col items-center">
          <button
            onClick={onSubmit}
            className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-base rounded-2xl shadow-lg shadow-emerald-600/20 flex items-center justify-center space-x-2 transition cursor-pointer"
          >
            <CheckCircle2 className="w-5 h-5" />
            <span>{t('btnSubmitDoctor', selectedLanguage)}</span>
          </button>
          <p className="text-[11px] text-slate-500 mt-2">
            {t('submitToDoctorNotice', selectedLanguage)}
          </p>
        </div>
      </div>
    </div>
  );
};

// Submission Loader Component
const SubmissionLoader: React.FC<{ selectedLanguage: LanguageCode; progress: number }> = ({ selectedLanguage, progress }) => {
  return (
    <div className="max-w-md mx-auto py-16 px-4 text-center">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-xl flex flex-col items-center space-y-6">
        <Loader2 className="w-16 h-16 text-blue-500 animate-spin" />
        
        <div>
          <h3 className="text-xl font-bold text-white tracking-tight">
            {t('submittingTitle', selectedLanguage)}
          </h3>
          <p className="text-sm text-slate-400 mt-2 leading-relaxed">
            {t('submittingSubtitle', selectedLanguage)}
          </p>
        </div>

        <div className="w-full bg-slate-850 h-1.5 rounded-full overflow-hidden relative">
          <div className="bg-blue-500 h-full rounded-full transition-all duration-150" style={{ width: `${progress}%` }} />
        </div>

        <p className="text-xs text-slate-500">
          SECURE TRANSIT • ABDM R4 COMPLIANT
        </p>
      </div>
    </div>
  );
};

export default function App() {
  const [currentView, setCurrentView] = useState<ActiveAppView>('kiosk_patient');
  const [kioskStep, setKioskStep] = useState<number>(1);
  const [maxAccessibleStep, setMaxAccessibleStep] = useState<number>(1);
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageCode>('hi');
  const [opdMode, setOpdMode] = useState<OPDMode>('allopathy');

  // Immediate language switch handler: halts previous audio immediately
  const handleLanguageChange = (lang: LanguageCode) => {
    stopSpeaking();
    setCurrentSpeechLanguage(lang);
    setSelectedLanguage(lang);
  };

  // Active Patient Profile
  const [activePatient, setActivePatient] = useState<PatientProfile>(SAMPLE_PATIENTS[0]);

  // Conversational History Transcript
  const [transcript, setTranscript] = useState<ChatMessage[]>([]);
  const [extractedHistoryData, setExtractedHistoryData] = useState<any>({});

  // Digitized Medical Documents
  const [documents, setDocuments] = useState<DigitizedMedicalDocument[]>([]);

  // Synthesized Physician Clinical Summary
  const [physicianSummary, setPhysicianSummary] = useState<PhysicianClinicalSummary | null>(null);
  const [isSummaryLoading, setIsSummaryLoading] = useState<boolean>(false);

  // Red Flag Alert
  const [hasRedFlag, setHasRedFlag] = useState<boolean>(false);
  const [activeRedFlag, setActiveRedFlag] = useState<RedFlagAlert | null>(null);

  // Global Voice Guidance state
  const [globalVoiceGuide, setGlobalVoiceGuide] = useState<boolean>(true);
  const [submitProgress, setSubmitProgress] = useState<number>(0);

  // Dynamic next-step navigation guidance
  const navGuidance = getNavigationGuidance(
    kioskStep,
    activePatient,
    selectedLanguage,
    { isDocUploaded: documents.length > 0, isInterviewComplete: kioskStep >= 7 }
  );

  // Trigger voice guidance on step changes
  useEffect(() => {
    setCurrentSpeechLanguage(selectedLanguage);
    if (currentView !== 'kiosk_patient') {
      stopSpeaking();
      return;
    }

    let speechTimer: any = null;
    const speakStepInstruction = async () => {
      if (globalVoiceGuide && navGuidance.speechText) {
        stopSpeaking();
        speechTimer = setTimeout(() => {
          speakText(navGuidance.speechText, selectedLanguage);
        }, 300);
      }
    };

    speakStepInstruction();

    return () => {
      if (speechTimer) clearTimeout(speechTimer);
      stopSpeaking();
    };
  }, [kioskStep, selectedLanguage, globalVoiceGuide, currentView, activePatient.name, activePatient.consentGranted]);

  // Handle Step 8 Timer automatic transition
  useEffect(() => {
    if (kioskStep === 8) {
      setSubmitProgress(0);
      const interval = setInterval(() => {
        setSubmitProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            return 100;
          }
          return prev + 10;
        });
      }, 180);

      const timer = setTimeout(() => {
        setKioskStep(9);
        setMaxAccessibleStep(9);
      }, 2000);

      return () => {
        clearInterval(interval);
        clearTimeout(timer);
      };
    }
  }, [kioskStep]);

  // Auto-generate Physician Summary when needed
  const generateSummary = async (
    patientData = activePatient,
    historyData = extractedHistoryData,
    docsData = documents,
    transcriptData = transcript,
    mode = opdMode
  ) => {
    setIsSummaryLoading(true);
    try {
      const response = await fetch('/api/summary/generate-physician-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientProfile: patientData,
          historyData: historyData,
          digitizedDocuments: docsData,
          conversationTranscript: transcriptData,
          opdMode: mode,
        }),
      });

      const json = await response.json();
      if (json.success && json.data) {
        setPhysicianSummary(json.data);
      }
    } catch (err) {
      console.error('Failed to generate physician summary:', err);
    } finally {
      setIsSummaryLoading(false);
    }
  };

  // Handler for Updating Patient Profile
  const handleUpdatePatient = (updated: Partial<PatientProfile>) => {
    setActivePatient((prev) => ({ ...prev, ...updated }));
  };

  // Step 4 -> Step 5 (registers patient and starts new session in DB)
  const handleRegisterPatientAndNext = async () => {
    try {
      const patientRes = await fetch('/api/patients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: activePatient.name,
          age: activePatient.age,
          gender: activePatient.gender,
          phone: activePatient.mobile,
          language: selectedLanguage,
          abha_id: activePatient.abhaId,
          mobile: activePatient.mobile,
          state: activePatient.state,
          department: activePatient.department,
          token_number: activePatient.tokenNumber,
          registered_at: activePatient.registeredAt,
          consent_granted: activePatient.consentGranted,
          patient_id: activePatient.patient_id || null,
        }),
      });
      const patientJson = await patientRes.json();
      if (patientJson && patientJson.patient_id) {
        const patientId = patientJson.patient_id;
        
        let sessionId = activePatient.session_id;
        if (!sessionId) {
          // Create session only if it doesn't already exist
          const sessionRes = await fetch(`/api/patients/${patientId}/sessions`, {
            method: 'POST',
          });
          const sessionJson = await sessionRes.json();
          sessionId = sessionJson.session_id;
        }
        
        setActivePatient((prev) => ({
          ...prev,
          patient_id: patientId,
          session_id: sessionId,
        }));
      }
    } catch (err) {
      console.error("Failed to initialize patient and session in database:", err);
    }
    setKioskStep(5);
    setMaxAccessibleStep((prev) => Math.max(prev, 5));
  };

  // Unified continue button logic for steps 1-4
  const handleContinue = async () => {
    if (kioskStep === 1) {
      setKioskStep(2);
      setMaxAccessibleStep((prev) => Math.max(prev, 2));
    } else if (kioskStep === 2) {
      if (activePatient.name.trim()) {
        setKioskStep(3);
        setMaxAccessibleStep((prev) => Math.max(prev, 3));
      }
    } else if (kioskStep === 3) {
      setKioskStep(4);
      setMaxAccessibleStep((prev) => Math.max(prev, 4));
    } else if (kioskStep === 4) {
      if (activePatient.name && activePatient.consentGranted) {
        await handleRegisterPatientAndNext();
      }
    }
  };

  const handleGoBack = () => {
    if (kioskStep > 1) {
      setKioskStep(kioskStep - 1);
    }
  };

  // Step 6 (AI Questions Complete) -> Step 7 (Review & Confirm)
  const handleProceedToDocs = (extractedHistory: any, chatTranscript: ChatMessage[]) => {
    setExtractedHistoryData(extractedHistory);
    setTranscript(chatTranscript);
    setKioskStep(7);
    setMaxAccessibleStep((prev) => Math.max(prev, 7));
    
    // Generate physician summary in background so it's ready for success screen
    generateSummary(activePatient, extractedHistory, documents, chatTranscript, opdMode);
    
    // Save clinical history to DB
    if (activePatient.patient_id && activePatient.session_id) {
      fetch('/api/clinical-histories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patient_id: activePatient.patient_id,
          session_id: activePatient.session_id,
          chief_complaint: extractedHistory.chiefComplaint,
          hpi: extractedHistory.hpi || '',
          past_medical_history: extractedHistory.pastMedicalConditions?.join(', '),
          surgical_history: extractedHistory.surgicalHistory || '',
          medications: extractedHistory.currentMedications?.join(', '),
          allergies: extractedHistory.allergies?.join(', '),
          family_history: extractedHistory.familyHistory || '',
          social_history: extractedHistory.socialHistory || '',
          review_of_systems: extractedHistory.reviewOfSystems || '',
          red_flags: extractedHistory.redFlags || '',
        }),
      }).catch((err) => console.error('Failed to save clinical history:', err));
    }
  };

  // Step 5 -> Step 6
  const handleProceedToSummary = async () => {
    setKioskStep(6);
    setMaxAccessibleStep((prev) => Math.max(prev, 6));
  };

  // Red flag emergency trigger
  const handleRedFlagDetected = (alert: RedFlagAlert) => {
    setHasRedFlag(true);
    setActiveRedFlag(alert);
  };

  // Select patient from live triage queue feed
  const handleSelectPatient = async (patientId: string) => {
    setPhysicianSummary(null);
    try {
      // 1. Fetch patient profile
      const patientRes = await fetch(`/api/patients/${patientId}`);
      const patientJson = await patientRes.json();
      if (!patientJson || !patientJson.patient_id) {
        console.error("Patient not found");
        return;
      }
      
      const selectedPatient: PatientProfile = {
        abhaId: patientJson.abha_id || "",
        name: patientJson.name,
        age: patientJson.age,
        gender: patientJson.gender,
        mobile: patientJson.mobile || patientJson.phone || "",
        state: patientJson.state || "Delhi NCR",
        department: patientJson.department || "General Medicine",
        tokenNumber: patientJson.token_number || "",
        registeredAt: patientJson.registered_at || "",
        isAbhaVerified: true,
        consentGranted: patientJson.consent_granted || false,
        patient_id: patientJson.patient_id,
      };
      
      // 2. Fetch sessions to get the latest session_id
      const sessionsRes = await fetch(`/api/patients/${patientId}/sessions`);
      const sessionsJson = await sessionsRes.json();
      let sessionId = "";
      if (Array.isArray(sessionsJson) && sessionsJson.length > 0) {
        sessionId = sessionsJson[0].session_id;
      } else {
        // Create a session if none exists
        const createSessionRes = await fetch(`/api/patients/${patientId}/sessions`, { method: 'POST' });
        const createSessionJson = await createSessionRes.json();
        sessionId = createSessionJson.session_id;
      }
      
      selectedPatient.session_id = sessionId;
      setActivePatient(selectedPatient);
      
      // 3. Fetch conversation history
      const convRes = await fetch(`/api/conversations?patient_id=${patientId}&session_id=${sessionId}`);
      const convJson = await convRes.json();
      let transcriptData: ChatMessage[] = [];
      if (Array.isArray(convJson)) {
        transcriptData = convJson.map((m: any) => ({
          id: m.id.toString(),
          sender: m.role === 'user' ? 'patient' : 'ai',
          text: m.message,
          timestamp: m.created_at,
        }));
        setTranscript(transcriptData);
      } else {
        setTranscript([]);
      }
      
      // 4. Fetch clinical history
      const histRes = await fetch(`/api/clinical-histories?patient_id=${patientId}&session_id=${sessionId}`);
      let historyData = {};
      if (histRes.ok) {
        const histJson = await histRes.json();
        historyData = {
          chiefComplaint: histJson.chief_complaint || '',
          hpi: histJson.hpi || '',
          pastMedicalConditions: histJson.past_medical_history ? histJson.past_medical_history.split(', ') : [],
          surgicalHistory: histJson.surgical_history || '',
          currentMedications: histJson.medications ? histJson.medications.split(', ') : [],
          allergies: histJson.allergies ? histJson.allergies.split(', ') : [],
          familyHistory: histJson.family_history || '',
          socialHistory: histJson.social_history || '',
          reviewOfSystems: histJson.review_of_systems || '',
          redFlags: histJson.red_flags || '',
        };
        setExtractedHistoryData(historyData);
      } else {
        setExtractedHistoryData({});
      }
      
      // 5. Fetch documents
      const docsRes = await fetch(`/api/documents?patient_id=${patientId}&session_id=${sessionId}`);
      const docsJson = await docsRes.json();
      let docsData: DigitizedMedicalDocument[] = [];
      if (Array.isArray(docsJson)) {
        docsData = docsJson.map((d: any) => ({
          id: d.document_id,
          fileName: d.file_name,
          fileSize: "Unknown",
          documentType: d.document_type,
          documentDate: d.upload_timestamp,
          hospitalOrDoctor: "Unknown",
          summary: d.ocr_text || "",
          previewUrl: `/api/documents/${d.document_id}/file`,
          diagnoses: d.extraction_result ? JSON.parse(d.extraction_result).diagnoses || [] : [],
          medications: d.extraction_result ? JSON.parse(d.extraction_result).medications || [] : [],
          investigations: d.extraction_result ? JSON.parse(d.extraction_result).investigations || [] : [],
          clinicalAlerts: d.extraction_result ? JSON.parse(d.extraction_result).clinicalAlerts || [] : [],
          uploadedAt: d.upload_timestamp,
          rawOcrConfidence: d.rawOcrConfidence || 98.0,
        }));
        setDocuments(docsData);
      } else {
        setDocuments([]);
      }

      // 6. Generate/load physician summary
      await generateSummary(selectedPatient, historyData, docsData, transcriptData, opdMode);
      
      // Finally switch the view to doctor station
      setCurrentView('doctor_station');
    } catch (err) {
      console.error("Failed to load patient details:", err);
    }
  };

  // Reset Session (Wipes transient kiosk data for next patient)
  const handleResetSession = () => {
    setActivePatient({
      abhaId: `91-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}`,
      name: '',
      age: 45,
      gender: 'Male',
      mobile: '+91 ',
      state: 'Delhi NCR',
      department: opdMode === 'ayush' ? 'AYUSH - Kayachikitsa' : 'General Medicine',
      tokenNumber: `${opdMode === 'ayush' ? 'AYU' : 'OPD'}-${Math.floor(100 + Math.random() * 900)}`,
      registeredAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isAbhaVerified: true,
      consentGranted: false,
    });
    setTranscript([]);
    setExtractedHistoryData({});
    setDocuments([]);
    setPhysicianSummary(null);
    setHasRedFlag(false);
    setActiveRedFlag(null);
    setKioskStep(1);
    setMaxAccessibleStep(1);
    setCurrentView('kiosk_patient');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Top Header */}
      <Header
        currentView={currentView}
        onViewChange={setCurrentView}
        selectedLanguage={selectedLanguage}
        onLanguageChange={handleLanguageChange}
        opdMode={opdMode}
        onOpdModeChange={(mode) => {
          setOpdMode(mode);
          if (mode === 'ayush') {
            handleUpdatePatient({
              department: 'AYUSH - Kayachikitsa & Panchakarma',
              tokenNumber: `AYU-${Math.floor(100 + Math.random() * 900)}`,
            });
          } else {
            handleUpdatePatient({
              department: 'Cardiology & General Medicine',
              tokenNumber: `OPD-${Math.floor(100 + Math.random() * 900)}`,
            });
          }
        }}
        activePatient={activePatient}
        hasRedFlag={hasRedFlag}
        onResetSession={handleResetSession}
      />

      {/* Patient Kiosk Step Indicator */}
      {currentView === 'kiosk_patient' && (
        <KioskStepIndicator
          currentStep={kioskStep}
          onStepClick={(s) => setKioskStep(s)}
          maxAccessibleStep={maxAccessibleStep}
          selectedLanguage={selectedLanguage}
        />
      )}

      {/* Smart Next-Step Navigation Guidance */}
      {currentView === 'kiosk_patient' && (
        <div className="max-w-4xl mx-auto px-4 pt-3 pb-1">
          <NavigationGuidance
            guidance={navGuidance}
            selectedLanguage={selectedLanguage}
            onPlayAudio={() => speakText(navGuidance.speechText, selectedLanguage)}
          />
        </div>
      )}

      {/* Main Viewport Content */}
      <main className="flex-1 pb-8">
        {currentView === 'kiosk_patient' && (
          <>
            {kioskStep === 1 && (
              <WelcomeScreen
                onStart={handleContinue}
                selectedLanguage={selectedLanguage}
              />
            )}

            {kioskStep === 2 && (
              <PatientIdentification
                patient={activePatient}
                onUpdatePatient={handleUpdatePatient}
                selectedLanguage={selectedLanguage}
                onLanguageChange={handleLanguageChange}
                opdMode={opdMode}
                onOpdModeChange={setOpdMode}
                onProceed={handleContinue}
                guidedStep={2}
              />
            )}

            {kioskStep === 3 && (
              <PatientIdentification
                patient={activePatient}
                onUpdatePatient={handleUpdatePatient}
                selectedLanguage={selectedLanguage}
                onLanguageChange={handleLanguageChange}
                opdMode={opdMode}
                onOpdModeChange={setOpdMode}
                onProceed={handleContinue}
                guidedStep={3}
              />
            )}

            {kioskStep === 4 && (
              <PatientIdentification
                patient={activePatient}
                onUpdatePatient={handleUpdatePatient}
                selectedLanguage={selectedLanguage}
                onLanguageChange={handleLanguageChange}
                opdMode={opdMode}
                onOpdModeChange={setOpdMode}
                onProceed={handleContinue}
                guidedStep={4}
              />
            )}

            {kioskStep === 5 && (
              <DocumentDigitizerEngine
                patient={activePatient}
                documents={documents}
                onUpdateDocuments={setDocuments}
                selectedLanguage={selectedLanguage}
                opdMode={opdMode}
                onProceedToSummary={handleProceedToSummary}
                guided={true}
              />
            )}

            {kioskStep === 6 && (
              <ConversationalIntakeEngine
                patient={activePatient}
                selectedLanguage={selectedLanguage}
                opdMode={opdMode}
                onProceedToDocs={handleProceedToDocs}
                onRedFlagDetected={handleRedFlagDetected}
                guided={true}
              />
            )}

            {kioskStep === 7 && (
              <ReviewConfirmScreen
                patient={activePatient}
                documents={documents}
                transcript={transcript}
                selectedLanguage={selectedLanguage}
                onSubmit={() => setKioskStep(8)}
              />
            )}

            {kioskStep === 8 && (
              <SubmissionLoader
                selectedLanguage={selectedLanguage}
                progress={submitProgress}
              />
            )}

            {kioskStep === 9 && (
              <PatientReviewAndSubmit
                patient={activePatient}
                selectedLanguage={selectedLanguage}
                opdMode={opdMode}
                transcript={transcript}
                documents={documents}
                summary={physicianSummary}
                onOpenDoctorStation={() => setCurrentView('doctor_station')}
              />
            )}
          </>
        )}

        {currentView === 'doctor_station' && (
          <DoctorConsultationStation
            patient={activePatient}
            summary={physicianSummary}
            documents={documents}
            opdMode={opdMode}
            onUpdateSummary={setPhysicianSummary}
            onOpenFhirExplorer={() => setCurrentView('abdm_fhir_explorer')}
            isLoading={isSummaryLoading}
            onRetrySummary={() => generateSummary(activePatient, extractedHistoryData, documents, transcript, opdMode)}
          />
        )}

        {currentView === 'triage_monitor' && (
          <TriageLiveMonitor
            currentPatient={activePatient}
            hasRedFlag={hasRedFlag}
            activeRedFlag={activeRedFlag}
            onSelectPatient={handleSelectPatient}
          />
        )}

        {currentView === 'abdm_fhir_explorer' && (
          <AbdmFhirExplorer
            patient={activePatient}
            summary={physicianSummary}
          />
        )}

        {currentView === 'medication_reconciliation' && (
          <MedicationReconciliationEngine
            patient={activePatient}
            documents={documents}
            extractedMedications={physicianSummary?.currentMedicationsReconciled || []}
            selectedLanguage={selectedLanguage}
            opdMode={opdMode}
            onOpenFhirExplorer={() => setCurrentView('abdm_fhir_explorer')}
          />
        )}
      </main>

      {/* Guided Bottom Navigation Bar */}
      {currentView === 'kiosk_patient' && kioskStep >= 2 && kioskStep <= 7 && (
        <div className="bg-slate-900 border-t border-slate-800 py-4 px-4 sticky bottom-0 z-40 shadow-lg print:hidden">
          <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
            
            {/* Go Back Button */}
            <button
              onClick={handleGoBack}
              className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm flex items-center space-x-2 transition cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t('btnGoBack', selectedLanguage)}</span>
            </button>

            {/* Global Speaker Toggle */}
            <button
              onClick={() => setGlobalVoiceGuide(!globalVoiceGuide)}
              className={`px-4 py-3 rounded-xl border text-xs font-semibold flex items-center space-x-2 transition cursor-pointer ${
                globalVoiceGuide
                  ? 'bg-blue-600/10 border-blue-500/30 text-blue-300 hover:bg-blue-600/20'
                  : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'
              }`}
            >
              {globalVoiceGuide ? (
                <>
                  <Volume2 className="w-4 h-4 text-blue-400 animate-pulse" />
                  <span>{t('voiceOn', selectedLanguage)}</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-4 h-4 text-slate-500" />
                  <span>{t('voiceOff', selectedLanguage)}</span>
                </>
              )}
            </button>

            {/* Restart/Home option */}
            <button
              onClick={handleResetSession}
              className="px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white font-bold text-sm flex items-center space-x-2 transition cursor-pointer"
              title="Restart check-in for new patient"
            >
              <Home className="w-4 h-4" />
              <span className="hidden sm:inline">{t('btnHomeRestart', selectedLanguage)}</span>
            </button>

            {/* Action buttons mapping dynamically based on step */}
            {kioskStep !== 5 && kioskStep !== 6 && kioskStep !== 7 && (
              <button
                id="kiosk-continue-btn"
                onClick={handleContinue}
                disabled={
                  kioskStep === 2 ? !activePatient.name :
                  kioskStep === 4 ? (!activePatient.consentGranted || !activePatient.name) : false
                }
                className={`px-6 py-3 rounded-xl font-bold text-sm flex items-center space-x-2 shadow-md transition cursor-pointer ${
                  (kioskStep === 2 && !activePatient.name) || 
                  (kioskStep === 4 && (!activePatient.consentGranted || !activePatient.name))
                    ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed opacity-60'
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-blue-500/20 ring-4 ring-blue-400/40 ring-offset-2 ring-offset-slate-900 animate-pulse'
                }`}
              >
                <span>{t('btnContinue', selectedLanguage)}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            {kioskStep === 5 && (
              <div className="flex items-center space-x-2">
                <button
                  id="kiosk-skip-report-btn"
                  onClick={() => setKioskStep(6)}
                  className="px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-350 font-bold text-sm transition cursor-pointer"
                >
                  {t('btnSkipReport', selectedLanguage)}
                </button>
                <button
                  id="kiosk-start-questions-btn"
                  onClick={() => setKioskStep(6)}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm flex items-center space-x-2 shadow-md transition cursor-pointer ring-4 ring-blue-400/40 ring-offset-2 ring-offset-slate-900 animate-pulse"
                >
                  <span>{t('btnStartQuestions', selectedLanguage)}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {kioskStep === 6 && (
              <button
                id="kiosk-review-answers-btn"
                onClick={() => {
                  const finishBtn = document.getElementById('finish-interview-btn');
                  if (finishBtn) {
                    finishBtn.click();
                  } else {
                    setKioskStep(7);
                  }
                }}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm flex items-center space-x-2 shadow-md transition cursor-pointer ring-4 ring-emerald-400/40 ring-offset-2 ring-offset-slate-900 animate-pulse"
              >
                <span>{t('btnReviewAnswers', selectedLanguage)}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            {kioskStep === 7 && (
              <button
                id="kiosk-submit-doctor-btn"
                onClick={() => setKioskStep(8)}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm flex items-center space-x-2 shadow-md transition cursor-pointer ring-4 ring-emerald-400/40 ring-offset-2 ring-offset-slate-900 animate-pulse"
              >
                <span>{t('btnSubmitDoctor', selectedLanguage)}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

          </div>
        </div>
      )}
    </div>
  );
}
