import React, { useState, useEffect } from 'react';
import {
  Pill,
  Sparkles,
  ArrowRight,
  Plus,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  Printer,
  FileCode2,
  Volume2,
  VolumeX,
  ShieldCheck,
  Search,
  Filter,
  Copy,
  Check,
  Layers,
  History,
  FileText,
  Stethoscope,
  Info,
  Clock,
  AlertOctagon,
  ArrowRightLeft,
  X,
  Download
} from 'lucide-react';
import {
  DigitizedMedicalDocument,
  ExtractedMedication,
  LanguageCode,
  MedicationChangeType,
  MedicationDiscrepancyAlert,
  MedicationReconciliationResult,
  OPDMode,
  PatientProfile,
  ReconciledMedicationCategory,
  ReconciledMedicationItem,
} from '../types';
import { speakText, stopSpeaking } from '../utils/speech';
import { t } from '../utils/translations';

interface MedicationReconciliationEngineProps {
  patient: PatientProfile;
  documents: DigitizedMedicalDocument[];
  extractedMedications?: ExtractedMedication[];
  selectedLanguage: LanguageCode;
  opdMode: OPDMode;
  onUpdateReconciliation?: (result: MedicationReconciliationResult) => void;
  onOpenFhirExplorer?: () => void;
}

// Pre-configured authentic clinical scenarios for instant 1-click testing
const CLINICAL_PRESETS = [
  {
    id: 'cardiac_followup',
    title: 'AIIMS Cardiology: HTN & Angina Escalation',
    description: 'Telmisartan stepped up (40mg ➔ 80mg), Sorbitrate 5mg added SOS, Atenolol discontinued.',
    oldMeds: [
      { name: 'Tab Telma (Telmisartan)', dosage: '40mg', frequency: '1 tab OD (Morning)', instructions: 'Post breakfast', source: 'AIIMS Rx 12-Jan-2025' },
      { name: 'Tab Glycomet-GP 1 (Glimepiride 1mg + Metformin 500mg)', dosage: '1mg/500mg', frequency: '1 tab BD', instructions: 'With meals', source: 'AIIMS Rx 12-Jan-2025' },
      { name: 'Tab Ecosprin-AV 75/20 (Aspirin 75mg + Atorvastatin 20mg)', dosage: '75mg/20mg', frequency: '1 tab HS', instructions: 'At bedtime', source: 'AIIMS Rx 12-Jan-2025' },
      { name: 'Tab Atenolol (Tenormin)', dosage: '50mg', frequency: '1 tab OD', instructions: 'Morning', source: 'AIIMS Rx 12-Jan-2025' },
    ],
    currentMeds: [
      { name: 'Tab Telma (Telmisartan)', dosage: '80mg', frequency: '1 tab OD (Morning)', instructions: 'Post breakfast', source: 'Current Intake' },
      { name: 'Tab Glycomet-GP 1 (Glimepiride 1mg + Metformin 500mg)', dosage: '1mg/500mg', frequency: '1 tab BD', instructions: 'With meals', source: 'Current Intake' },
      { name: 'Tab Ecosprin-AV 75/20 (Aspirin 75mg + Atorvastatin 20mg)', dosage: '75mg/20mg', frequency: '1 tab HS', instructions: 'At bedtime', source: 'Current Intake' },
      { name: 'Tab Sorbitrate (Isosorbide Dinitrate)', dosage: '5mg', frequency: '1 tab SOS', instructions: 'Sublingual on chest tightness', source: 'Current Intake' },
      { name: 'Tab Pan-D (Pantoprazole + Domperidone)', dosage: '40mg/30mg', frequency: '1 tab OD', instructions: 'Empty stomach morning', source: 'Current Intake' },
    ],
  },
  {
    id: 'diabetes_nephro',
    title: 'Diabetic Regimen Escalation with SGLT2i',
    description: 'Glimepiride increased to 2mg BD, Forxiga 10mg (Dapagliflozin) added, Metformin adjusted.',
    oldMeds: [
      { name: 'Tab Metformin (Glyciphage)', dosage: '500mg', frequency: '1 tab BD', instructions: 'After lunch & dinner', source: 'Prior OPD Card' },
      { name: 'Tab Glimepiride (Amaryl)', dosage: '1mg', frequency: '1 tab OD', instructions: 'Before breakfast', source: 'Prior OPD Card' },
      { name: 'Tab Amlodipine (Amlong)', dosage: '5mg', frequency: '1 tab OD', instructions: 'Morning', source: 'Prior OPD Card' },
    ],
    currentMeds: [
      { name: 'Tab Metformin (Glyciphage)', dosage: '1000mg', frequency: '1 tab BD', instructions: 'After meals', source: 'Current Regimen' },
      { name: 'Tab Glimepiride (Amaryl)', dosage: '2mg', frequency: '1 tab BD', instructions: 'Before meals', source: 'Current Regimen' },
      { name: 'Tab Forxiga (Dapagliflozin)', dosage: '10mg', frequency: '1 tab OD', instructions: 'Morning with water', source: 'Current Regimen' },
      { name: 'Tab Atorvastatin (Atorva)', dosage: '20mg', frequency: '1 tab HS', instructions: 'Bedtime', source: 'Current Regimen' },
      { name: 'Tab Amlodipine (Amlong)', dosage: '5mg', frequency: '1 tab OD', instructions: 'Morning', source: 'Current Regimen' },
    ],
  },
  {
    id: 'respiratory_acute',
    title: 'Acute Exacerbation & Infection Care',
    description: 'Azithromycin 500mg added, Ascoril syrup added, Chronic inhaler continued, Ibuprofen stopped.',
    oldMeds: [
      { name: 'Inhaler Budecort (Budesonide 200mcg)', dosage: '2 puffs', frequency: 'BD', instructions: 'Rinse mouth after use', source: 'Pulm Clinic Nov 2024' },
      { name: 'Tab Montair-LC (Montelukast + Levocetirizine)', dosage: '10mg/5mg', frequency: '1 tab HS', instructions: 'Bedtime', source: 'Pulm Clinic Nov 2024' },
      { name: 'Tab Combiflam (Ibuprofen + Paracetamol)', dosage: '400mg/325mg', frequency: '1 tab TDS', instructions: 'SOS for pain', source: 'Self-Medication' },
    ],
    currentMeds: [
      { name: 'Inhaler Budecort (Budesonide 200mcg)', dosage: '2 puffs', frequency: 'BD', instructions: 'Rinse mouth after use', source: 'Current Intake' },
      { name: 'Tab Montair-LC (Montelukast + Levocetirizine)', dosage: '10mg/5mg', frequency: '1 tab HS', instructions: 'Bedtime', source: 'Current Intake' },
      { name: 'Tab Azithral (Azithromycin)', dosage: '500mg', frequency: '1 tab OD x 5 days', instructions: '1 hr before meals', source: 'Current Intake' },
      { name: 'Syrup Ascoril-D Plus', dosage: '10ml', frequency: 'TDS x 5 days', instructions: 'After meals', source: 'Current Intake' },
      { name: 'Tab Dolo 650 (Paracetamol)', dosage: '650mg', frequency: '1 tab SOS (Max 3/day)', instructions: 'Post food for fever', source: 'Current Intake' },
    ],
  },
  {
    id: 'ayush_integrative',
    title: 'Integrative AYUSH to Allopathy Transition',
    description: 'Arjunarishta + Yograj Guggulu matched with Telmisartan + Statins, Triphala continued.',
    oldMeds: [
      { name: 'Arjunarishta (Heart Tonic Kwath)', dosage: '20 ml with equal water', frequency: 'BD', instructions: 'Post lunch & dinner', source: 'AIIA Ayurveda OPD' },
      { name: 'Yograj Guggulu Vati', dosage: '2 tablets', frequency: 'BD', instructions: 'With warm water', source: 'AIIA Ayurveda OPD' },
      { name: 'Triphala Churna', dosage: '5 grams', frequency: 'HS', instructions: 'With lukewarm water', source: 'AIIA Ayurveda OPD' },
    ],
    currentMeds: [
      { name: 'Tab Telmisartan (Telma 40mg)', dosage: '40mg', frequency: '1 tab OD', instructions: 'Morning', source: 'Modern OPD' },
      { name: 'Tab Atorvastatin (Atorva 10mg)', dosage: '10mg', frequency: '1 tab HS', instructions: 'Night', source: 'Modern OPD' },
      { name: 'Triphala Churna', dosage: '5 grams', frequency: 'HS', instructions: 'With warm water', source: 'Integrative Regimen' },
      { name: 'Arjunarishta (Liquid)', dosage: '15 ml', frequency: 'BD', instructions: 'With water (Adjuvant)', source: 'Integrative Regimen' },
    ],
  },
];

