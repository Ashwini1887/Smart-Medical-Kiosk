/**
 * Verification Test for MediKiosk Multilingual Speech Synthesis Voice Selection
 * Verifies that:
 * 1. Each supported language (hi, en, ta, te, bn, mr, gu, kn, pa) selects its corresponding native voice
 * 2. Voice matching assigns the appropriate BCP-47 locale (hi-IN, en-IN, ta-IN, te-IN, bn-IN, mr-IN, gu-IN, kn-IN, pa-IN)
 * 3. Never falls back to English or Hindi when a regional language is selected
 * 4. Chooses the best voice when multiple voices exist for a language
 * 5. Normalizes language codes accurately (e.g. 'ta', 'ta-IN', 'TA')
 */

import {
  BCP47_LOCALE_MAP,
  CANDIDATE_LOCALES,
  LANG_VOICE_KEYWORDS,
  normalizeLanguageCode,
  findBestVoiceForLanguage,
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

// Mock SpeechSynthesisVoice factory
function createMockVoice(
  name: string,
  lang: string,
  options?: { default?: boolean; localService?: boolean }
): SpeechSynthesisVoice {
  return {
    name,
    lang,
    default: options?.default ?? false,
    localService: options?.localService ?? true,
    voiceURI: name,
  } as SpeechSynthesisVoice;
}

// Representative voice lists simulating Windows Edge, Chrome, Android, and Windows SAPI
const mockEdgeVoices: SpeechSynthesisVoice[] = [
  createMockVoice('Microsoft David - English (United States)', 'en-US', { default: true }),
  createMockVoice('Microsoft Zira - English (United States)', 'en-US'),
  createMockVoice('Microsoft Swara Online (Natural) - Hindi (India)', 'hi-IN'),
  createMockVoice('Microsoft Madhur Online (Natural) - Hindi (India)', 'hi-IN'),
  createMockVoice('Microsoft Neerja Online (Natural) - English (India)', 'en-IN'),
  createMockVoice('Microsoft Prabhat Online (Natural) - English (India)', 'en-IN'),
  createMockVoice('Microsoft Pallavi Online (Natural) - Tamil (India)', 'ta-IN'),
  createMockVoice('Microsoft Valluvar Online (Natural) - Tamil (India)', 'ta-IN'),
  createMockVoice('Microsoft Mohan Online (Natural) - Telugu (India)', 'te-IN'),
  createMockVoice('Microsoft Shruti Online (Natural) - Telugu (India)', 'te-IN'),
  createMockVoice('Microsoft Bashkar Online (Natural) - Bengali (India)', 'bn-IN'),
  createMockVoice('Microsoft Tanishaa Online (Natural) - Bengali (India)', 'bn-IN'),
  createMockVoice('Microsoft Aarohi Online (Natural) - Marathi (India)', 'mr-IN'),
  createMockVoice('Microsoft Manohar Online (Natural) - Marathi (India)', 'mr-IN'),
  createMockVoice('Microsoft Dhwani Online (Natural) - Gujarati (India)', 'gu-IN'),
  createMockVoice('Microsoft Niranjan Online (Natural) - Gujarati (India)', 'gu-IN'),
  createMockVoice('Microsoft Gagan Online (Natural) - Kannada (India)', 'kn-IN'),
  createMockVoice('Microsoft Sapna Online (Natural) - Kannada (India)', 'kn-IN'),
  createMockVoice('Microsoft Raavi Online (Natural) - Punjabi (India)', 'pa-IN'),
  createMockVoice('Microsoft Ojas Online (Natural) - Punjabi (India)', 'pa-IN'),
];

const mockChromeVoices: SpeechSynthesisVoice[] = [
  createMockVoice('Google US English', 'en-US', { default: true }),
  createMockVoice('Google UK English Female', 'en-GB'),
  createMockVoice('Google हिन्दी', 'hi-IN'),
  createMockVoice('Google தமிழ்', 'ta-IN'),
  createMockVoice('Google తెలుగు', 'te-IN'),
  createMockVoice('Google বাংলা', 'bn-IN'),
  createMockVoice('Google मराठी', 'mr-IN'),
  createMockVoice('Google ગુજરાતી', 'gu-IN'),
  createMockVoice('Google ಕನ್ನಡ', 'kn-IN'),
  createMockVoice('Google ਪੰਜਾਬੀ', 'pa-IN'),
];

console.log('\n======================================================');
console.log('  TEST 1: VERIFY BCP-47 LOCALE MAPPINGS');
console.log('======================================================\n');

const expectedLocales: Record<string, string> = {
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

for (const [lang, locale] of Object.entries(expectedLocales)) {
  assert(
    BCP47_LOCALE_MAP[lang] === locale,
    `BCP47_LOCALE_MAP[${lang}] is correctly ${locale}`
  );
  assert(
    normalizeLanguageCode(lang) === lang,
    `normalizeLanguageCode('${lang}') === '${lang}'`
  );
  assert(
    normalizeLanguageCode(locale) === lang,
    `normalizeLanguageCode('${locale}') === '${lang}'`
  );
}

console.log('\n======================================================');
console.log('  TEST 2: EDGE NATURAL VOICES SELECTION (ALL 9 LANGUAGES)');
console.log('======================================================\n');

const expectedEdgeVoicePrefixes: Record<string, string> = {
  hi: 'Microsoft Swara',
  en: 'Microsoft Neerja',
  ta: 'Microsoft Pallavi',
  te: 'Microsoft Mohan',
  bn: 'Microsoft Bashkar',
  mr: 'Microsoft Aarohi',
  gu: 'Microsoft Dhwani',
  kn: 'Microsoft Gagan',
  pa: 'Microsoft Raavi',
};

for (const [lang, expectedPrefix] of Object.entries(expectedEdgeVoicePrefixes)) {
  const voice = findBestVoiceForLanguage(mockEdgeVoices, lang);
  assert(voice !== null, `Voice found for language [${lang}]`);
  assert(
    voice !== null && voice.name.startsWith(expectedPrefix),
    `Language [${lang}] selects ${expectedPrefix} (Actual: "${voice?.name}")`
  );
  assert(
    voice !== null && voice.lang === expectedLocales[lang],
    `Language [${lang}] voice lang is ${expectedLocales[lang]} (Actual: "${voice?.lang}")`
  );
}

console.log('\n======================================================');
console.log('  TEST 3: CHROME GOOGLE VOICES SELECTION (ALL 9 LANGUAGES)');
console.log('======================================================\n');

for (const lang of Object.keys(expectedLocales)) {
  const voice = findBestVoiceForLanguage(mockChromeVoices, lang);
  assert(voice !== null, `Chrome voice found for language [${lang}]`);
  assert(
    voice !== null && voice.lang.startsWith(lang),
    `Chrome voice for [${lang}] matches lang prefix "${lang}" (Actual: "${voice?.name}" [${voice?.lang}])`
  );
}

console.log('\n======================================================');
console.log('  TEST 4: ABSOLUTE GUARD AGAINST WRONG-LANGUAGE FALLBACK');
console.log('======================================================\n');

// Regional languages must NEVER pick English or Hindi voice, even if only English/Hindi voices exist!
const englishOnlyVoices: SpeechSynthesisVoice[] = [
  createMockVoice('Microsoft David - English (United States)', 'en-US', { default: true }),
  createMockVoice('Microsoft Zira - English (United States)', 'en-US'),
  createMockVoice('Microsoft Swara Online (Natural) - Hindi (India)', 'hi-IN'),
];

const regionalLangs = ['ta', 'te', 'bn', 'mr', 'gu', 'kn', 'pa'];

for (const regLang of regionalLangs) {
  const result = findBestVoiceForLanguage(englishOnlyVoices, regLang);
  assert(
    result === null,
    `Language [${regLang}] returns null instead of falling back to English/Hindi voice (Got: ${result ? result.name : 'null (CORRECT)'})`
  );
}

console.log('\n======================================================');
console.log('  TEST 5: MULTIPLE VOICES QUALITY RANKING');
console.log('======================================================\n');

// Test that natural/online neural voice is preferred over standard legacy voice
const mixedTamilVoices: SpeechSynthesisVoice[] = [
  createMockVoice('Microsoft Valluvar - Tamil (India)', 'ta-IN'), // legacy
  createMockVoice('Microsoft Pallavi Online (Natural) - Tamil (India)', 'ta-IN'), // natural
];

const selectedTamil = findBestVoiceForLanguage(mixedTamilVoices, 'ta');
assert(
  selectedTamil?.name === 'Microsoft Pallavi Online (Natural) - Tamil (India)',
  `Tamil prefers Natural Online voice (Selected: "${selectedTamil?.name}")`
);

// Test that Indian English is preferred over US English when en is requested
const mixedEnglishVoices: SpeechSynthesisVoice[] = [
  createMockVoice('Microsoft David - English (United States)', 'en-US', { default: true }),
  createMockVoice('Microsoft Neerja Online (Natural) - English (India)', 'en-IN'),
];

const selectedEnglish = findBestVoiceForLanguage(mixedEnglishVoices, 'en');
assert(
  selectedEnglish?.name === 'Microsoft Neerja Online (Natural) - English (India)',
  `English prefers Indian English voice for MediKiosk (Selected: "${selectedEnglish?.name}")`
);

console.log('\n======================================================');
console.log(`  VOICE SELECTION RESULTS: ${testsPassed} PASSED, ${testsFailed} FAILED`);
console.log('======================================================\n');

if (testsFailed > 0) {
  process.exit(1);
} else {
  console.log('ALL MULTILINGUAL VOICE SELECTION TESTS PASSED!');
}
