import React, { useState } from 'react';
import {
  Stethoscope,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Activity,
  Pill,
  Clock,
  User,
  ShieldCheck,
  Edit3,
  Save,
  Printer,
  ChevronRight,
  Sparkles,
  Flame,
  Layers,
  Heart,
  Eye,
  Info,
  BadgeAlert,
  ArrowUpRight,
} from 'lucide-react';
import {
  DigitizedMedicalDocument,
  OPDMode,
  PatientProfile,
  PhysicianClinicalSummary,
  TriagePriority,
} from '../types';
import { MedicationReconciliationEngine } from './MedicationReconciliationEngine';

const ensureArray = (val: any): any[] => {
  if (Array.isArray(val)) return val;
  if (typeof val === 'string') {
    return val.split(',').map((s) => s.trim()).filter((s) => s);
  }
  return [];
};

interface DoctorConsultationStationProps {
  patient: PatientProfile;
  summary: PhysicianClinicalSummary | null;
  documents: DigitizedMedicalDocument[];
  opdMode: OPDMode;
  onUpdateSummary: (updated: PhysicianClinicalSummary) => void;
  onOpenFhirExplorer: () => void;
  isLoading?: boolean;
  onRetrySummary?: () => void;
}

export const DoctorConsultationStation: React.FC<DoctorConsultationStationProps> = ({
  patient,
  summary,
  documents,
  opdMode,
  onUpdateSummary,
  onOpenFhirExplorer,
  isLoading = false,
  onRetrySummary,
}) => {
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [physicianNotes, setPhysicianNotes] = useState(summary?.physicianNotes || '');
  const [isVerified, setIsVerified] = useState(summary?.physicianVerified || false);

  React.useEffect(() => {
    setPhysicianNotes(summary?.physicianNotes || '');
    setIsVerified(summary?.physicianVerified || false);
  }, [summary]);
  const [activeTab, setActiveTab] = useState<'clinical_summary' | 'documents_timeline' | 'medication_reconciliation' | 'ayush_pariksha' | 'differentials'>('clinical_summary');
  const [selectedDocPreview, setSelectedDocPreview] = useState<DigitizedMedicalDocument | null>(
    documents.length > 0 ? documents[0] : null
  );

  React.useEffect(() => {
    setSelectedDocPreview(documents.length > 0 ? documents[0] : null);
  }, [documents]);

  const handleSaveNotes = () => {
    if (summary) {
      onUpdateSummary({
        ...summary,
        physicianNotes: physicianNotes,
        physicianVerified: true,
      });
      setIsVerified(true);
      setIsEditingNotes(false);
    }
  };

  const priorityColorMap: Record<TriagePriority, { bg: string; text: string; border: string }> = {
    P1_EMERGENCY: { bg: 'bg-rose-500/20', text: 'text-rose-400', border: 'border-rose-500/50' },
    P2_URGENT: { bg: 'bg-amber-500/20', text: 'text-amber-400', border: 'border-amber-500/50' },
    P3_ROUTINE: { bg: 'bg-emerald-500/20', text: 'text-emerald-400', border: 'border-emerald-500/50' },
  };

  const priority = summary?.triagePriority || 'P3_ROUTINE';
  const priorityStyle = priorityColorMap[priority];

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto py-12 px-4 flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm text-slate-400 font-bold animate-pulse">Generating Physician Clinical Summary & Reconciling Records...</p>
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="max-w-7xl mx-auto py-12 px-4 flex flex-col items-center justify-center min-h-[400px] space-y-4 bg-slate-900 border border-slate-800 rounded-2xl">
        <AlertTriangle className="w-12 h-12 text-rose-400" />
        <p className="text-sm text-slate-200 font-bold">No summary found or generation failed</p>
        <p className="text-xs text-slate-400 max-w-md text-center">We could not retrieve or generate the clinical summary for this patient. You can try generating it again.</p>
        {onRetrySummary && (
          <button
            onClick={onRetrySummary}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition"
          >
            Retry Summary Generation
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-5 px-4">
      {/* Top Clinical Consultation Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 mb-5 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Patient Identity Header */}
        <div className="flex items-center space-x-3.5">
          <div className="w-12 h-12 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold text-lg">
            {patient.name.charAt(0)}
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-bold text-white">{patient.name}</h2>
              <span className="text-xs text-slate-400">
                {patient.age}Y • {patient.gender}
              </span>
              <span className="font-mono text-xs bg-slate-800 px-2 py-0.5 rounded text-blue-300 border border-slate-700 font-bold">
                Token: {patient.tokenNumber}
              </span>
              <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${priorityStyle.bg} ${priorityStyle.text} ${priorityStyle.border}`}>
                {priority.replace('_', ' ')}
              </span>
            </div>
            <div className="flex items-center space-x-3 text-xs text-slate-400 mt-1">
              <span>ABHA ID: <strong className="text-slate-300 font-mono">{patient.abhaId}</strong></span>
              <span>•</span>
              <span>OPD: <strong className="text-emerald-400">{patient.department}</strong></span>
              <span>•</span>
              <span>Intake Source: <strong>MediKiosk Self-Service Kiosk</strong></span>
            </div>
          </div>
        </div>

        {/* Doctor Actions */}
        <div className="flex items-center space-x-2">
          <button
            id="view-abdm-fhir-btn"
            onClick={onOpenFhirExplorer}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center transition"
          >
            <ShieldCheck className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
            ABDM FHIR Bundle
          </button>

          <button
            id="print-summary-btn"
            onClick={() => window.print()}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center transition"
          >
            <Printer className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
            Print Case Sheet
          </button>

          <button
            id="verify-summary-btn"
            onClick={() => {
              setIsVerified(!isVerified);
              if (summary) onUpdateSummary({ ...summary, physicianVerified: !isVerified });
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center transition shadow ${
              isVerified
                ? 'bg-emerald-600 text-white'
                : 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-500/20'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
            {isVerified ? 'Verified & Approved' : 'Verify & Accept History'}
          </button>
        </div>
      </div>

      {/* Navigation Sub-Tabs for Doctor */}
      <div className="flex border-b border-slate-800 mb-5 space-x-1">
        <button
          onClick={() => setActiveTab('clinical_summary')}
          className={`px-4 py-2.5 text-xs font-bold flex items-center border-b-2 transition ${
            activeTab === 'clinical_summary'
              ? 'border-blue-500 text-blue-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <FileText className="w-4 h-4 mr-2" />
          5-Second Physician Intake Summary
        </button>

        <button
          onClick={() => setActiveTab('documents_timeline')}
          className={`px-4 py-2.5 text-xs font-bold flex items-center border-b-2 transition ${
            activeTab === 'documents_timeline'
              ? 'border-blue-500 text-blue-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Clock className="w-4 h-4 mr-2" />
          Chronological Records Timeline ({documents.length})
        </button>

        <button
          id="doctor-tab-med-reconciliation"
          onClick={() => setActiveTab('medication_reconciliation')}
          className={`px-4 py-2.5 text-xs font-bold flex items-center border-b-2 transition ${
            activeTab === 'medication_reconciliation'
              ? 'border-teal-500 text-teal-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Pill className="w-4 h-4 mr-2 text-teal-400" />
          Medication Reconciliation (Old vs Current)
        </button>

        {opdMode === 'ayush' && (
          <button
            onClick={() => setActiveTab('ayush_pariksha')}
            className={`px-4 py-2.5 text-xs font-bold flex items-center border-b-2 transition ${
              activeTab === 'ayush_pariksha'
                ? 'border-emerald-500 text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-4 h-4 mr-2 text-amber-400" />
            Dashavidha & Ashtavidha Pariksha
          </button>
        )}

        <button
          onClick={() => setActiveTab('differentials')}
          className={`px-4 py-2.5 text-xs font-bold flex items-center border-b-2 transition ${
            activeTab === 'differentials'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Activity className="w-4 h-4 mr-2" />
          Differentials & Suggested Next Steps
        </button>
      </div>

      {/* Main Tab Content */}
      {activeTab === 'clinical_summary' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Column: Classical Clinical History (8 cols) */}
          <div className="lg:col-span-8 space-y-4">
            {/* 1. Chief Complaint & HPI Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-blue-400 flex items-center">
                  <Stethoscope className="w-4 h-4 mr-1.5" />
                  1. Chief Complaint (CC) & History of Present Illness (HPI)
                </h3>
                <span className="text-[11px] text-slate-400 font-mono">SOCRATES Structured</span>
              </div>

              <div className="bg-blue-950/30 border border-blue-800/40 rounded-xl p-3 text-xs text-blue-200">
                <strong className="text-white block mb-1">Chief Complaint:</strong>
                {summary?.chiefComplaintSummary || 'Retrosternal chest heaviness on exertion for 3 weeks, accompanied by dyspnea NYHA Class II.'}
              </div>

              <div className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 border border-slate-800/80 rounded-xl p-3.5">
                <strong className="text-slate-200 block mb-1">HPI Narrative:</strong>
                <p>
                  {summary?.hpiSummary ||
                    '58-year-old male presents with 3-week history of retrosternal compressive chest heaviness provoked by walking ~200 meters, relieved by resting within 5-10 minutes. Denies diaphoresis, syncope, or orthopnea. Known hypertensive and diabetic for 8 years with suboptimal compliance.'}
                </p>
              </div>
            </div>

            {/* 2. Past Medical & Surgical History */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center border-b border-slate-800 pb-2">
                <Activity className="w-4 h-4 mr-1.5 text-indigo-400" />
                2. Past Medical & Surgical History (PMHx / PSHx)
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-800/60 border border-slate-700/80 rounded-xl p-3">
                  <p className="font-semibold text-slate-200 mb-1">Medical Conditions:</p>
                  <ul className="list-disc list-inside text-slate-300 space-y-1">
                    {(summary?.pastMedicalHistory && ensureArray(summary.pastMedicalHistory).length > 0
                      ? ensureArray(summary.pastMedicalHistory)
                      : ['Type 2 Diabetes Mellitus (8 yrs)', 'Essential Hypertension (5 yrs)', 'Dyslipidemia']
                    ).map((cond, i) => (
                      <li key={i}>{cond}</li>
                    ))}
                  </ul>
                </div>

                <div className="bg-slate-800/60 border border-slate-700/80 rounded-xl p-3">
                  <p className="font-semibold text-slate-200 mb-1">Surgical / Interventional History:</p>
                  <ul className="list-disc list-inside text-slate-300 space-y-1">
                    {(summary?.pastSurgicalHistory && ensureArray(summary.pastSurgicalHistory).length > 0
                      ? ensureArray(summary.pastSurgicalHistory)
                      : ['PTCA + Drug-Eluting Stent (DES) to Mid LAD in Nov 2023']
                    ).map((surg, i) => (
                      <li key={i}>{surg}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* 3. Reconciled Medications & Allergies */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center">
                  <Pill className="w-4 h-4 mr-1.5" />
                  3. Reconciled Active Medications & Known Allergies
                </h3>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setActiveTab('medication_reconciliation')}
                    className="px-2.5 py-1 rounded-lg bg-teal-600/20 hover:bg-teal-600/30 text-teal-300 border border-teal-500/30 text-[11px] font-bold flex items-center gap-1 transition cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3 text-amber-300" />
                    Compare Old Rx vs Current Meds
                  </button>
                  <span className="text-[11px] text-slate-400 hidden sm:inline">Reconciled from Kiosk + Scans</span>
                </div>
              </div>

              {/* Allergies Highlight */}
              <div className="bg-rose-950/30 border border-rose-500/30 rounded-xl p-2.5 flex items-center justify-between text-xs">
                <span className="font-bold text-rose-300 flex items-center">
                  <AlertTriangle className="w-3.5 h-3.5 mr-1" />
                  Allergies:
                </span>
                <span className="text-slate-200 font-medium">
                  {summary?.knownAllergies && ensureArray(summary.knownAllergies).length > 0
                    ? ensureArray(summary.knownAllergies).map((a) => `${a.allergen || a} (${a.reaction || 'Reported'})`).join(', ')
                    : 'No Known Drug Allergies (NKDA) reported'}
                </span>
              </div>

              {/* Medication Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left text-slate-300">
                  <thead className="bg-slate-800 text-slate-400 font-semibold border-b border-slate-700">
                    <tr>
                      <th className="py-2 px-3">Medication Name</th>
                      <th className="py-2 px-3">Dosage & Frequency</th>
                      <th className="py-2 px-3">Verification Source</th>
                      <th className="py-2 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {summary?.currentMedicationsReconciled && ensureArray(summary.currentMedicationsReconciled).length > 0 ? (
                      ensureArray(summary.currentMedicationsReconciled).map((med, idx) => (
                        <tr key={idx} className="hover:bg-slate-800/40">
                          <td className="py-2 px-3 font-semibold text-blue-300">{med.name}</td>
                          <td className="py-2 px-3 text-slate-300">
                            {med.dosage} • {med.frequency}
                          </td>
                          <td className="py-2 px-3 text-slate-400">{med.source || 'Patient Reported'}</td>
                          <td className="py-2 px-3">
                            <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded font-medium border border-emerald-500/30">
                              {med.status || 'Active'}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="py-4 px-3 text-center">
                          <div className="flex items-center justify-center space-x-2 text-rose-400">
                            <AlertTriangle className="w-4 h-4 shrink-0" />
                            <div>
                              <span className="font-semibold text-rose-200">Extraction Failed / Unconfirmed: </span>
                              <span className="text-slate-400">No medications could be confidently identified or extracted.</span>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 4. Family & Social History + Review of Systems (ROS) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg text-xs space-y-2">
                <h4 className="font-bold text-slate-300 uppercase tracking-wider border-b border-slate-800 pb-1.5">
                  4. Family & Social History
                </h4>
                <p>
                  <strong>Family History:</strong>{' '}
                  <span className="text-slate-300">Father had CAD / MI at age 52; Mother had T2DM.</span>
                </p>
                <p>
                  <strong>Tobacco / Smoking:</strong>{' '}
                  <span className="text-slate-300">Non-smoker; Occasional Bidi history 10 yrs ago (Quit).</span>
                </p>
                <p>
                  <strong>Diet & Lifestyle:</strong>{' '}
                  <span className="text-slate-300">North Indian vegetarian, high carbohydrate, sedentary.</span>
                </p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg text-xs space-y-2">
                <h4 className="font-bold text-slate-300 uppercase tracking-wider border-b border-slate-800 pb-1.5">
                  5. Review of Systems (Pertinent Findings)
                </h4>
                <p>
                  <strong>Cardiovascular:</strong>{' '}
                  <span className="text-rose-300 font-medium">Positive for exertional angina; Negative for PND.</span>
                </p>
                <p>
                  <strong>Respiratory:</strong>{' '}
                  <span className="text-slate-300">Mild exertional dyspnea; No cough, hemoptysis or wheeze.</span>
                </p>
                <p>
                  <strong>GI & Renal:</strong>{' '}
                  <span className="text-slate-300">Normal bowel habits, no hematemesis, mild nocturia.</span>
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Abnormal Labs, Physician Notes & Quick Actions (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            {/* Out-of-Range Abnormal Lab Highlights */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-rose-400 flex items-center">
                  <BadgeAlert className="w-4 h-4 mr-1 text-rose-400" />
                  Abnormal Investigations Flags
                </h3>
              </div>

              <div className="space-y-2">
                {(summary?.abnormalLabSummary && ensureArray(summary.abnormalLabSummary).length > 0
                  ? ensureArray(summary.abnormalLabSummary)
                  : [
                      { testName: 'HbA1c (Glycosylated Hb)', value: '8.6%', referenceRange: '< 5.7%', flag: 'HIGH', isAbnormal: true },
                      { testName: 'Fasting Plasma Glucose', value: '178 mg/dL', referenceRange: '70 - 99', flag: 'HIGH', isAbnormal: true },
                      { testName: 'Serum Creatinine', value: '1.62 mg/dL', referenceRange: '0.7 - 1.2', flag: 'HIGH', isAbnormal: true },
                      { testName: 'LDL Cholesterol (Direct)', value: '163.9 mg/dL', referenceRange: '< 100', flag: 'HIGH', isAbnormal: true },
                    ]
                ).map((lab, idx) => (
                  <div
                    key={idx}
                    className="bg-rose-950/30 border border-rose-500/30 rounded-xl p-2.5 flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-bold text-white">{lab.testName}</p>
                      <p className="text-[11px] text-slate-400">Ref: {lab.referenceRange}</p>
                    </div>
                    <span className="text-xs font-mono font-bold text-rose-300 bg-rose-500/20 px-2 py-0.5 rounded border border-rose-500/40">
                      {lab.value} [{lab.flag}]
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Doctor's Interactive Note & Verification Box */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center">
                  <Edit3 className="w-3.5 h-3.5 mr-1 text-blue-400" />
                  Doctor's Clinical Notes & Rx Plan
                </h3>
              </div>

              <textarea
                id="physician-notes-textarea"
                rows={5}
                value={physicianNotes}
                onChange={(e) => setPhysicianNotes(e.target.value)}
                placeholder="Type physician impressions, physical exam findings (e.g. S1 S2 heard, no murmurs, chest clear), and treatment plan here..."
                className="w-full bg-slate-950 border border-slate-700 text-slate-100 text-xs rounded-xl p-3 focus:ring-1 focus:ring-blue-500 focus:outline-none placeholder:text-slate-600 leading-relaxed font-sans"
              />

              <div className="flex justify-end space-x-2">
                <button
                  id="save-doctor-notes-btn"
                  onClick={handleSaveNotes}
                  className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold px-3 py-1.5 rounded-xl shadow flex items-center transition"
                >
                  <Save className="w-3.5 h-3.5 mr-1" />
                  Save to EMR
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Chronological Medical Records Timeline */}
      {activeTab === 'documents_timeline' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Timeline List (5 cols) */}
          <div className="lg:col-span-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Chronological Patient Health Timeline
            </h3>

            {documents.length === 0 ? (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-slate-500 text-xs">
                No physical documents scanned yet.
              </div>
            ) : (
              <div className="space-y-3">
                {documents.map((doc) => (
                  <div
                    key={doc.id}
                    onClick={() => setSelectedDocPreview(doc)}
                    className={`p-4 rounded-2xl border transition cursor-pointer ${
                      selectedDocPreview?.id === doc.id
                        ? 'bg-blue-600/20 border-blue-500 ring-1 ring-blue-500'
                        : 'bg-slate-900 border-slate-800 hover:bg-slate-800/80'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-bold text-blue-300">{doc.hospitalOrDoctor}</span>
                      <span className="text-[11px] text-slate-400 font-mono">{doc.documentDate}</span>
                    </div>
                    <p className="text-xs text-slate-200 font-semibold">{doc.documentType}</p>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">{doc.summary}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Deep Document Viewer (7 cols) */}
          <div className="lg:col-span-7">
            {selectedDocPreview ? (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <h4 className="text-sm font-bold text-white">{selectedDocPreview.fileName}</h4>
                    <p className="text-xs text-slate-400">
                      {selectedDocPreview.documentType} • {selectedDocPreview.documentDate}
                    </p>
                  </div>
                  <span className="text-xs bg-blue-500/20 text-blue-300 px-2.5 py-0.5 rounded-full border border-blue-500/30">
                    OCR Conf: {selectedDocPreview.rawOcrConfidence}%
                  </span>
                </div>

                <div className="max-h-96 overflow-y-auto rounded-xl border border-slate-800 bg-slate-950 p-2">
                  <img
                    src={selectedDocPreview.previewUrl}
                    alt="Document preview"
                    className="w-full object-contain rounded"
                  />
                </div>
              </div>
            ) : (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-500 text-xs">
                Select a document from the timeline to view its scan and extracted entities.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab: AYUSH Dashavidha Pariksha */}
      {activeTab === 'ayush_pariksha' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg space-y-6">
          <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-emerald-400 flex items-center">
                <Sparkles className="w-4 h-4 mr-1.5 text-amber-300" />
                Dashavidha & Ashtavidha Pariksha (दशविध एवं अष्टविध परीक्षा)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Structured Ayurvedic Clinical Assessment captured at Kiosk Intake
              </p>
            </div>
            <span className="text-xs bg-emerald-500/20 text-emerald-300 px-3 py-1 rounded-full border border-emerald-500/30 font-semibold">
              AYUSH Standardized
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Prakriti Score */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 text-xs space-y-2">
              <span className="font-bold text-amber-400 block">1. Prakriti (प्रकृति)</span>
              <p className="text-sm font-bold text-white">Vata-Pitta Pradhana</p>
              <div className="space-y-1 pt-2">
                <div className="flex justify-between text-[11px]">
                  <span>Vata (वात)</span>
                  <span className="font-bold">50%</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-blue-400 h-full w-[50%]" />
                </div>
                <div className="flex justify-between text-[11px] pt-1">
                  <span>Pitta (पित्त)</span>
                  <span className="font-bold">35%</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-amber-400 h-full w-[35%]" />
                </div>
                <div className="flex justify-between text-[11px] pt-1">
                  <span>Kapha (कफ)</span>
                  <span className="font-bold">15%</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-400 h-full w-[15%]" />
                </div>
              </div>
            </div>

            {/* Agni & Koshtha */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 text-xs space-y-2">
              <span className="font-bold text-emerald-400 block">2. Agni & Koshtha (अग्नि व कोष्ठ)</span>
              <p className="text-slate-300">
                <strong>Agni:</strong> <span className="text-amber-300 font-bold">Vishamagni (विषमाग्नि)</span> - Irregular digestive fire with gas and bloating.
              </p>
              <p className="text-slate-300">
                <strong>Koshtha:</strong> <span className="text-rose-300 font-bold">Krura Koshtha (क्रूर कोष्ठ)</span> - Constipation tendency, dry stool.
              </p>
              <p className="text-slate-300">
                <strong>Nadi (नाड़ी):</strong> Vata-Pitta (सर्प-मण्डूक गति).
              </p>
            </div>

            {/* Ahara-Vihara Nidana */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 text-xs space-y-2">
              <span className="font-bold text-indigo-400 block">3. Ahara-Vihara (आहार-विहार हेतु)</span>
              <p className="text-slate-300">
                • <strong>Ahara:</strong> Ati-Ruksha (dry, light diet), Katu & Tikta rasa excessive intake.
              </p>
              <p className="text-slate-300">
                • <strong>Vihara:</strong> Ratrijagarana (late night sleep), high occupational stress.
              </p>
              <p className="text-slate-300">
                • <strong>Samprapti:</strong> Vata Prakopa in Sandhi & Grahani.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Medication Reconciliation */}
      {activeTab === 'medication_reconciliation' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-2 shadow-xl">
          <MedicationReconciliationEngine
            patient={patient}
            documents={documents}
            extractedMedications={summary?.currentMedicationsReconciled || []}
            selectedLanguage="en"
            opdMode={opdMode}
            onOpenFhirExplorer={onOpenFhirExplorer}
          />
        </div>
      )}

      {/* Tab: Differential Diagnoses & Suggested Next Steps */}
      {activeTab === 'differentials' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center border-b border-slate-800 pb-2">
              <Activity className="w-4 h-4 mr-1.5" />
              AI Differential Diagnosis Considerations
            </h3>
            <ul className="space-y-2 text-xs">
              {(summary?.physicianDifferentialConsiderations && ensureArray(summary.physicianDifferentialConsiderations).length > 0
                ? ensureArray(summary.physicianDifferentialConsiderations)
                : [
                    '1. Exertional Angina / In-Stent Restenosis or Progression of Coronary Artery Disease',
                    '2. Microvascular Angina secondary to T2DM / Dyslipidemia',
                    '3. Gastroesophageal Reflux Disease (GERD) mimicking atypical chest heaviness',
                  ]
              ).map((diff, i) => (
                <li key={i} className="p-3 bg-slate-800/60 border border-slate-700/80 rounded-xl text-slate-200 font-medium">
                  {diff}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center border-b border-slate-800 pb-2">
              <CheckCircle2 className="w-4 h-4 mr-1.5" />
              Suggested Immediate Next Investigations
            </h3>
            <ul className="space-y-2 text-xs">
              {(summary?.suggestedImmediateNextSteps && ensureArray(summary.suggestedImmediateNextSteps).length > 0
                ? ensureArray(summary.suggestedImmediateNextSteps)
                : [
                    '• Stat 12-Lead ECG in Room 204 to compare with baseline T-wave changes',
                    '• Repeat Serum Creatinine & eGFR prior to any planned coronary angiography',
                    '• Optimize anti-anginal medications (Beta-blocker titration + Statin reinforcement)',
                  ]
              ).map((step, i) => (
                <li key={i} className="p-3 bg-slate-800/60 border border-slate-700/80 rounded-xl text-slate-200 font-medium">
                  {step}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
