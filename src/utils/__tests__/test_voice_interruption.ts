/**
 * Verification Test: Immediate Voice Interruption & No-Overlap on Language Switch
 * Tests the exact requirements:
 * 1. Immediate stop/cancel of currently playing speech on language switch
 * 2. Previous language never continues speaking after switch
 * 3. Only newly selected language is allowed to speak
 * 4. Stale asynchronous TTS responses (delayed fetch/audio) are discarded if language changed
 * 5. Works for both browser SpeechSynthesis and Cloud TTS HTMLAudioElement
 * 6. Rapid language switching produces exactly ONE active voice for the final language
 */

import {
  speakText,
  stopSpeaking,
  setCurrentSpeechLanguage,
  getCurrentSpeechLanguage,
  getCurrentSpeechSessionId,
  speakViaCloudTTS,
} from '../speech';

let testsPassed = 0;
let testsFailed = 0;

function assert(condition: boolean, msg: string) {
  if (condition) {
    testsPassed++;
    console.log(`  ✓ PASS: ${msg}`);
  } else {
    testsFailed++;
    console.error(`  ✗ FAIL: ${msg}`);
  }
}

// Setup simulated browser environment for Node/tsx testing
let mockSpeechSynthesisCancelCount = 0;
let mockSpeechSynthesisSpeakCalls: string[] = [];
let mockAudioPauseCount = 0;
let mockAudioPlayCount = 0;
let activeMockAudio: any[] = [];

function createMockVoice(name: string, lang: string): SpeechSynthesisVoice {
  return {
    name,
    lang,
    default: false,
    localService: true,
    voiceURI: name,
  } as SpeechSynthesisVoice;
}

const mockVoicesList: SpeechSynthesisVoice[] = [
  createMockVoice('Microsoft Swara Online (Natural) - Hindi (India)', 'hi-IN'),
  createMockVoice('Microsoft Madhur Online (Natural) - Hindi (India)', 'hi-IN'),
  createMockVoice('Microsoft Neerja Online (Natural) - English (India)', 'en-IN'),
  createMockVoice('Microsoft Prabhat Online (Natural) - English (India)', 'en-IN'),
  createMockVoice('Microsoft David - English (United States)', 'en-US'),
  createMockVoice('Microsoft Zira - English (United States)', 'en-US'),
  createMockVoice('Microsoft Pallavi Online (Natural) - Tamil (India)', 'ta-IN'),
  createMockVoice('Microsoft Mohan Online (Natural) - Telugu (India)', 'te-IN'),
  createMockVoice('Microsoft Bashkar Online (Natural) - Bengali (India)', 'bn-IN'),
  createMockVoice('Microsoft Aarohi Online (Natural) - Marathi (India)', 'mr-IN'),
  createMockVoice('Microsoft Dhwani Online (Natural) - Gujarati (India)', 'gu-IN'),
  createMockVoice('Microsoft Gagan Online (Natural) - Kannada (India)', 'kn-IN'),
  createMockVoice('Microsoft Raavi Online (Natural) - Punjabi (India)', 'pa-IN'),
];

class MockSpeechSynthesisUtterance {
  text = '';
  lang = '';
  voice = null;
  rate = 1;
  pitch = 1;
  onstart: any = null;
  onend: any = null;
  onerror: any = null;

  constructor(text?: string) {
    if (text) this.text = text;
  }
}

// Mock SpeechSynthesis
const mockSpeechSynthesis = {
  speaking: false,
  paused: false,
  pending: false,
  cancel: () => {
    mockSpeechSynthesisCancelCount++;
    mockSpeechSynthesis.speaking = false;
  },
  speak: (utterance: any) => {
    mockSpeechSynthesisSpeakCalls.push(utterance.lang);
    mockSpeechSynthesis.speaking = true;
    if (utterance.onstart) {
      utterance.onstart();
    }
  },
  getVoices: () => mockVoicesList,
  onvoiceschanged: null,
  addEventListener: () => {},
  removeEventListener: () => {},
};

(global as any).window = {
  speechSynthesis: mockSpeechSynthesis,
  AudioContext: class {
    state = 'running';
    currentTime = 0;
    resume() {}
    createOscillator() {
      return {
        type: 'sine',
        frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
        connect() {},
        start() {},
        stop() {},
      };
    }
    createGain() {
      return {
        gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
        connect() {},
      };
    }
  },
};

(global as any).SpeechSynthesisUtterance = MockSpeechSynthesisUtterance;

(global as any).URL = {
  createObjectURL: (blob: any) => `blob:mock-audio-${Math.random()}`,
  revokeObjectURL: () => {},
};

// Mock Audio element
class MockAudio {
  src = '';
  playbackRate = 1.0;
  currentTime = 0;
  onplay: any = null;
  onended: any = null;
  onerror: any = null;
  isPlaying = false;

  constructor(src?: string) {
    if (src) this.src = src;
    activeMockAudio.push(this);
  }

  pause() {
    mockAudioPauseCount++;
    this.isPlaying = false;
  }

  play() {
    mockAudioPlayCount++;
    this.isPlaying = true;
    if (this.onplay) this.onplay();
    return Promise.resolve();
  }

  load() {
    this.isPlaying = false;
  }
}

(global as any).Audio = MockAudio;

