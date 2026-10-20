import React from 'react';
import { UserCheck, MessageSquareText, FileText, CheckCircle2, QrCode, ClipboardList, CheckSquare } from 'lucide-react';
import { LanguageCode } from '../types';
import { t } from '../utils/translations';

interface KioskStepIndicatorProps {
  currentStep: number; // Guided step from 1 to 9
  onStepClick: (step: number) => void;
  maxAccessibleStep: number;
  selectedLanguage?: LanguageCode;
}

export const KioskStepIndicator: React.FC<KioskStepIndicatorProps> = ({
  currentStep,
  onStepClick,
  maxAccessibleStep,
  selectedLanguage = 'hi',
}) => {
  // Map guided step (1-9) to phase index (1-5)
  const getPhaseFromStep = (step: number): number => {
    if (step <= 4) return 1;
    if (step === 5) return 2;
    if (step === 6) return 3;
    if (step === 7) return 4;
    return 5;
  };

  const currentPhase = getPhaseFromStep(currentStep);
  const maxAccessiblePhase = getPhaseFromStep(maxAccessibleStep);

  // Phases configuration
  const phases = [
    {
      id: 1,
      startStep: 2, // Navigates to Step 2 (Name/ID) if clicked
      titleKey: 'phasePatientDetails',
      titleEnglish: 'Patient Details',
      icon: UserCheck,
    },
    {
      id: 2,
      startStep: 5, // Navigates to Step 5 (Previous Medical Report)
      titleKey: 'phaseMedicalHistory',
      titleEnglish: 'Medical History',
      icon: FileText,
    },
    {
      id: 3,
      startStep: 6, // Navigates to Step 6 (AI Questions)
      titleKey: 'phaseQuestions',
      titleEnglish: 'Questions',
      icon: MessageSquareText,
    },
    {
      id: 4,
      startStep: 7, // Navigates to Step 7 (Review & Confirm)
      titleKey: 'phaseReview',
      titleEnglish: 'Review',
      icon: CheckSquare,
    },
    {
      id: 5,
      startStep: 9, // Navigates to Step 9 (Success)
      titleKey: 'phaseDone',
      titleEnglish: 'Done',
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="bg-slate-900/60 backdrop-blur border-b border-slate-800 py-3.5 px-4 sticky top-[53px] z-40">
      <div className="max-w-5xl mx-auto flex items-center justify-between">
        {phases.map((p, index) => {
          const isCompleted = p.id < currentPhase;
          const isCurrent = p.id === currentPhase;
          const isAccessible = p.id <= maxAccessiblePhase;
          const Icon = p.icon;

          return (
            <React.Fragment key={p.id}>
              {/* Phase Node */}
              <button
                id={`kiosk-phase-${p.id}-btn`}
                onClick={() => {
                  if (isAccessible) {
                    // Navigate to the start step of that phase
                    onStepClick(p.startStep);
                  }
                }}
                disabled={!isAccessible}
                className={`flex items-center space-x-2.5 px-4 py-2 rounded-2xl transition-all text-left ${
                  isCurrent
                    ? 'bg-blue-600/20 border border-blue-500 text-blue-300 ring-2 ring-blue-500/20'
                    : isCompleted
                    ? 'bg-emerald-950/30 text-emerald-400 border border-emerald-500/30 hover:bg-slate-800/80 cursor-pointer'
                    : 'text-slate-500 border border-transparent opacity-60 cursor-not-allowed'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm font-bold shrink-0 transition ${
                    isCurrent
                      ? 'bg-blue-500 text-white shadow-md shadow-blue-500/20'
                      : isCompleted
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {isCompleted ? <CheckCircle2 className="w-4.5 h-4.5" /> : <Icon className="w-4.5 h-4.5" />}
                </div>

                <div className="hidden md:block">
                  <p className="text-xs font-bold leading-tight tracking-wide">{t(p.titleKey, selectedLanguage)}</p>
                  <p className="text-[10px] opacity-75 font-medium text-slate-400">{p.titleEnglish}</p>
                </div>
              </button>

              {/* Connecting Line */}
              {index < phases.length - 1 && (
                <div
                  className={`flex-1 h-0.5 mx-3 transition-all duration-300 rounded ${
                    p.id < currentPhase ? 'bg-emerald-500' : 'bg-slate-800'
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
