import React from 'react';
import {
  Stethoscope,
  Activity,
  ShieldCheck,
  Languages,
  Monitor,
  UserCheck,
  FileCode2,
  RefreshCw,
  AlertTriangle,
  Sparkles,
  HeartPulse,
  Pill,
} from 'lucide-react';
import { ActiveAppView, LanguageCode, OPDMode, PatientProfile } from '../types';
import { INDIAN_LANGUAGES } from '../data/mockData';
import { t } from '../utils/translations';

interface HeaderProps {
  currentView: ActiveAppView;
  onViewChange: (view: ActiveAppView) => void;
  selectedLanguage: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  opdMode: OPDMode;
  onOpdModeChange: (mode: OPDMode) => void;
  activePatient: PatientProfile | null;
  hasRedFlag: boolean;
  onResetSession: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onViewChange,
  selectedLanguage,
  onLanguageChange,
  opdMode,
  onOpdModeChange,
  activePatient,
  hasRedFlag,
  onResetSession,
}) => {
  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-50 shadow-md">
      {/* Top ABDM & Government Banner */}
      <div className="bg-slate-950 px-4 py-1 text-xs border-b border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center space-x-3 text-slate-400">
          <span className="inline-flex items-center text-emerald-400 font-medium">
            <ShieldCheck className="w-3.5 h-3.5 mr-1" />
            ABDM Compliant • DPDPA 2023 Certified
          </span>
          <span className="hidden sm:inline text-slate-600">|</span>
          <span className="hidden sm:inline text-slate-400">
            Ayushman Bharat Digital Mission • National Health Authority
          </span>
        </div>

        <div className="flex items-center space-x-3">
          {hasRedFlag && (
            <span className="bg-rose-500/20 text-rose-300 border border-rose-500/40 px-2 py-0.5 rounded text-[11px] font-semibold flex items-center animate-pulse">
              <AlertTriangle className="w-3 h-3 mr-1" />
              EMERGENCY RED FLAG ACTIVE
            </span>
          )}
          <span className="text-slate-400 text-[11px]">
            AIIMS New Delhi • OPD Block 4B
          </span>
        </div>
      </div>

      {/* Main App Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 py-2.5 sm:flex sm:items-center sm:justify-between">
        {/* Brand & Mode */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/20 ring-2 ring-blue-400/20">
            {opdMode === 'ayush' ? (
              <Sparkles className="w-6 h-6 text-amber-200" />
            ) : (
              <HeartPulse className="w-6 h-6 text-white" />
            )}
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-lg font-bold tracking-tight text-white flex items-center">
                MediKiosk
                <span className="ml-2 text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
                  AI Clinical Intake
                </span>
              </h1>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              {t('appSubtitle', selectedLanguage)}
            </p>
          </div>

          {/* OPD Stream Toggle */}
          <div className="ml-2 bg-slate-800 p-0.5 rounded-lg border border-slate-700 flex items-center">
            <button
              id="mode-allopathy-toggle"
              onClick={() => onOpdModeChange('allopathy')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                opdMode === 'allopathy'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {t('allopathicOpd', selectedLanguage)}
            </button>
            <button
              id="mode-ayush-toggle"
              onClick={() => onOpdModeChange('ayush')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all flex items-center ${
                opdMode === 'ayush'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sparkles className="w-3 h-3 mr-1 text-amber-300" />
              {t('ayushOpd', selectedLanguage)}
            </button>
          </div>
        </div>

        {/* View Switcher Controls */}
        <div className="mt-2 sm:mt-0 flex items-center space-x-2 flex-wrap gap-y-1">
          <nav className="bg-slate-800/90 p-1 rounded-xl border border-slate-700/80 flex items-center space-x-1">
            <button
              id="view-kiosk-btn"
              onClick={() => onViewChange('kiosk_patient')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center transition-colors ${
                currentView === 'kiosk_patient'
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-slate-300 hover:bg-slate-700/60'
              }`}
            >
              <Monitor className="w-3.5 h-3.5 mr-1.5" />
              {t('patientKiosk', selectedLanguage)}
            </button>

            <button
              id="view-doctor-btn"
              onClick={() => onViewChange('doctor_station')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center transition-colors ${
                currentView === 'doctor_station'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-300 hover:bg-slate-700/60'
              }`}
            >
              <Stethoscope className="w-3.5 h-3.5 mr-1.5" />
              {t('doctorStation', selectedLanguage)}
            </button>

            <button
              id="view-triage-btn"
              onClick={() => onViewChange('triage_monitor')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center transition-colors ${
                currentView === 'triage_monitor'
                  ? 'bg-amber-600 text-white shadow'
                  : 'text-slate-300 hover:bg-slate-700/60'
              }`}
            >
              <Activity className="w-3.5 h-3.5 mr-1.5" />
              Triage Monitor
            </button>

            <button
              id="view-med-reconciliation-btn"
              onClick={() => onViewChange('medication_reconciliation')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center transition-colors ${
                currentView === 'medication_reconciliation'
                  ? 'bg-teal-600 text-white shadow'
                  : 'text-slate-300 hover:bg-slate-700/60'
              }`}
            >
              <Pill className="w-3.5 h-3.5 mr-1.5 text-teal-300" />
              Med Reconciliation
            </button>

            <button
              id="view-fhir-btn"
              onClick={() => onViewChange('abdm_fhir_explorer')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center transition-colors ${
                currentView === 'abdm_fhir_explorer'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-300 hover:bg-slate-700/60'
              }`}
            >
              <FileCode2 className="w-3.5 h-3.5 mr-1.5" />
              ABDM FHIR
            </button>
          </nav>

          {/* Language Selector */}
          <div className="relative flex items-center">
            <Languages className="w-4 h-4 text-slate-400 absolute left-2 pointer-events-none" />
            <select
              id="language-select"
              value={selectedLanguage}
              aria-label="Select Preferred Indian Language"
              onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
              className="bg-slate-800 text-slate-200 text-xs pl-7 pr-3 py-1.5 rounded-lg border border-slate-700 font-medium focus:ring-1 focus:ring-blue-500 focus:outline-none cursor-pointer"
            >
              {INDIAN_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.nativeName} ({lang.name})
                </option>
              ))}
            </select>
          </div>

          {/* Reset / New Patient Session */}
          <button
            id="reset-session-btn"
            onClick={onResetSession}
            title="Start New Patient Session"
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg border border-slate-700 transition"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
