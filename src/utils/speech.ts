/**
 * Web Speech API & Resilient Audio Engine for MediKiosk
 * Provides Speech Synthesis + Web Audio Acoustic Tone Cues + Multilingual Indian voice mapping
 */

// Track current active language selected by user
let currentActiveLanguage: string = 'hi';

// Speech session generation counter to invalidate stale speech requests
let speechSessionId: number = 0;

// Active AbortController for cloud TTS fetch requests
let activeCloudTTSAbortController: AbortController | null = null;

export function getCurrentSpeechLanguage(): string {
  return currentActiveLanguage;
}

export function getCurrentSpeechSessionId(): number {
  return speechSessionId;
}

export function setCurrentSpeechLanguage(lang: string): void {
  if (lang) {
    const normalized = normalizeLanguageCode(lang);
    if (normalized !== currentActiveLanguage) {
      currentActiveLanguage = normalized;
      // Immediately stop and invalidate any currently playing speech or pending audio
      stopSpeaking();
    } else {
      currentActiveLanguage = normalized;
    }
  }
}

// Cached voices list
let cachedVoices: SpeechSynthesisVoice[] = [];

// Initialize voices immediately and listen for changes
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  const updateVoices = () => {
    try {
      const v = window.speechSynthesis.getVoices();
      if (v && v.length > 0) {
        cachedVoices = v;
      }
    } catch (e) {
      console.warn('Error loading speech voices:', e);
    }
  };

  updateVoices();
  if (window.speechSynthesis.onvoiceschanged !== undefined) {
    window.speechSynthesis.onvoiceschanged = updateVoices;
  }
}

// Gentle Web Audio API acoustic chime to give instant auditory feedback
function playMedicalChime(): void {
  try {
    if (typeof window === 'undefined') return;
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    // Two-tone pleasant hospital chime
    osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
    osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.12); // E5

    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.36);
  } catch (err) {
    // Non-fatal if audio context is blocked
  }
}

// Standard BCP-47 locale per supported Indian language (hi-IN, en-IN, ta-IN, te-IN, bn-IN, mr-IN, gu-IN, kn-IN, pa-IN)
export const BCP47_LOCALE_MAP: Record<string, string> = {
  hi: 'hi-IN',
  en: 'en-IN',
  ta: 'ta-IN',
  te: 'te-IN',
  bn: 'bn-IN',
  mr: 'mr-IN',
  gu: 'gu-IN',
  kn: 'kn-IN',
  pa: 'pa-IN',
};

// Candidate BCP 47 codes to match across OS/browser variations
export const CANDIDATE_LOCALES: Record<string, string[]> = {
  hi: ['hi-IN', 'hi_IN', 'hi'],
  en: ['en-IN', 'en_IN', 'en-GB', 'en-US', 'en'],
  ta: ['ta-IN', 'ta_IN', 'ta-LK', 'ta'],
  te: ['te-IN', 'te_IN', 'te'],
  bn: ['bn-IN', 'bn_IN', 'bn-BD', 'bn'],
  mr: ['mr-IN', 'mr_IN', 'mr'],
  gu: ['gu-IN', 'gu_IN', 'gu'],
  kn: ['kn-IN', 'kn_IN', 'kn'],
  pa: ['pa-IN', 'pa_IN', 'pa-PK', 'pa'],
};

// Voice name and tag keywords for regional voice detection on Windows/Chrome/Edge/macOS/Android
export const LANG_VOICE_KEYWORDS: Record<string, string[]> = {
  hi: ['hindi', 'hi-in', 'hi_in', 'हिन्दी', 'swara', 'madhur', 'hemant', 'kalpana'],
  en: ['en-in', 'en_in', 'english (india)', 'neerja', 'prabhat', 'ravi', 'heera'],
  ta: ['tamil', 'ta-in', 'ta_in', 'தமிழ்', 'pallavi', 'valluvar'],
  te: ['telugu', 'te-in', 'te_in', 'తెలుగు', 'mohan', 'shruti'],
  bn: ['bengali', 'bangla', 'bn-in', 'bn_in', 'bn-bd', 'বাংলা', 'bashkar', 'tanishaa'],
  mr: ['marathi', 'mr-in', 'mr_in', 'मराठी', 'aarohi', 'manohar'],
  gu: ['gujarati', 'gu-in', 'gu_in', 'ગુજરાતી', 'dhwani', 'niranjan'],
  kn: ['kannada', 'kn-in', 'kn_in', 'ಕನ್ನಡ', 'gagan', 'sapna'],
  pa: ['punjabi', 'pa-in', 'pa_in', 'ਪੰਜਾਬੀ', 'raavi', 'ojas'],
};