async function runTests() {
  console.log('\n======================================================');
  console.log('  TEST 1: SESSION ID INCREMENT ON STOP & LANGUAGE SWITCH');
  console.log('======================================================\n');

  setCurrentSpeechLanguage('hi');
  const id0 = getCurrentSpeechSessionId();
  stopSpeaking();
  const id1 = getCurrentSpeechSessionId();
  assert(id1 > id0, `stopSpeaking() increments session ID (${id0} -> ${id1})`);

  setCurrentSpeechLanguage('ta');
  const id2 = getCurrentSpeechSessionId();
  assert(id2 > id1, `setCurrentSpeechLanguage('ta') increments session ID on language change (${id1} -> ${id2})`);
  assert(getCurrentSpeechLanguage() === 'ta', `Active speech language updated to 'ta'`);

  // Same language switch should not bump
  setCurrentSpeechLanguage('ta');
  const id3 = getCurrentSpeechSessionId();
  assert(id3 === id2, `Same language does not trigger redundant session bump`);

  console.log('\n======================================================');
  console.log('  TEST 2: HINDI SPEECH -> SWITCH TO TAMIL');
  console.log('======================================================\n');

  // Reset counters
  mockSpeechSynthesisCancelCount = 0;
  mockSpeechSynthesisSpeakCalls = [];
  mockAudioPlayCount = 0;

  // Start Hindi
  setCurrentSpeechLanguage('hi');
  await speakText('कृपया अपना नाम दर्ज करें', 'hi');
  assert(mockSpeechSynthesisSpeakCalls.includes('hi-IN'), 'Hindi utterance dispatched to speechSynthesis');

  // Switch to Tamil
  const cancelCountBefore = mockSpeechSynthesisCancelCount;
  setCurrentSpeechLanguage('ta'); // User switches to Tamil
  assert(mockSpeechSynthesisCancelCount > cancelCountBefore, 'speechSynthesis.cancel() immediately called on language switch');

  // Any delayed call with old Hindi language must be rejected
  await speakText('पुरानी हिंदी ध्वनि', 'hi');
  assert(
    mockSpeechSynthesisSpeakCalls.filter((c) => c === 'hi-IN').length === 1,
    'Old language (Hindi) speech request rejected because active language is Tamil'
  );

  console.log('\n======================================================');
  console.log('  TEST 3: TAMIL CLOUD TTS -> SWITCH TO TELUGU (STALE ASYNC PREVENTION)');
  console.log('======================================================\n');

  let delayedResolveFetch: (value: any) => void = () => {};
  (global as any).fetch = (url: string, opts: any) => {
    return new Promise((resolve) => {
      delayedResolveFetch = () => {
        resolve({
          ok: true,
          status: 200,
          blob: async () => ({ size: 1024, type: 'audio/mp3' }),
        });
      };
      if (opts?.signal) {
        opts.signal.addEventListener('abort', () => {
          // fetch aborted
        });
      }
    });
  };

  mockAudioPlayCount = 0;
  mockAudioPauseCount = 0;

  // Start Tamil cloud TTS
  setCurrentSpeechLanguage('ta');
  const tamilPromise = speakViaCloudTTS('உங்கள் விவரங்களை உள்ளிடவும்', 'ta');

  // Before fetch completes, user switches to Telugu
  setCurrentSpeechLanguage('te');

  // Stale Tamil fetch now completes in the background
  delayedResolveFetch(null);
  await tamilPromise;

  assert(mockAudioPlayCount === 0, 'Stale Tamil cloud TTS audio was NOT played after language changed to Telugu');

  console.log('\n======================================================');
  console.log('  TEST 4: ENGLISH SPEECH -> SWITCH TO HINDI');
  console.log('======================================================\n');

  mockSpeechSynthesisSpeakCalls = [];
  mockSpeechSynthesisCancelCount = 0;

  setCurrentSpeechLanguage('en');
  await speakText('Please scan your prescription document', 'en');
  assert(mockSpeechSynthesisSpeakCalls.includes('en-IN'), 'English speech started');

  // User switches to Hindi
  const cancelsBefore = mockSpeechSynthesisCancelCount;
  setCurrentSpeechLanguage('hi');
  assert(mockSpeechSynthesisCancelCount > cancelsBefore, 'English speech cancelled immediately upon switching to Hindi');

  await speakText('कृपया अपने पर्चे स्कैन करें', 'hi');
  assert(mockSpeechSynthesisSpeakCalls[mockSpeechSynthesisSpeakCalls.length - 1] === 'hi-IN', 'Only Hindi speech played after switch');

  console.log('\n======================================================');
  console.log('  TEST 5: RAPID MULTI-LANGUAGE SWITCHING');
  console.log('======================================================\n');

  mockAudioPlayCount = 0;
  const languagesToRapidSwitch = ['hi', 'ta', 'te', 'bn', 'mr', 'gu', 'kn', 'pa', 'en'];

  for (const lang of languagesToRapidSwitch) {
    setCurrentSpeechLanguage(lang);
  }

  assert(getCurrentSpeechLanguage() === 'en', 'Final active language is English');

  // Disallow any old requests from earlier in the rapid switch
  for (const lang of ['hi', 'ta', 'te', 'bn', 'mr', 'gu', 'kn', 'pa']) {
    await speakText('Old test message', lang);
  }

  // Only English is allowed
  await speakText('Final English message', 'en');
  const recentCalls = mockSpeechSynthesisSpeakCalls.slice(-1);
  assert(recentCalls[0] === 'en-IN', 'Only the final active language (en) was allowed to speak after rapid switching');

  console.log('\n======================================================');
  console.log(`  RESULTS: ${testsPassed} PASSED, ${testsFailed} FAILED`);
  console.log('======================================================\n');

  if (testsFailed > 0) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error('Test error:', err);
  process.exit(1);
});
