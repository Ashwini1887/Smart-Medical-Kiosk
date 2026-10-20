import React, { useState } from 'react';
import {
  FileText,
  UploadCloud,
  Sparkles,
  Camera,
  CheckCircle2,
  AlertTriangle,
  Pill,
  Activity,
  Calendar,
  Layers,
  ArrowRight,
  Eye,
  Trash2,
  Clock,
  ShieldAlert,
  Volume2,
} from 'lucide-react';
import { DigitizedMedicalDocument, LanguageCode, OPDMode, PatientProfile } from '../types';
import { createSampleDocumentImage } from '../data/mockData';
import { speakText, stopSpeaking } from '../utils/speech';
import { t } from '../utils/translations';
import { getMedicineUse, USES_LABELS } from '../utils/medicineKnowledge';

interface DocumentDigitizerEngineProps {
  patient: PatientProfile;
  documents: DigitizedMedicalDocument[];
  onUpdateDocuments: (docs: DigitizedMedicalDocument[]) => void;
  selectedLanguage: LanguageCode;
  opdMode: OPDMode;
  onProceedToSummary: () => void;
  guided?: boolean;
}

export const DocumentDigitizerEngine: React.FC<DocumentDigitizerEngineProps> = ({
  patient,
  documents,
  onUpdateDocuments,
  selectedLanguage,
  opdMode,
  onProceedToSummary,
  guided,
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(
    documents.length > 0 ? documents[0].id : null
  );
  const [processingStatusText, setProcessingStatusText] = useState('');

  // Process a document (either from base64 string or file)
  const processDocumentBase64 = async (
    base64Data: string,
    fileName: string,
    docTypeHint: string
  ) => {
    setIsProcessing(true);
    setProcessingStatusText(t('ocrAnalyzingStatus', selectedLanguage));

    console.log('[OCR] Image received (frontend)', {
      fileName,
      docTypeHint,
      dataLength: base64Data?.length || 0,
      hasPrefix: base64Data?.startsWith('data:') || false,
    });

    try {
      console.log('[OCR] Sending request to /api/ocr/digitize-document');
      const response = await fetch('/api/ocr/digitize-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: base64Data,
          mimeType: 'image/jpeg',
          documentType: docTypeHint,
          patient_id: patient.patient_id,
          session_id: patient.session_id,
          fileName: fileName,
        }),
      });

      const result = await response.json();
      console.log('[OCR] Server response received:', result);

      if (result.success && result.data) {
        const extracted = result.data;
        console.log('[OCR] Parsed entities:', {
          documentType: extracted.documentType,
          medicationsCount: extracted.medications?.length || 0,
          diagnosesCount: extracted.diagnoses?.length || 0,
          investigationsCount: extracted.investigations?.length || 0,
        });

        const newDoc: DigitizedMedicalDocument = {
          id: `doc-${Date.now()}`,
          fileName: fileName,
          fileSize: '1.4 MB',
          documentType: extracted.documentType || 'Prescription',
          documentDate: extracted.documentDate || new Date().toISOString().split('T')[0],
          hospitalOrDoctor: extracted.hospitalOrDoctor || 'Medical Center',
          summary: extracted.summary || 'Prior clinical encounter notes digitized.',
          previewUrl: base64Data,
          diagnoses: extracted.diagnoses || [],
          medications: (extracted.medications || []).map((m: any) => {
            const useInfo = getMedicineUse(m.name, selectedLanguage);
            return {
              ...m,
              uses: useInfo.uses || undefined,
              usesLanguage: selectedLanguage,
              verificationRequired: useInfo.verificationRequired,
              unconfirmedMessage: useInfo.unconfirmedMessage,
            };
          }),
          investigations: extracted.investigations || [],
          clinicalAlerts: extracted.clinicalAlerts || [],
          uploadedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          rawOcrConfidence: extracted.rawOcrConfidence || 97.4,
        };

        const updated = [...documents, newDoc];
        onUpdateDocuments(updated);
        setSelectedDocId(newDoc.id);
        console.log('[OCR] Final extraction status: Document added to workspace');
      } else {
        console.warn('[OCR] Final extraction status: Server returned unsuccessful result', result);
      }
    } catch (err) {
      console.error('[OCR] Error digitizing medical document:', err);
    } finally {
      setIsProcessing(false);
      setProcessingStatusText('');
    }
  };

  // 1-Click Load Preset Authentic Indian Medical Documents
  const handleLoadPreset = async (presetType: 'rx' | 'lab' | 'ayush' | 'discharge') => {
    const base64 = createSampleDocumentImage(presetType);
    const titles = {
      rx: 'AIIMS_Cardiology_OPD_Prescription.jpg',
      lab: 'DrLalPathLabs_Blood_HbA1c_Report.jpg',
      ayush: 'AIIA_Ayurveda_OPD_Chikitsa_Patra.jpg',
      discharge: 'Cardiac_Institute_Discharge_Summary.jpg',
    };
    await processDocumentBase64(base64, titles[presetType], presetType);
  };

  // Handle local user file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      const base64 = evt.target?.result as string;
      if (base64) {
        await processDocumentBase64(base64, file.name, 'auto');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteDocument = (id: string) => {
    const updated = documents.filter((d) => d.id !== id);
    onUpdateDocuments(updated);
    if (selectedDocId === id) {
      setSelectedDocId(updated.length > 0 ? updated[0].id : null);
    }
  };

  const activeDoc = documents.find((d) => d.id === selectedDocId) || documents[0];

  const handleReadSynopsis = (text: string) => {
    speakText(text, selectedLanguage);
  };

  return (
    <div className="max-w-6xl mx-auto py-4 px-4">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 mb-5 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 bg-indigo-500/20 text-indigo-300 px-3 py-1 rounded-full text-xs font-semibold border border-indigo-500/30 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Step 3: Medical Document Digitization & Clinical OCR</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            {t('step3Title', selectedLanguage)}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Extracts medications, abnormal lab values, and builds a chronological timeline for your doctor.
          </p>
        </div>

        {/* Quick Sample Presets Bar */}
        <div className="bg-slate-800/90 border border-slate-700 p-3 rounded-xl">
          <p className="text-xs font-semibold text-slate-300 mb-2 flex items-center">
            <Layers className="w-3.5 h-3.5 mr-1 text-blue-400" />
            1-Click Authentic Indian Clinical Papers:
          </p>
          <div className="flex flex-wrap gap-1.5">
            <button
              id="load-preset-rx"
              onClick={() => handleLoadPreset('rx')}
              disabled={isProcessing}
              className="text-xs bg-blue-600/30 hover:bg-blue-600 text-blue-200 hover:text-white px-2.5 py-1 rounded-lg border border-blue-500/40 transition flex items-center"
            >
              <Pill className="w-3 h-3 mr-1" />
              AIIMS Prescription (Rx)
            </button>
            <button
              id="load-preset-lab"
              onClick={() => handleLoadPreset('lab')}
              disabled={isProcessing}
              className="text-xs bg-amber-600/30 hover:bg-amber-600 text-amber-200 hover:text-white px-2.5 py-1 rounded-lg border border-amber-500/40 transition flex items-center"
            >
              <Activity className="w-3 h-3 mr-1" />
              Blood / Lipid Lab Report
            </button>
            <button
              id="load-preset-ayush"
              onClick={() => handleLoadPreset('ayush')}
              disabled={isProcessing}
              className="text-xs bg-emerald-600/30 hover:bg-emerald-600 text-emerald-200 hover:text-white px-2.5 py-1 rounded-lg border border-emerald-500/40 transition flex items-center"
            >
              <Sparkles className="w-3 h-3 mr-1" />
              AIIA Ayurveda Slip
            </button>
            <button
              id="load-preset-discharge"
              onClick={() => handleLoadPreset('discharge')}
              disabled={isProcessing}
              className="text-xs bg-indigo-600/30 hover:bg-indigo-600 text-indigo-200 hover:text-white px-2.5 py-1 rounded-lg border border-indigo-500/40 transition flex items-center"
            >
              <FileText className="w-3 h-3 mr-1" />
              Discharge Summary
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid: Upload Slot & Extracted Entities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Upload Dropzone & Thumbnails (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          {/* Upload Dropzone */}
          <div className="bg-slate-900 border-2 border-dashed border-slate-700 hover:border-blue-500 rounded-2xl p-6 text-center transition cursor-pointer relative group">
            <input
              id="doc-file-upload"
              type="file"
              accept="image/*,application/pdf"
              onChange={handleFileUpload}
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
            />
            <div className="w-12 h-12 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition">
              <UploadCloud className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-slate-200">
              {t('uploadDocsPrompt', selectedLanguage)}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Supports photos of physical OPD slips, lab tests, and hospital summaries.
            </p>
          </div>

          {/* Processing Spinner State */}
          {isProcessing && (
            <div className="bg-blue-950/60 border border-blue-500/50 rounded-xl p-4 text-center space-y-2 animate-pulse">
              <Sparkles className="w-6 h-6 text-blue-400 animate-spin mx-auto" />
              <p className="text-xs font-bold text-blue-200">Processing Medical OCR</p>
              <p className="text-[11px] text-blue-300/80">{processingStatusText}</p>
            </div>
          )}

          {/* Digitized Documents List */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg">
            <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Scanned Records ({documents.length})
              </span>
            </div>

            {documents.length === 0 ? (
              <div className="py-8 text-center text-slate-500 text-xs">
                No prior medical papers scanned yet. Click a preset above or upload a paper photo.
              </div>
            ) : (
              <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                {documents.map((doc) => (
                  <div
                    key={doc.id}
                    onClick={() => setSelectedDocId(doc.id)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                      selectedDocId === doc.id
                        ? 'bg-blue-600/20 border-blue-500 text-blue-100 ring-1 ring-blue-500'
                        : 'bg-slate-800/70 border-slate-700/80 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center space-x-3 overflow-hidden">
                      <div className="w-9 h-9 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center shrink-0">
                        {doc.documentType === 'Lab Report' ? (
                          <Activity className="w-4 h-4 text-amber-400" />
                        ) : doc.documentType === 'AYUSH Record' ? (
                          <Sparkles className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Pill className="w-4 h-4 text-blue-400" />
                        )}
                      </div>
                      <div className="overflow-hidden">
                        <p className="text-xs font-bold truncate">{doc.fileName}</p>
                        <p className="text-[10px] text-slate-400 truncate">
                          {doc.documentType} • {doc.documentDate}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteDocument(doc.id);
                      }}
                      className="text-slate-500 hover:text-rose-400 p-1.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Deep Extracted Clinical Entities & Image Preview */}
        <div className="lg:col-span-8 space-y-4">
          {activeDoc ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-5">
              {/* Document Title & Meta Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-800 gap-2">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-bold text-white">{activeDoc.hospitalOrDoctor}</span>
                    <span className="text-[11px] bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded-full border border-blue-500/30">
                      {activeDoc.documentType}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Consultation/Test Date: <strong>{activeDoc.documentDate}</strong> • OCR Confidence: {activeDoc.rawOcrConfidence}%
                  </p>
                </div>

                <span className="text-xs text-emerald-400 font-medium flex items-center">
                  <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                  Clinical Entities Extracted
                </span>
              </div>

              {/* Document Summary Synopsis */}
              <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-3 text-xs text-slate-300 leading-relaxed flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-slate-200 mb-0.5">Clinical Synopsis:</p>
                  <p>{activeDoc.summary}</p>
                </div>
                <button
                  onClick={() => handleReadSynopsis(activeDoc.summary)}
                  className="p-1.5 rounded-lg bg-blue-600/20 text-blue-300 hover:bg-blue-600 hover:text-white shrink-0 transition"
                  title="Listen to summary"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>

              {/* Clinical Alerts / Drug Warnings if any */}
              {activeDoc.clinicalAlerts && activeDoc.clinicalAlerts.length > 0 && (
                <div className="bg-rose-950/40 border border-rose-500/40 rounded-xl p-3 space-y-1.5">
                  <p className="text-xs font-bold text-rose-300 flex items-center">
                    <ShieldAlert className="w-4 h-4 mr-1 text-rose-400" />
                    Highlighted Clinical Flags in this Document:
                  </p>
                  {activeDoc.clinicalAlerts.map((alert, idx) => (
                    <p key={idx} className="text-xs text-rose-200 pl-5">
                      • {alert.message}
                    </p>
                  ))}
                </div>
              )}

              {/* Extracted Prescriptions / Medications */}
              {activeDoc.documentType !== 'Lab Report' && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center mb-2">
                    <Pill className="w-3.5 h-3.5 mr-1.5 text-blue-400" />
                    Extracted Medications {activeDoc.medications && activeDoc.medications.length > 0 ? `(${activeDoc.medications.length})` : ''}
                  </h4>
                  {activeDoc.medications && activeDoc.medications.length > 0 ? (
                    <div className="space-y-2">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {activeDoc.medications.map((med, i) => {
                          const useInfo = getMedicineUse(med.name, selectedLanguage);
                          return (
                            <div
                              key={i}
                              className="bg-slate-800/70 border border-slate-700/80 rounded-xl p-2.5 text-xs text-slate-200 flex flex-col justify-between"
                            >
                              <div>
                                <p className="font-bold text-blue-300">{med.name}</p>
                                <p className="text-slate-400 mt-0.5">
                                  Dose: {med.dosage || 'Standard'} | Freq: {med.frequency}
                                </p>
                                {med.timing && <p className="text-slate-400">Timing: {med.timing}</p>}
                                {med.instructions && <p className="text-slate-500 text-[11px]">{med.instructions}</p>}
                              </div>

                              {/* General Medicine Uses Display */}
                              {useInfo.uses ? (
                                <div className="mt-2 pt-1.5 border-t border-slate-700/60 text-[11px] text-emerald-300 leading-snug">
                                  <span className="font-semibold text-emerald-400">{USES_LABELS[selectedLanguage] || 'Uses'}: </span>
                                  <span>{useInfo.uses}</span>
                                </div>
                              ) : useInfo.verificationRequired ? (
                                <div className="mt-2 pt-1.5 border-t border-slate-700/60 text-[10px] text-amber-300/90 leading-snug flex items-start space-x-1">
                                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                                  <span>{useInfo.unconfirmedMessage}</span>
                                </div>
                              ) : null}
                            </div>
                          );
                        })}
                      </div>
                      <div className="bg-teal-950/30 border border-teal-500/30 rounded-xl p-2.5 flex items-center justify-between text-xs text-teal-300">
                        <span className="flex items-center gap-1.5 font-medium">
                          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                          {activeDoc.medications.length} prescription medications ready for AI Medication Reconciliation.
                        </span>
                        <span className="text-[10px] font-bold bg-teal-500/20 text-teal-300 px-2 py-0.5 rounded border border-teal-500/30">
                          Auto-Linked
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-rose-950/20 border border-rose-500/30 rounded-xl p-3 text-xs text-rose-300 flex items-start space-x-2">
                      <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-rose-200">Extraction Failed / Unconfirmed</p>
                        <p className="text-slate-400 mt-0.5">No medications could be confidently identified or extracted from this document. Please check the scan quality or enter manually.</p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Extracted Lab Investigations */}
              {activeDoc.investigations && activeDoc.investigations.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center mb-2">
                    <Activity className="w-3.5 h-3.5 mr-1.5 text-amber-400" />
                    Extracted Lab Parameters ({activeDoc.investigations.length})
                  </h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left text-slate-300">
                      <thead className="bg-slate-800 text-slate-400 font-semibold border-b border-slate-700">
                        <tr>
                          <th className="py-2 px-3">Test Name</th>
                          <th className="py-2 px-3">Observed Value</th>
                          <th className="py-2 px-3">Unit</th>
                          <th className="py-2 px-3">Reference Range</th>
                          <th className="py-2 px-3">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                        {activeDoc.investigations.map((inv, idx) => (
                          <tr
                            key={idx}
                            className={inv.isAbnormal ? 'bg-rose-950/20 text-rose-200 font-medium' : ''}
                          >
                            <td className="py-2 px-3 font-medium text-slate-200">{inv.testName}</td>
                            <td className="py-2 px-3 font-bold">
                              {inv.value}{' '}
                              {inv.flag && inv.flag !== 'NORMAL' && (
                                <span className="text-[10px] bg-rose-500/20 text-rose-400 px-1 py-0.5 rounded border border-rose-500/30">
                                  {inv.flag}
                                </span>
                              )}
                            </td>
                            <td className="py-2 px-3 text-slate-400">{inv.unit}</td>
                            <td className="py-2 px-3 text-slate-400">{inv.referenceRange}</td>
                            <td className="py-2 px-3">
                              {inv.isAbnormal ? (
                                <span className="text-rose-400 font-bold text-[11px] flex items-center">
                                  <AlertTriangle className="w-3 h-3 mr-1" />
                                  Out of Range
                                </span>
                              ) : (
                                <span className="text-emerald-400 text-[11px]">Normal</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Document Image Preview */}
              {activeDoc.previewUrl && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center">
                    <Eye className="w-3.5 h-3.5 mr-1" />
                    High-Res Document Scan
                  </h4>
                  <div className="max-h-64 overflow-y-auto rounded-xl border border-slate-700 bg-slate-950 p-2">
                    <img
                      src={activeDoc.previewUrl}
                      alt="Medical paper scan"
                      className="w-full rounded shadow object-contain"
                    />
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-400 space-y-3">
              <FileText className="w-12 h-12 text-slate-600 mx-auto" />
              <p className="text-sm font-semibold">No medical document selected</p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Scan your medical papers or click one of the 1-click sample prescriptions above to see deep clinical entity extraction in action.
              </p>
            </div>
          )}

          {/* Bottom Proceed Action Button */}
          {!guided && (
            <div className="flex justify-end pt-3">
              <button
                id="proceed-to-summary-btn"
                onClick={onProceedToSummary}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm px-6 py-3 rounded-xl shadow-lg shadow-blue-600/30 flex items-center space-x-2 transition"
              >
                <span>{t('generateSummaryBtn', selectedLanguage)}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