// Helper to normalize language string to 2-letter key
export function normalizeLanguageCode(langCode?: string): string {
  const clean = (langCode || currentActiveLanguage || 'hi').toLowerCase().replace('_', '-').trim();
  if (clean.startsWith('hi') || clean.includes('hindi')) return 'hi';
  if (clean.startsWith('en') || clean.includes('english')) return 'en';
  if (clean.startsWith('ta') || clean.includes('tamil')) return 'ta';
  if (clean.startsWith('te') || clean.includes('telugu')) return 'te';
  if (clean.startsWith('bn') || clean.includes('bengali') || clean.includes('bangla')) return 'bn';
  if (clean.startsWith('mr') || clean.includes('marathi')) return 'mr';
  if (clean.startsWith('gu') || clean.includes('gujarati')) return 'gu';
  if (clean.startsWith('kn') || clean.includes('kannada')) return 'kn';
  if (clean.startsWith('pa') || clean.includes('punjabi')) return 'pa';
  return clean.slice(0, 2);
}

// Helper to query live voices and wait if Chromium/Edge is loading voices asynchronously
export async function getVoicesAsync(): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return [];
  }

  const live = window.speechSynthesis.getVoices();
  if (live && live.length >= 10) {
    cachedVoices = live;
    return live;
  }

  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (!done) {
        done = true;
        const current = window.speechSynthesis.getVoices();
        cachedVoices = current && current.length > 0 ? current : (cachedVoices.length > 0 ? cachedVoices : []);
        resolve(cachedVoices);
      }
    };

    const timer = setTimeout(finish, 350);

    const onVoices = () => {
      clearTimeout(timer);
      finish();
    };

    window.speechSynthesis.addEventListener('voiceschanged', onVoices, { once: true });
    if (window.speechSynthesis.onvoiceschanged === null) {
      window.speechSynthesis.onvoiceschanged = onVoices;
    }
  });
}

// Selects the best available SpeechSynthesisVoice matching the language/locale
export function findBestVoiceForLanguage(
  voices: SpeechSynthesisVoice[],
  langCode: string
): SpeechSynthesisVoice | null {
  if (!voices || voices.length === 0) return null;

  const langKey = normalizeLanguageCode(langCode);
  const targetLocale = BCP47_LOCALE_MAP[langKey] || `${langKey}-IN`;
  const candidates = CANDIDATE_LOCALES[langKey] || [targetLocale, `${langKey}_IN`, langKey];
  const keywords = LANG_VOICE_KEYWORDS[langKey] || [langKey];

  // Safety filter: exclude voices that belong to another language
  // NEVER allow an English or Hindi voice to be assigned when another regional language is requested
  const isExcludedVoice = (v: SpeechSynthesisVoice): boolean => {
    const vLang = (v.lang || '').toLowerCase().replace('_', '-');
    const vName = (v.name || '').toLowerCase();

    // If requested language is not Hindi, reject all Hindi voices
    if (langKey !== 'hi') {
      if (
        vLang.startsWith('hi') ||
        vName.includes('hindi') ||
        vName.includes('हिन्दी') ||
        vName.includes('swara') ||
        vName.includes('madhur') ||
        vName.includes('hemant') ||
        vName.includes('kalpana')
      ) {
        return true;
      }
    }

    // If requested language is not English, reject all English voices
    if (langKey !== 'en') {
      if (
        vLang.startsWith('en') ||
        vName.includes('english') ||
        vName.includes('david') ||
        vName.includes('zira') ||
        vName.includes('mark') ||
        vName.includes('neerja') ||
        vName.includes('prabhat')
      ) {
        return true;
      }
    }

    // If requested language is regional, reject any voice of other regional languages
    const otherKeys = ['ta', 'te', 'bn', 'mr', 'gu', 'kn', 'pa'].filter((k) => k !== langKey);
    for (const other of otherKeys) {
      if (vLang.startsWith(other)) return true;
      const otherKws = LANG_VOICE_KEYWORDS[other] || [];
      if (otherKws.some((kw) => vName.includes(kw))) return true;
    }

    return false;
  };

  interface ScoredVoice {
    voice: SpeechSynthesisVoice;
    score: number;
  }

  const scoredVoices: ScoredVoice[] = [];

  for (const voice of voices) {
    if (isExcludedVoice(voice)) continue;

    const vLang = (voice.lang || '').toLowerCase().replace('_', '-');
    const vName = (voice.name || '').toLowerCase();
    let score = 0;

    // 1. Language tag match
    if (vLang === targetLocale.toLowerCase()) {
      // Exact BCP-47 locale match (e.g. 'ta-in' === 'ta-in')
      score += 120;
    } else if (candidates.some((c) => vLang === c.toLowerCase().replace('_', '-'))) {
      score += 100;
    } else if (vLang.startsWith(`${langKey}-`) || vLang.startsWith(`${langKey}_`)) {
      score += 90;
    } else if (vLang === langKey) {
      score += 80;
    }

    // 2. Name & keyword match (e.g. "Pallavi", "Google தமிழ்", "Raavi")
    const matchesKeyword = keywords.some((kw) => vName.includes(kw) || vLang.includes(kw));
    if (matchesKeyword) {
      score += 70;
    }

    // If this voice doesn't match the language tag or keywords, skip it
    if (score === 0) continue;

    // 3. Indian region preference
    if (vLang.includes('in') || vName.includes('india') || vName.includes('(india)')) {
      score += 30;
    }

    // 4. Natural / Online neural voice preference (e.g. Microsoft Edge Natural Voices)
    if (vName.includes('natural') || vName.includes('online')) {
      score += 40;
    }

    // 5. Google TTS voice preference
    if (vName.includes('google')) {
      score += 25;
    }

    // 6. Default voice tie-breaker
    if (voice.default) {
      score += 5;
    }

    scoredVoices.push({ voice, score });
  }

  if (scoredVoices.length === 0) {
    return null;
  }

  // Sort descending by score to select the best available voice
  scoredVoices.sort((a, b) => b.score - a.score);
  return scoredVoices[0].voice;
}

