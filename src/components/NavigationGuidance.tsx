import React from 'react';
import { Compass, Volume2, VolumeX, ArrowRight, AlertCircle, Sparkles } from 'lucide-react';
import { LanguageCode } from '../types';
import { NavigationGuidanceData } from '../utils/navigationGuidance';

interface NavigationGuidanceProps {
  guidance: NavigationGuidanceData;
  selectedLanguage: LanguageCode;
  onPlayAudio?: () => void;
  isPlayingAudio?: boolean;
  className?: string;
}

export const NavigationGuidance: React.FC<NavigationGuidanceProps> = ({
  guidance,
  selectedLanguage,
  onPlayAudio,
  isPlayingAudio = false,
  className = '',
}) => {
  return (
    <div
      aria-live="polite"
      role="region"
      aria-label="Next Step Navigation Guidance"
      className={`bg-gradient-to-r from-blue-950/80 via-slate-900/95 to-indigo-950/80 border border-blue-500/40 rounded-2xl p-4 shadow-lg shadow-blue-950/40 relative overflow-hidden backdrop-blur-sm transition-all duration-200 ${className}`}
    >
      {/* Background ambient decorative glow */}
      <div className="absolute -right-8 -bottom-8 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />

      <div className="flex items-center justify-between gap-3">
        <div className="flex items-start sm:items-center space-x-3.5">
          {/* Action icon badge */}
          <div className="w-10 h-10 rounded-xl bg-blue-600/25 border border-blue-500/40 text-blue-300 flex items-center justify-center shrink-0 shadow-inner mt-0.5 sm:mt-0">
            {guidance.isActionReady ? (
              <Compass className="w-5 h-5 text-blue-400 animate-spin-slow" />
            ) : (
              <AlertCircle className="w-5 h-5 text-amber-400" />
            )}
          </div>

          <div>
            <div className="flex items-center space-x-2">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 inline-flex items-center">
                <Sparkles className="w-2.5 h-2.5 mr-1 text-blue-400" />
                {guidance.stepTitle}
              </span>
            </div>

            <p className="text-sm font-semibold text-slate-100 mt-1 leading-snug">
              {guidance.guidanceText}
            </p>
          </div>
        </div>

        {/* Audio prompt button if audio handler is provided */}
        {onPlayAudio && (
          <button
            onClick={onPlayAudio}
            title={isPlayingAudio ? 'Stop speech' : 'Listen to guidance'}
            className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center shrink-0 transition-all cursor-pointer ${
              isPlayingAudio
                ? 'bg-rose-500/20 border-rose-500/40 text-rose-300 hover:bg-rose-500/30'
                : 'bg-blue-600/20 border-blue-500/40 text-blue-300 hover:bg-blue-600/30'
            }`}
          >
            {isPlayingAudio ? (
              <VolumeX className="w-4 h-4 text-rose-400 animate-pulse" />
            ) : (
              <Volume2 className="w-4 h-4 text-blue-400" />
            )}
          </button>
        )}
      </div>
    </div>
  );
};