export const MedicationReconciliationEngine: React.FC<MedicationReconciliationEngineProps> = ({
  patient,
  documents,
  extractedMedications = [],
  selectedLanguage,
  opdMode,
  onUpdateReconciliation,
  onOpenFhirExplorer,
}) => {
  // State for Old Prescriptions List
  const [oldMedsList, setOldMedsList] = useState<ExtractedMedication[]>(() => {
    const docMeds = documents.flatMap((d) => d.medications || []);
    if (docMeds.length > 0) return docMeds;
    return CLINICAL_PRESETS[0].oldMeds;
  });

  // State for Current Active Medications List
  const [currentMedsList, setCurrentMedsList] = useState<ExtractedMedication[]>(() => {
    if (extractedMedications.length > 0) return extractedMedications;
    return CLINICAL_PRESETS[0].currentMeds;
  });

  // Form Inputs for Adding New Meds manually
  const [newOldMedName, setNewOldMedName] = useState('');
  const [newOldMedDose, setNewOldMedDose] = useState('');
  const [newOldMedFreq, setNewOldMedFreq] = useState('1 tab OD');

  const [newCurrMedName, setNewCurrMedName] = useState('');
  const [newCurrMedDose, setNewCurrMedDose] = useState('');
  const [newCurrMedFreq, setNewCurrMedFreq] = useState('1 tab OD');

  // Reconciliation Results State
  const [reconciliationResult, setReconciliationResult] = useState<MedicationReconciliationResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'ADDED' | 'REMOVED' | 'CHANGED' | 'UNCHANGED' | 'ALERTS'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isCopiedNote, setIsCopiedNote] = useState(false);
  const [showFhirModal, setShowFhirModal] = useState(false);

  // Auto-sync with documents if updated
  useEffect(() => {
    const docMeds = documents.flatMap((d) => d.medications || []);
    if (docMeds.length > 0 && oldMedsList.length === 0) {
      setOldMedsList(docMeds);
    }
  }, [documents]);

  // Execute AI Medication Reconciliation
  const handleRunReconciliation = async (
    oldMeds = oldMedsList,
    currMeds = currentMedsList
  ) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/medications/reconcile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          oldMedications: oldMeds,
          currentMedications: currMeds,
          patientProfile: patient,
          clinicalContext: {
            department: patient.department,
            opdMode: opdMode,
          },
          language: selectedLanguage,
        }),
      });

      const json = await response.json();
      if (json.success && json.data) {
        setReconciliationResult(json.data);
        if (onUpdateReconciliation) {
          onUpdateReconciliation(json.data);
        }
      }
    } catch (err) {
      console.error('Failed to run medication reconciliation:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Run initial reconciliation on mount
  useEffect(() => {
    handleRunReconciliation(oldMedsList, currentMedsList);
  }, []);

  // Load a preset scenario
  const handleLoadPreset = (presetId: string) => {
    const preset = CLINICAL_PRESETS.find((p) => p.id === presetId);
    if (preset) {
      setOldMedsList(preset.oldMeds);
      setCurrentMedsList(preset.currentMeds);
      handleRunReconciliation(preset.oldMeds, preset.currentMeds);
    }
  };

  // Add Item to Old List
  const handleAddOldMed = () => {
    if (!newOldMedName.trim()) return;
    const newItem: ExtractedMedication = {
      name: newOldMedName.trim(),
      dosage: newOldMedDose.trim() || 'Standard Dose',
      frequency: newOldMedFreq.trim() || 'OD',
      source: 'Prescription Record',
    };
    const updated = [...oldMedsList, newItem];
    setOldMedsList(updated);
    setNewOldMedName('');
    setNewOldMedDose('');
    handleRunReconciliation(updated, currentMedsList);
  };

  // Remove Item from Old List
  const handleRemoveOldMed = (idx: number) => {
    const updated = oldMedsList.filter((_, i) => i !== idx);
    setOldMedsList(updated);
    handleRunReconciliation(updated, currentMedsList);
  };

  // Add Item to Current List
  const handleAddCurrMed = () => {
    if (!newCurrMedName.trim()) return;
    const newItem: ExtractedMedication = {
      name: newCurrMedName.trim(),
      dosage: newCurrMedDose.trim() || 'Standard Dose',
      frequency: newCurrMedFreq.trim() || 'OD',
      source: 'Current Intake',
    };
    const updated = [...currentMedsList, newItem];
    setCurrentMedsList(updated);
    setNewCurrMedName('');
    setNewCurrMedDose('');
    handleRunReconciliation(oldMedsList, updated);
  };

  // Remove Item from Current List
  const handleRemoveCurrMed = (idx: number) => {
    const updated = currentMedsList.filter((_, i) => i !== idx);
    setCurrentMedsList(updated);
    handleRunReconciliation(oldMedsList, updated);
  };

  // Audio Playback
  const handleToggleVoiceSummary = async () => {
    if (isPlayingAudio) {
      stopSpeaking();
      setIsPlayingAudio(false);
    } else {
      if (!reconciliationResult) return;
      setIsPlayingAudio(true);
      const textToSpeak = `${t('medicationReconciliation', selectedLanguage)}. ${reconciliationResult.summaryNarrative}`;
      await speakText(textToSpeak, selectedLanguage);
      setIsPlayingAudio(false);
    }
  };

  // Copy Note for Physician EHR
  const handleCopyDoctorNote = () => {
    if (!reconciliationResult) return;
    const note = `### MEDICATION RECONCILIATION SUMMARY
Patient: ${patient.name} (${patient.age}Y/${patient.gender}) | ABHA: ${patient.abhaId}
Timestamp: ${reconciliationResult.reconciledAt}

Summary: ${reconciliationResult.summaryNarrative}

1. ADDED MEDICATIONS (+${reconciliationResult.addedCount}):
${reconciliationResult.items.filter((i) => i.category === 'ADDED').map((i) => `- ${i.drugName}: ${i.currentDetails?.dosage} (${i.currentDetails?.frequency}) | Rationale: ${i.clinicalRationale}`).join('\n') || '- None'}

2. REMOVED / DISCONTINUED MEDICATIONS (-${reconciliationResult.removedCount}):
${reconciliationResult.items.filter((i) => i.category === 'REMOVED').map((i) => `- ${i.drugName}: Was ${i.oldDetails?.dosage} (${i.oldDetails?.frequency}) | Rationale: ${i.clinicalRationale}`).join('\n') || '- None'}

3. CHANGED MEDICATIONS (Δ${reconciliationResult.changedCount}):
${reconciliationResult.items.filter((i) => i.category === 'CHANGED').map((i) => `- ${i.drugName}: ${i.changeSummary} | Rationale: ${i.clinicalRationale}`).join('\n') || '- None'}

4. UNCHANGED BASELINE MEDICATIONS (=${reconciliationResult.unchangedCount}):
${reconciliationResult.items.filter((i) => i.category === 'UNCHANGED').map((i) => `- ${i.drugName}: ${i.currentDetails?.dosage} (${i.currentDetails?.frequency})`).join('\n') || '- None'}

SAFETY DISCREPANCIES:
${reconciliationResult.discrepancyAlerts.map((a) => `[${a.severity}] ${a.title}: ${a.description} -> Recommendation: ${a.recommendation}`).join('\n') || 'No critical safety contradictions.'}
`;
    navigator.clipboard.writeText(note);
    setIsCopiedNote(true);
    setTimeout(() => setIsCopiedNote(false), 2500);
  };

  // Filtered items
  const filteredItems = (reconciliationResult?.items || []).filter((item) => {
    const matchesFilter =
      activeFilter === 'ALL' ||
      (activeFilter === 'ADDED' && item.category === 'ADDED') ||
      (activeFilter === 'REMOVED' && item.category === 'REMOVED') ||
      (activeFilter === 'CHANGED' && item.category === 'CHANGED') ||
      (activeFilter === 'UNCHANGED' && item.category === 'UNCHANGED');

    const matchesSearch =
      !searchTerm ||
      item.drugName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.genericName && item.genericName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      item.clinicalRationale.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto py-6 px-4 space-y-6">
      {/* Top Banner & Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute -right-20 -top-20 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-20 -bottom-20 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 relative z-10">
          <div>
            <div className="flex items-center space-x-3 mb-2">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-blue-500/25 ring-2 ring-blue-400/20">
                <Pill className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
                  {t('medicationReconciliation', selectedLanguage)}
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-300 animate-spin" style={{ animationDuration: '4s' }} />
                    Gemini Clinical AI
                  </span>
                </h1>
                <p className="text-xs text-slate-400">
                  {t('medReconciliationSubtitle', selectedLanguage)}
                </p>
              </div>
            </div>

            {/* Patient Context Pills */}
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300 mt-3">
              <span className="bg-slate-800/90 border border-slate-700/80 px-2.5 py-1 rounded-lg">
                Patient: <strong className="text-white">{patient.name || 'Unregistered'}</strong> ({patient.age}Y • {patient.gender})
              </span>
              <span className="bg-slate-800/90 border border-slate-700/80 px-2.5 py-1 rounded-lg font-mono text-blue-300">
                ABHA: {patient.abhaId || 'Linked'}
              </span>
              <span className="bg-slate-800/90 border border-slate-700/80 px-2.5 py-1 rounded-lg text-emerald-300">
                OPD: {patient.department}
              </span>
            </div>
          </div>

          {/* Preset Quick Loader Buttons */}
          <div className="bg-slate-950/70 border border-slate-800 p-3.5 rounded-2xl flex flex-col space-y-2 lg:max-w-md">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center">
              <History className="w-3.5 h-3.5 mr-1.5 text-blue-400" />
              1-Click Clinical Demo Scenarios:
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {CLINICAL_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => handleLoadPreset(preset.id)}
                  className="text-left px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-blue-500/40 text-[11px] text-slate-300 hover:text-white transition truncate cursor-pointer font-medium"
                  title={preset.description}
                >
                  ⚡ {preset.title.split(':')[0]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Side-by-Side Input Lists: Old Prescription vs Current Medicines */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Old Prescription(s) (5 cols) */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-lg space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h2 className="text-sm font-bold text-slate-200 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-amber-400" />
                {t('oldPrescriptionLabel', selectedLanguage)}
              </h2>
              <p className="text-[11px] text-slate-400">Baseline prescriptions & prior records</p>
            </div>
            <span className="text-xs bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full font-bold">
              {oldMedsList.length} Meds
            </span>
          </div>

          {/* List of Old Meds */}
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {oldMedsList.length === 0 ? (
              <p className="text-xs text-slate-500 italic text-center py-6">
                No old prescriptions loaded. Add below or select a clinical preset above.
              </p>
            ) : (
              oldMedsList.map((med, idx) => (
                <div
                  key={idx}
                  className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-3 flex items-start justify-between gap-2 hover:border-slate-700 transition"
                >
                  <div className="space-y-0.5 text-xs">
                    <p className="font-bold text-amber-200">{med.name}</p>
                    <p className="text-slate-300 font-mono text-[11px]">
                      {med.dosage} • {med.frequency}
                    </p>
                    {med.instructions && (
                      <p className="text-[10px] text-slate-400 italic">Instructions: {med.instructions}</p>
                    )}
                    {med.source && (
                      <span className="inline-block text-[9px] bg-slate-800 text-slate-400 px-1.5 py-0.2 rounded mt-1">
                        Src: {med.source}
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => handleRemoveOldMed(idx)}
                    className="text-slate-500 hover:text-rose-400 p-1 transition"
                    title="Remove item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Add New Old Med Input Form */}
          <div className="bg-slate-950/60 border border-slate-800/90 rounded-xl p-3 space-y-2">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Add Old Prescription Drug:</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                value={newOldMedName}
                onChange={(e) => setNewOldMedName(e.target.value)}
                placeholder="Drug name (e.g., Telma 40)"
                className="sm:col-span-2 bg-slate-900 text-xs px-2.5 py-1.5 rounded-lg border border-slate-800 focus:border-blue-500 focus:outline-none text-slate-100"
              />
              <input
                type="text"
                value={newOldMedDose}
                onChange={(e) => setNewOldMedDose(e.target.value)}
                placeholder="Dose (40mg)"
                className="bg-slate-900 text-xs px-2.5 py-1.5 rounded-lg border border-slate-800 focus:border-blue-500 focus:outline-none text-slate-100"
              />
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={newOldMedFreq}
                onChange={(e) => setNewOldMedFreq(e.target.value)}
                placeholder="Freq (1 tab OD)"
                className="flex-1 bg-slate-900 text-xs px-2.5 py-1.5 rounded-lg border border-slate-800 focus:border-blue-500 focus:outline-none text-slate-100"
              />
              <button
                onClick={handleAddOldMed}
                disabled={!newOldMedName.trim()}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 text-xs font-bold rounded-lg flex items-center transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 mr-1" />
                Add
              </button>
            </div>
          </div>
        </div>

        {/* Center Column: Reconcile Action Trigger (2 cols) */}
        <div className="lg:col-span-2 flex flex-col items-center justify-center py-4 lg:py-16 space-y-3">
          <div className="hidden lg:flex w-10 h-10 rounded-full bg-slate-800 border border-slate-700 items-center justify-center text-slate-400 shadow">
            <ArrowRightLeft className="w-5 h-5 text-blue-400 animate-pulse" />
          </div>

          <button
            id="run-med-reconciliation-btn"
            onClick={() => handleRunReconciliation(oldMedsList, currentMedsList)}
            disabled={isLoading}
            className="w-full px-4 py-3.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-teal-600 hover:from-blue-500 hover:to-teal-500 text-white font-bold text-xs rounded-2xl shadow-xl shadow-blue-500/25 flex flex-col items-center justify-center space-y-1 transition hover:scale-102 active:scale-98 cursor-pointer text-center"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                <span>Comparing...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 text-amber-300" />
                <span>{t('runReconciliationBtn', selectedLanguage)}</span>
              </>
            )}
          </button>
        </div>

        {/* Right Column: Current Active Medicines (5 cols) */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-lg space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h2 className="text-sm font-bold text-slate-200 flex items-center gap-1.5">
                <Pill className="w-4 h-4 text-emerald-400" />
                {t('currentMedicationsLabel', selectedLanguage)}
              </h2>
              <p className="text-[11px] text-slate-400">Active medications currently consumed</p>
            </div>
            <span className="text-xs bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-bold">
              {currentMedsList.length} Meds
            </span>
          </div>

          {/* List of Current Meds */}
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {currentMedsList.length === 0 ? (
              <p className="text-xs text-slate-500 italic text-center py-6">
                No active medications entered. Add below or select a clinical preset above.
              </p>
            ) : (
              currentMedsList.map((med, idx) => (
                <div
                  key={idx}
                  className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-3 flex items-start justify-between gap-2 hover:border-slate-700 transition"
                >
                  <div className="space-y-0.5 text-xs">
                    <p className="font-bold text-emerald-300">{med.name}</p>
                    <p className="text-slate-300 font-mono text-[11px]">
                      {med.dosage} • {med.frequency}
                    </p>
                    {med.instructions && (
                      <p className="text-[10px] text-slate-400 italic">Instructions: {med.instructions}</p>
                    )}
                    {med.source && (
                      <span className="inline-block text-[9px] bg-slate-800 text-slate-400 px-1.5 py-0.2 rounded mt-1">
                        Src: {med.source}
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => handleRemoveCurrMed(idx)}
                    className="text-slate-500 hover:text-rose-400 p-1 transition"
                    title="Remove item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Add New Current Med Input Form */}
          <div className="bg-slate-950/60 border border-slate-800/90 rounded-xl p-3 space-y-2">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Add Current Active Drug:</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                value={newCurrMedName}
                onChange={(e) => setNewCurrMedName(e.target.value)}
                placeholder="Drug name (e.g., Sorbitrate)"
                className="sm:col-span-2 bg-slate-900 text-xs px-2.5 py-1.5 rounded-lg border border-slate-800 focus:border-emerald-500 focus:outline-none text-slate-100"
              />
              <input
                type="text"
                value={newCurrMedDose}
                onChange={(e) => setNewCurrMedDose(e.target.value)}
                placeholder="Dose (5mg)"
                className="bg-slate-900 text-xs px-2.5 py-1.5 rounded-lg border border-slate-800 focus:border-emerald-500 focus:outline-none text-slate-100"
              />
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={newCurrMedFreq}
                onChange={(e) => setNewCurrMedFreq(e.target.value)}
                placeholder="Freq (1 tab SOS)"
                className="flex-1 bg-slate-900 text-xs px-2.5 py-1.5 rounded-lg border border-slate-800 focus:border-emerald-500 focus:outline-none text-slate-100"
              />
              <button
                onClick={handleAddCurrMed}
                disabled={!newCurrMedName.trim()}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 text-xs font-bold rounded-lg flex items-center transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 mr-1" />
                Add
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* AI Comparison Results Section */}
      {reconciliationResult && (
        <div className="space-y-5">
          {/* Executive Metrics Overview Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {/* Added Stat Card */}
            <button
              onClick={() => setActiveFilter('ADDED')}
              className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                activeFilter === 'ADDED'
                  ? 'bg-emerald-950/60 border-emerald-500 ring-2 ring-emerald-500/20'
                  : 'bg-slate-900/80 border-slate-800 hover:border-emerald-500/40'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">Added</span>
                <span className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-300 flex items-center justify-center font-bold text-xs">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>
              <p className="text-2xl font-black text-white mt-1">+{reconciliationResult.addedCount}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">New medications initiated</p>
            </button>

            {/* Removed Stat Card */}
            <button
              onClick={() => setActiveFilter('REMOVED')}
              className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                activeFilter === 'REMOVED'
                  ? 'bg-rose-950/60 border-rose-500 ring-2 ring-rose-500/20'
                  : 'bg-slate-900/80 border-slate-800 hover:border-rose-500/40'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-rose-400 uppercase tracking-wider">Removed</span>
                <span className="w-6 h-6 rounded-lg bg-rose-500/20 text-rose-300 flex items-center justify-center font-bold text-xs">
                  <ArrowDownRight className="w-3.5 h-3.5" />
                </span>
              </div>
              <p className="text-2xl font-black text-white mt-1">-{reconciliationResult.removedCount}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Discontinued / stopped</p>
            </button>

            {/* Changed Stat Card */}
            <button
              onClick={() => setActiveFilter('CHANGED')}
              className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                activeFilter === 'CHANGED'
                  ? 'bg-amber-950/60 border-amber-500 ring-2 ring-amber-500/20'
                  : 'bg-slate-900/80 border-slate-800 hover:border-amber-500/40'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">Changed</span>
                <span className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-300 flex items-center justify-center font-bold text-xs">
                  Δ
                </span>
              </div>
              <p className="text-2xl font-black text-white mt-1">{reconciliationResult.changedCount}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Dose or freq altered</p>
            </button>

            {/* Unchanged Stat Card */}
            <button
              onClick={() => setActiveFilter('UNCHANGED')}
              className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                activeFilter === 'UNCHANGED'
                  ? 'bg-blue-950/60 border-blue-500 ring-2 ring-blue-500/20'
                  : 'bg-slate-900/80 border-slate-800 hover:border-blue-500/40'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-blue-400 uppercase tracking-wider">Unchanged</span>
                <span className="w-6 h-6 rounded-lg bg-blue-500/20 text-blue-300 flex items-center justify-center font-bold text-xs">
                  =
                </span>
              </div>
              <p className="text-2xl font-black text-white mt-1">{reconciliationResult.unchangedCount}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Maintained baseline</p>
            </button>

            {/* Total Compared */}
            <button
              onClick={() => setActiveFilter('ALL')}
              className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                activeFilter === 'ALL'
                  ? 'bg-indigo-950/60 border-indigo-500 ring-2 ring-indigo-500/20'
                  : 'bg-slate-900/80 border-slate-800 hover:border-indigo-500/40'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-indigo-400 uppercase tracking-wider">Total</span>
                <span className="w-6 h-6 rounded-lg bg-indigo-500/20 text-indigo-300 flex items-center justify-center font-bold text-xs">
                  Σ
                </span>
              </div>
              <p className="text-2xl font-black text-white mt-1">{reconciliationResult.items.length}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Unique drug entries</p>
            </button>

            {/* Safety Alerts Card */}
            <button
              onClick={() => setActiveFilter('ALERTS')}
              className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                activeFilter === 'ALERTS'
                  ? 'bg-rose-950/80 border-rose-500 ring-2 ring-rose-500/30'
                  : reconciliationResult.discrepancyAlerts.length > 0
                  ? 'bg-rose-950/30 border-rose-500/40 hover:bg-rose-950/50'
                  : 'bg-slate-900/80 border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-rose-300 uppercase tracking-wider">Alerts</span>
                <span className="w-6 h-6 rounded-lg bg-rose-500/20 text-rose-300 flex items-center justify-center font-bold text-xs">
                  !
                </span>
              </div>
              <p className="text-2xl font-black text-rose-300 mt-1">{reconciliationResult.discrepancyAlerts.length}</p>
              <p className="text-[10px] text-rose-400/80 mt-0.5">Clinical safety warnings</p>
            </button>
          </div>

          {/* AI Executive Summary Narrative & Action Toolbar */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  AI Reconciliation Executive Narrative
                </h3>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
                {reconciliationResult.summaryNarrative}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center space-x-2 shrink-0 flex-wrap gap-y-2">
              <button
                onClick={handleToggleVoiceSummary}
                className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center transition cursor-pointer ${
                  isPlayingAudio
                    ? 'bg-blue-600 text-white border-blue-500 animate-pulse'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                }`}
              >
                {isPlayingAudio ? <VolumeX className="w-3.5 h-3.5 mr-1.5" /> : <Volume2 className="w-3.5 h-3.5 mr-1.5 text-blue-400" />}
                <span>{isPlayingAudio ? 'Stop Audio' : 'Speak Summary'}</span>
              </button>

              <button
                onClick={handleCopyDoctorNote}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center transition cursor-pointer"
              >
                {isCopiedNote ? <Check className="w-3.5 h-3.5 mr-1.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 mr-1.5 text-slate-400" />}
                <span>{isCopiedNote ? 'Copied!' : 'Copy EHR Note'}</span>
              </button>

              <button
                onClick={() => setShowFhirModal(true)}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center transition cursor-pointer"
              >
                <FileCode2 className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
                <span>FHIR Bundle</span>
              </button>

              <button
                onClick={() => window.print()}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center transition cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
                <span>Print Sheet</span>
              </button>
            </div>
          </div>

          {/* Discrepancy Alerts Box (If ALERTS filter is active or present) */}
          {(activeFilter === 'ALERTS' || reconciliationResult.discrepancyAlerts.length > 0) && (
            <div className="bg-rose-950/20 border border-rose-500/30 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-rose-500/20 pb-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-rose-300 flex items-center gap-1.5">
                  <AlertOctagon className="w-4 h-4 text-rose-400" />
                  Clinical Discrepancy & Safety Alerts ({reconciliationResult.discrepancyAlerts.length})
                </h4>
                <span className="text-[10px] text-rose-400 font-semibold bg-rose-500/20 px-2 py-0.5 rounded">
                  Requires Physician Verification
                </span>
              </div>

              {reconciliationResult.discrepancyAlerts.length === 0 ? (
                <p className="text-xs text-slate-400 italic py-2">
                  No critical safety discrepancies or drug omissions detected.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {reconciliationResult.discrepancyAlerts.map((alert) => (
                    <div
                      key={alert.id}
                      className="bg-slate-950/90 border border-rose-500/40 rounded-xl p-3.5 space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-rose-200">{alert.title}</span>
                        <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-rose-500 text-white">
                          {alert.severity}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300">{alert.description}</p>
                      <div className="bg-rose-950/40 border border-rose-900/60 rounded-lg p-2 text-[11px] text-rose-300">
                        <strong>Clinical Action:</strong> {alert.recommendation}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Filter Bar & Search Controls */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-900 p-3 rounded-2xl border border-slate-800">
            {/* Filter Tabs */}
            <div className="flex items-center space-x-1 overflow-x-auto pb-1 sm:pb-0">
              {[
                { key: 'ALL', label: `All Items (${reconciliationResult.items.length})` },
                { key: 'ADDED', label: `🟢 Added (+${reconciliationResult.addedCount})` },
                { key: 'REMOVED', label: `🔴 Removed (-${reconciliationResult.removedCount})` },
                { key: 'CHANGED', label: `🟡 Changed (Δ${reconciliationResult.changedCount})` },
                { key: 'UNCHANGED', label: `🔵 Unchanged (=${reconciliationResult.unchangedCount})` },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveFilter(tab.key as any)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                    activeFilter === tab.key
                      ? 'bg-blue-600 text-white shadow'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search drug or salt..."
                className="bg-slate-950 text-xs pl-8 pr-3 py-1.5 rounded-xl border border-slate-800 focus:border-blue-500 focus:outline-none text-slate-200 w-full sm:w-56"
              />
            </div>
          </div>

          {/* Detailed Categorized Medication Comparison Cards */}
          <div className="space-y-3">
            {filteredItems.length === 0 ? (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-slate-400 text-xs">
                No medication matches the current filter or search criteria.
              </div>
            ) : (
              filteredItems.map((item) => {
                // Category styling
                const categoryBadge = {
                  ADDED: {
                    border: 'border-emerald-500/40',
                    bg: 'bg-emerald-950/20',
                    badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
                    icon: ArrowUpRight,
                    label: 'ADDED / NEW THERAPY',
                  },
                  REMOVED: {
                    border: 'border-rose-500/40',
                    bg: 'bg-rose-950/20',
                    badgeBg: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
                    icon: ArrowDownRight,
                    label: 'DISCONTINUED / REMOVED',
                  },
                  CHANGED: {
                    border: 'border-amber-500/40',
                    bg: 'bg-amber-950/20',
                    badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
                    icon: ArrowRightLeft,
                    label: 'CHANGED / DOSE ALTERED',
                  },
                  UNCHANGED: {
                    border: 'border-slate-800',
                    bg: 'bg-slate-900/50',
                    badgeBg: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
                    icon: CheckCircle2,
                    label: 'UNCHANGED BASELINE',
                  },
                }[item.category];

                const IconComponent = categoryBadge.icon;

                return (
                  <div
                    key={item.id}
                    className={`border ${categoryBadge.border} ${categoryBadge.bg} rounded-2xl p-4 transition shadow-md hover:border-slate-700 space-y-3`}
                  >
                    {/* Card Top Row: Drug Name & Category Tag */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-2.5">
                      <div className="space-y-0.5">
                        <div className="flex items-center space-x-2">
                          <h4 className={`text-sm font-bold ${item.category === 'REMOVED' ? 'line-through text-rose-300' : 'text-white'}`}>
                            {item.drugName}
                          </h4>
                          {item.genericName && item.genericName !== item.drugName && (
                            <span className="text-xs text-slate-400 font-normal">
                              ({item.genericName})
                            </span>
                          )}
                        </div>
                        {item.therapeuticClass && (
                          <span className="text-[10px] text-slate-400">
                            Class: {item.therapeuticClass}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center space-x-2">
                        <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border flex items-center gap-1 ${categoryBadge.badgeBg}`}>
                          <IconComponent className="w-3 h-3" />
                          {categoryBadge.label}
                        </span>
                        {item.changeType && item.category === 'CHANGED' && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 font-mono">
                            {item.changeType.replace('_', ' ')}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Middle Section: Side-by-Side Dosage & Change Delta */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
                      {/* Old Prescription Details */}
                      <div className="md:col-span-4 bg-slate-950/70 border border-slate-800/80 rounded-xl p-2.5 space-y-1">
                        <span className="text-[10px] font-bold text-amber-400/80 uppercase tracking-wider block">
                          Old Prescription:
                        </span>
                        {item.oldDetails ? (
                          <div className="space-y-0.5">
                            <p className="text-slate-200 font-mono font-semibold">{item.oldDetails.dosage}</p>
                            <p className="text-slate-400">{item.oldDetails.frequency}</p>
                            {item.oldDetails.instructions && (
                              <p className="text-[10px] text-slate-500 italic">{item.oldDetails.instructions}</p>
                            )}
                          </div>
                        ) : (
                          <p className="text-slate-500 italic text-[11px]">Not present in baseline</p>
                        )}
                      </div>

                      {/* Transition / Delta Indicator */}
                      <div className="md:col-span-4 bg-slate-950/70 border border-slate-800/80 rounded-xl p-2.5 space-y-1 flex flex-col justify-center">
                        <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider block">
                          Change Diff / Delta:
                        </span>
                        <div className="flex items-center space-x-2 text-xs font-semibold">
                          <span className="text-slate-300 font-mono">
                            {item.changeSummary || (item.category === 'ADDED' ? 'Initiated' : item.category === 'REMOVED' ? 'Stopped' : 'Maintained')}
                          </span>
                        </div>
                      </div>

                      {/* Current Regimen Details */}
                      <div className="md:col-span-4 bg-slate-950/70 border border-slate-800/80 rounded-xl p-2.5 space-y-1">
                        <span className="text-[10px] font-bold text-emerald-400/80 uppercase tracking-wider block">
                          Current Active Regimen:
                        </span>
                        {item.currentDetails ? (
                          <div className="space-y-0.5">
                            <p className="text-slate-200 font-mono font-semibold">{item.currentDetails.dosage}</p>
                            <p className="text-slate-400">{item.currentDetails.frequency}</p>
                            {item.currentDetails.instructions && (
                              <p className="text-[10px] text-slate-500 italic">{item.currentDetails.instructions}</p>
                            )}
                          </div>
                        ) : (
                          <p className="text-rose-400/80 italic text-[11px]">Discontinued in active list</p>
                        )}
                      </div>
                    </div>

                    {/* Bottom: Clinical Rationale & Action Chips */}
                    <div className="bg-slate-950/80 border border-slate-800/85 rounded-xl p-3 space-y-1.5 text-xs">
                      <div className="flex items-start gap-1.5">
                        <Info className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
                        <div>
                          <strong className="text-slate-200 mr-1.5">Clinical Rationale:</strong>
                          <span className="text-slate-300 leading-relaxed">{item.clinicalRationale}</span>
                        </div>
                      </div>

                      {item.safetyAlerts && item.safetyAlerts.length > 0 && (
                        <div className="pt-1 border-t border-slate-900 text-rose-300 text-[11px] flex items-center space-x-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                          <span>{item.safetyAlerts.join(' • ')}</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* FHIR R4 Bundle Modal */}
      {showFhirModal && reconciliationResult?.abdmFhirMedicationBundle && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-3xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <h3 className="text-sm font-bold text-white">
                  ABDM FHIR R4 MedicationStatement & Reconciliation Bundle
                </h3>
              </div>
              <button
                onClick={() => setShowFhirModal(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto font-mono text-xs text-emerald-300 bg-slate-950/90 leading-relaxed select-all">
              <pre>{JSON.stringify(reconciliationResult.abdmFhirMedicationBundle, null, 2)}</pre>
            </div>

            <div className="p-3 border-t border-slate-800 bg-slate-950 flex items-center justify-between text-xs">
              <span className="text-slate-400">Standard: HL7 FHIR R4 • SNOMED-CT 4321000179101</span>
              <button
                onClick={() => {
                  const blob = new Blob([JSON.stringify(reconciliationResult.abdmFhirMedicationBundle, null, 2)], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `ABDM_Medication_Reconciliation_${patient.name.replace(/\s+/g, '_')}.json`;
                  a.click();
                }}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl flex items-center gap-1.5 transition"
              >
                <Download className="w-3.5 h-3.5" />
                Download FHIR JSON
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