// Active cloud audio element tracker
let currentCloudAudio: HTMLAudioElement | null = null;

/**
 * Cloud TTS Fallback Engine
 * Asynchronously plays translated text in the selected Indian regional language
 * via the secure backend proxy (/api/tts).
 */
export async function speakViaCloudTTS(
  text: string,
  langKey: string,
  rate: number = 0.85,
  onStart?: () => void,
  onEnd?: () => void,
  requestId?: number
): Promise<void> {
  return new Promise(async (resolve) => {
    let isCompleted = false;
    const finish = () => {
      if (!isCompleted) {
        isCompleted = true;
        if (onEnd) onEnd();
        resolve();
      }
    };

    const targetRequestId = requestId !== undefined ? requestId : speechSessionId;
    const normalizedTargetLang = normalizeLanguageCode(langKey);

    // Immediate check: cancel if request is stale or language already changed
    if (
      targetRequestId !== speechSessionId ||
      normalizedTargetLang !== normalizeLanguageCode(currentActiveLanguage)
    ) {
      finish();
      return;
    }

    // Abort any prior in-flight fetch
    if (activeCloudTTSAbortController) {
      try {
        activeCloudTTSAbortController.abort();
      } catch (e) {}
      activeCloudTTSAbortController = null;
    }

    const abortController = new AbortController();
    activeCloudTTSAbortController = abortController;

    // Safety timeout in case audio loading stalls
    const words = text.split(' ').length;
    const estimatedDurationMs = Math.max(4000, (words / 2) * 1000 + 4000);
    const timer = setTimeout(finish, estimatedDurationMs);

    try {
      if (currentCloudAudio) {
        try {
          currentCloudAudio.pause();
          currentCloudAudio.currentTime = 0;
          currentCloudAudio.src = '';
        } catch (e) {}
        currentCloudAudio = null;
      }

      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, lang: normalizedTargetLang }),
        signal: abortController.signal,
      });

      // Guard check after network response
      if (
        targetRequestId !== speechSessionId ||
        normalizedTargetLang !== normalizeLanguageCode(currentActiveLanguage) ||
        abortController.signal.aborted
      ) {
        clearTimeout(timer);
        finish();
        return;
      }

      if (!response.ok) {
        console.warn(`Cloud TTS response status: ${response.status}`);
        clearTimeout(timer);
        finish();
        return;
      }

      const blob = await response.blob();

      // Guard check after blob conversion
      if (
        targetRequestId !== speechSessionId ||
        normalizedTargetLang !== normalizeLanguageCode(currentActiveLanguage) ||
        abortController.signal.aborted
      ) {
        clearTimeout(timer);
        finish();
        return;
      }

      const audioUrl = URL.createObjectURL(blob);
      const audio = new Audio(audioUrl);
      currentCloudAudio = audio;

      audio.playbackRate = Math.max(0.7, Math.min(rate, 1.3));

      audio.onplay = () => {
        // Double check when audio actually starts playing
        if (
          targetRequestId !== speechSessionId ||
          normalizedTargetLang !== normalizeLanguageCode(currentActiveLanguage)
        ) {
          try {
            audio.pause();
            audio.currentTime = 0;
            audio.src = '';
          } catch (e) {}
          if (currentCloudAudio === audio) currentCloudAudio = null;
          return;
        }
        if (onStart) onStart();
      };

      audio.onended = () => {
        clearTimeout(timer);
        URL.revokeObjectURL(audioUrl);
        if (currentCloudAudio === audio) {
          currentCloudAudio = null;
        }
        finish();
      };

      audio.onerror = (e) => {
        console.warn('Cloud audio playback note:', e);
        clearTimeout(timer);
        URL.revokeObjectURL(audioUrl);
        if (currentCloudAudio === audio) {
          currentCloudAudio = null;
        }
        finish();
      };

      // Guard check before audio.play()
      if (
        targetRequestId !== speechSessionId ||
        normalizedTargetLang !== normalizeLanguageCode(currentActiveLanguage)
      ) {
        clearTimeout(timer);
        URL.revokeObjectURL(audioUrl);
        if (currentCloudAudio === audio) currentCloudAudio = null;
        finish();
        return;
      }

      await audio.play();
    } catch (err: any) {
      if (err?.name !== 'AbortError') {
        console.warn('Cloud TTS playback note:', err);
      }
      clearTimeout(timer);
      finish();
    }
  });
}

