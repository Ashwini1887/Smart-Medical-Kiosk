/**
 * MediKiosk - Type Definitions
 * National Digital Health & AYUSH Clinical Intake Platform
 */

export type LanguageCode = 'hi' | 'en' | 'ta' | 'te' | 'bn' | 'mr' | 'gu' | 'kn' | 'pa';

export interface LanguageOption {
  code: LanguageCode;
  name: string;
  nativeName: string;
  flagText: string;
}

export type OPDMode = 'allopathy' | 'ayush';

export type TriagePriority = 'P1_EMERGENCY' | 'P2_URGENT' | 'P3_ROUTINE';

export interface PatientProfile {
  patient_id?: string;
  session_id?: string;
  abhaId: string;
  abhaAddress?: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  mobile: string;
  state: string;
  department: string;
  tokenNumber: string;
  registeredAt: string;
  isAbhaVerified: boolean;
  consentGranted: boolean;
  consentTimestamp?: string;
  ayushSpecific?: {
    preferredStream: 'Ayurveda' | 'Yoga' | 'Unani' | 'Siddha' | 'Homeopathy';
    priorAyushTreatment: boolean;
  };
}

export interface QuickOption {
  label: string;
  englishLabel?: string;
  value: string;
  icon?: string;
}

export interface RedFlagAlert {
  isDetected: boolean;
  severity: 'CRITICAL' | 'URGENT' | 'ROUTINE';
  alertMessage: string;
  recommendedAction: string;
  detectedAt?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'ai' | 'patient';
  text: string;
  textEnglish?: string;
  audioPromptText?: string;
  timestamp: string;
  category?: string;
  quickOptions?: QuickOption[];
  redFlag?: RedFlagAlert;
  isAudioPlaying?: boolean;
}

export interface ExtractedMedication {
  name: string;
  dosage: string;
  frequency: string;
  timing?: string;
  duration?: string;
  instructions?: string;
  source?: string;
  status?: 'Active' | 'Discontinued' | 'Unconfirmed';
  uses?: string;
  usesLanguage?: LanguageCode;
  verificationRequired?: boolean;
  unconfirmedMessage?: string;
}

export interface ExtractedInvestigation {
  testName: string;
  value: string;
  unit: string;
  referenceRange: string;
  isAbnormal: boolean;
  flag: 'HIGH' | 'LOW' | 'NORMAL' | 'CRITICAL';
  significance?: string;
}

export interface ClinicalAlert {
  type: 'ABNORMAL_LAB' | 'DRUG_WARNING' | 'CHRONIC_CONDITION' | 'EMERGENCY_RED_FLAG';
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  message: string;
}

export interface DigitizedMedicalDocument {
  id: string;
  fileName: string;
  fileSize: string;
  documentType: 'Prescription' | 'Lab Report' | 'Discharge Summary' | 'Imaging/Diagnostic' | 'AYUSH Record';
  documentDate: string;
  hospitalOrDoctor: string;
  summary: string;
  previewUrl: string;
  diagnoses: string[];
  medications: ExtractedMedication[];
  investigations: ExtractedInvestigation[];
  clinicalAlerts: ClinicalAlert[];
  uploadedAt: string;
  rawOcrConfidence: number;
}

export interface AyushAssessment {
  prakriti: string;
  vikriti?: string;
  agni: 'Manda' | 'Tikshna' | 'Visham' | 'Sama' | string;
  koshtha: 'Krura' | 'Mrudu' | 'Madhyama' | string;
  aharaViharaFactors?: string;
  dashavidhaSummary?: string;
  prakritiBreakdown?: {
    vata: number;
    pitta: number;
    kapha: number;
  };
}

export interface PhysicianClinicalSummary {
  triagePriority: TriagePriority;
  triageReason: string;
  chiefComplaintSummary: string;
  hpiSummary: string;
  pastMedicalHistory: string[];
  pastSurgicalHistory: string[];
  currentMedicationsReconciled: ExtractedMedication[];
  knownAllergies: Array<{ allergen: string; reaction: string; severity: 'Mild' | 'Moderate' | 'Severe' }>;
  familyAndSocialHistory: {
    familyHistory: string[];
    tobaccoUse: string;
    alcoholUse: string;
    dietType: string;
    occupation: string;
  };
  reviewOfSystems: {
    cardiovascular?: string;
    respiratory?: string;
    gastrointestinal?: string;
    neurological?: string;
    musculoskeletal?: string;
    endocrine?: string;
    others?: string;
  };
  ayushAssessment?: AyushAssessment;
  documentTimelineSummary: Array<{
    date: string;
    documentType: string;
    keyFindings: string;
    facility: string;
  }>;
  abnormalLabSummary: ExtractedInvestigation[];
  physicianDifferentialConsiderations: string[];
  suggestedImmediateNextSteps: string[];
  fhirBundleJson?: any;
  generatedAt: string;
  physicianVerified?: boolean;
  physicianNotes?: string;
}

export type ReconciledMedicationCategory = 'ADDED' | 'REMOVED' | 'CHANGED' | 'UNCHANGED';

export type MedicationChangeType =
  | 'DOSAGE_INCREASE'
  | 'DOSAGE_DECREASE'
  | 'FREQUENCY_CHANGE'
  | 'FORMULATION_SWITCH'
  | 'SUBSTITUTION'
  | 'NEW_INITIATION'
  | 'DISCONTINUED'
  | 'CONTINUED';

export interface ReconciledMedicationItem {
  id: string;
  category: ReconciledMedicationCategory;
  drugName: string;
  genericName?: string;
  therapeuticClass?: string;
  oldDetails?: {
    dosage: string;
    frequency: string;
    duration?: string;
    instructions?: string;
    source?: string;
  };
  currentDetails?: {
    dosage: string;
    frequency: string;
    duration?: string;
    instructions?: string;
    source?: string;
  };
  changeType: MedicationChangeType;
  changeSummary?: string;
  clinicalRationale: string;
  actionRequired?: 'CONFIRM_WITH_PATIENT' | 'MONITOR_RENAL' | 'COUNSEL_ON_TIMING' | 'CHECK_ADHERENCE' | 'TAPER_CAUTION' | 'NONE';
  safetyAlerts?: string[];
}

export interface MedicationDiscrepancyAlert {
  id: string;
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  title: string;
  description: string;
  drugsInvolved: string[];
  recommendation: string;
}

export interface MedicationReconciliationResult {
  reconciledAt: string;
  patientId?: string;
  patientName?: string;
  totalOldMedications: number;
  totalCurrentMedications: number;
  addedCount: number;
  removedCount: number;
  changedCount: number;
  unchangedCount: number;
  items: ReconciledMedicationItem[];
  discrepancyAlerts: MedicationDiscrepancyAlert[];
  summaryNarrative: string;
  abdmFhirMedicationBundle?: any;
}

export type ActiveAppView = 'kiosk_patient' | 'doctor_station' | 'triage_monitor' | 'abdm_fhir_explorer' | 'medication_reconciliation';