export function speakText(
  text: string,
  langCode?: string,
  rate: number = 0.85,
  onStart?: () => void,
  onEnd?: () => void
): Promise<void> {
  return new Promise(async (resolve) => {
    // Sanitize and clean text for speech engine
    const cleanText = text
      .replace(/[*#_`~]/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    if (!cleanText) {
      if (onEnd) onEnd();
      resolve();
      return;
    }

    // Stop any existing speech or cloud playback, invalidating prior sessions
    stopSpeaking();
    const thisRequestId = speechSessionId;

    // Resolve current language and standard BCP-47 locale
    const effectiveLang = langCode || currentActiveLanguage || 'hi';
    const langKey = normalizeLanguageCode(effectiveLang);
    const targetLocale = BCP47_LOCALE_MAP[langKey] || `${langKey}-IN`;

    // Reject if this speech does not match the currently active language
    if (langKey !== normalizeLanguageCode(currentActiveLanguage)) {
      if (onEnd) onEnd();
      resolve();
      return;
    }

    // Play subtle auditory chime for accessibility confirmation
    playMedicalChime();

    // 1. Keep the existing Hindi and English browser TTS unchanged
    if (langKey === 'hi' || langKey === 'en') {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        if (onEnd) onEnd();
        resolve();
        return;
      }

      try {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        window.speechSynthesis.cancel();
      } catch (e) {}

      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = targetLocale;
      utterance.rate = Math.max(0.65, Math.min(rate, 1.4));
      utterance.pitch = 1.0;

      const voices = await getVoicesAsync();

      // Guard check: speech was cancelled or language changed during voice lookup
      if (
        thisRequestId !== speechSessionId ||
        langKey !== normalizeLanguageCode(currentActiveLanguage)
      ) {
        if (onEnd) onEnd();
        resolve();
        return;
      }

      const selectedVoice = findBestVoiceForLanguage(voices, langKey);

      if (selectedVoice) {
        utterance.voice = selectedVoice;
        utterance.lang = selectedVoice.lang || targetLocale;
      } else {
        utterance.voice = null;
        utterance.lang = targetLocale;
      }

      let isCompleted = false;
      const finish = () => {
        if (!isCompleted) {
          isCompleted = true;
          if (onEnd) onEnd();
          resolve();
        }
      };

      utterance.onstart = () => {
        // Guard check on utterance start
        if (
          thisRequestId !== speechSessionId ||
          langKey !== normalizeLanguageCode(currentActiveLanguage)
        ) {
          try {
            window.speechSynthesis.cancel();
          } catch (e) {}
          finish();
          return;
        }
        if (onStart) onStart();
      };
      utterance.onend = finish;
      utterance.onerror = (err) => {
        console.warn('Speech synthesis playback note:', err);
        finish();
      };

      const words = cleanText.split(' ').length;
      const estimatedDurationMs = Math.max(3000, (words / 2) * 1000 + 2500);
      const timer = setTimeout(finish, estimatedDurationMs);

      // Final guard check before speak()
      if (
        thisRequestId !== speechSessionId ||
        langKey !== normalizeLanguageCode(currentActiveLanguage)
      ) {
        clearTimeout(timer);
        finish();
        return;
      }

      try {
        window.speechSynthesis.speak(utterance);
      } catch (err) {
        console.error('Error in window.speechSynthesis.speak:', err);
        clearTimeout(timer);
        finish();
      }
      return;
    }

    // 2. For regional languages (ta, te, bn, mr, gu, kn, pa):
    // Check if browser has a genuine native local voice; if not, use cloud TTS fallback
    let selectedVoice: SpeechSynthesisVoice | null = null;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const voices = await getVoicesAsync();
      // Guard check after voice lookup
      if (
        thisRequestId !== speechSessionId ||
        langKey !== normalizeLanguageCode(currentActiveLanguage)
      ) {
        if (onEnd) onEnd();
        resolve();
        return;
      }
      selectedVoice = findBestVoiceForLanguage(voices, langKey);
    }

    // Guard check before dispatching utterance or cloud TTS
    if (
      thisRequestId !== speechSessionId ||
      langKey !== normalizeLanguageCode(currentActiveLanguage)
    ) {
      if (onEnd) onEnd();
      resolve();
      return;
    }

    if (selectedVoice) {
      // Browser has a verified native voice for this language
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.voice = selectedVoice;
      utterance.lang = selectedVoice.lang || targetLocale;
      utterance.rate = Math.max(0.65, Math.min(rate, 1.4));
      utterance.pitch = 1.0;

      let isCompleted = false;
      const finish = () => {
        if (!isCompleted) {
          isCompleted = true;
          if (onEnd) onEnd();
          resolve();
        }
      };

      utterance.onstart = () => {
        if (
          thisRequestId !== speechSessionId ||
          langKey !== normalizeLanguageCode(currentActiveLanguage)
        ) {
          try {
            window.speechSynthesis.cancel();
          } catch (e) {}
          finish();
          return;
        }
        if (onStart) onStart();
      };
      utterance.onend = finish;
      utterance.onerror = (err) => {
        console.warn('Browser speech synthesis error, using cloud TTS fallback:', err);
        if (
          thisRequestId === speechSessionId &&
          langKey === normalizeLanguageCode(currentActiveLanguage)
        ) {
          speakViaCloudTTS(cleanText, langKey, rate, onStart, onEnd, thisRequestId).then(resolve);
        } else {
          finish();
        }
      };

      const words = cleanText.split(' ').length;
      const estimatedDurationMs = Math.max(3000, (words / 2) * 1000 + 2500);
      const timer = setTimeout(finish, estimatedDurationMs);

      // Final guard before speak()
      if (
        thisRequestId !== speechSessionId ||
        langKey !== normalizeLanguageCode(currentActiveLanguage)
      ) {
        clearTimeout(timer);
        finish();
        return;
      }

      try {
        window.speechSynthesis.speak(utterance);
      } catch (err) {
        clearTimeout(timer);
        if (
          thisRequestId === speechSessionId &&
          langKey === normalizeLanguageCode(currentActiveLanguage)
        ) {
          speakViaCloudTTS(cleanText, langKey, rate, onStart, onEnd, thisRequestId).then(resolve);
        } else {
          finish();
        }
      }
    } else {
      // Browser has no suitable local voice for this language -> Use Cloud TTS fallback
      // Do NOT fall back to Hindi or English
      await speakViaCloudTTS(cleanText, langKey, rate, onStart, onEnd, thisRequestId);
      resolve();
    }
  });
}

export function stopSpeaking(): void {
  // 1. Invalidate any pending async speech / cloud TTS requests
  speechSessionId++;

  // 2. Abort in-flight cloud TTS network fetch immediately
  if (activeCloudTTSAbortController) {
    try {
      activeCloudTTSAbortController.abort();
    } catch (e) {}
    activeCloudTTSAbortController = null;
  }

  // 3. Stop, pause, and detach currently playing HTMLAudioElement
  if (currentCloudAudio) {
    try {
      currentCloudAudio.pause();
      currentCloudAudio.currentTime = 0;
      currentCloudAudio.src = '';
      currentCloudAudio.load();
    } catch (e) {}
    currentCloudAudio = null;
  }

  // 4. Cancel any browser SpeechSynthesis audio immediately
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch (e) {
      // Ignore
    }
  }
}
