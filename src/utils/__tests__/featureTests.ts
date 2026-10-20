import { getMedicineUse, normalizeMedicineQuery, USES_LABELS } from '../medicineKnowledge';
import { getNavigationGuidance, STEP_GUIDANCE_CONFIGS } from '../navigationGuidance';
import { LanguageCode, PatientProfile, ExtractedMedication } from '../../types';
import { TRANSLATIONS, t } from '../translations';
import {
  BCP47_LOCALE_MAP,
  CANDIDATE_LOCALES,
  LANG_VOICE_KEYWORDS,
  normalizeLanguageCode,
  findBestVoiceForLanguage,
  speakViaCloudTTS,
  stopSpeaking,
} from '../speech';

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition: boolean, testName: string, details?: any) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✓ PASS: ${testName}`);
  } else {
    failedTests++;
    console.error(`  ✗ FAIL: ${testName}`);
    if (details) {
      console.error(`    Details:`, details);
    }
  }
}

console.log('\n======================================================');
console.log('  MEDIKIOSK FEATURE 1 & FEATURE 2 VERIFICATION SUITE  ');
console.log('======================================================\n');

// ----------------------------------------------------
// FEATURE 1: MEDICINE USES TESTS
// ----------------------------------------------------
console.log('--- [FEATURE 1: MEDICINE USES] ---');

// 1. English -> English use
const pcmEn = getMedicineUse('Paracetamol 650 mg', 'en');
assert(pcmEn.isConfirmed === true, 'Paracetamol recognized in English');
assert(pcmEn.uses !== null && pcmEn.uses.toLowerCase().includes('fever'), 'English use explains fever/pain reduction', pcmEn);
assert(pcmEn.verificationRequired === false, 'No verification required for recognized Paracetamol');

// 2. Hindi -> Hindi use
const pcmHi = getMedicineUse('Paracetamol 650 mg', 'hi');
assert(pcmHi.isConfirmed === true, 'Paracetamol recognized in Hindi');
assert(pcmHi.uses !== null && pcmHi.uses.includes('बुखार'), 'Hindi use contains fever reduction in Hindi', pcmHi);

// 3. Supported regional languages
const languages: LanguageCode[] = ['en', 'hi', 'ta', 'te', 'bn', 'mr', 'gu', 'kn', 'pa'];
for (const lang of languages) {
  const telma = getMedicineUse('Tab. Telma 40 (Telmisartan)', lang);
  assert(telma.isConfirmed === true && telma.uses !== null, `Telmisartan recognized in language '${lang}'`);
  assert(telma.verificationRequired === false, `Telmisartan verification not required in '${lang}'`);
}

// 4. Brand synonyms & AYUSH formulations
const dolo = getMedicineUse('Dolo 650', 'hi');
assert(dolo.isConfirmed === true && dolo.normalizedName === 'Paracetamol', 'Dolo 650 maps to Paracetamol');

const panD = getMedicineUse('Tab. Pan-D (Pantoprazole + Domperidone)', 'en');
assert(panD.isConfirmed === true && panD.uses !== null, 'Pan-D maps to Pantoprazole acid reducer', panD);

const triphala = getMedicineUse('Triphala Churna 3g', 'hi');
assert(triphala.isConfirmed === true && triphala.uses !== null && triphala.uses.includes('पाचन'), 'Triphala Churna maps to Ayurvedic digestive formulation in Hindi', triphala);

const arjuna = getMedicineUse('Arjunarishta 20ml', 'ta');
assert(arjuna.isConfirmed === true && arjuna.uses !== null, 'Arjunarishta maps to cardiac tonic in Tamil', arjuna);

// 5. Unknown medicine -> No hallucination rule
const unknownMed = getMedicineUse('XyzRandomCompound 999mg', 'en');
assert(unknownMed.uses === null, 'Unknown medicine returns uses = null');
assert(unknownMed.isConfirmed === false, 'Unknown medicine is not confirmed');
assert(unknownMed.verificationRequired === true, 'Unknown medicine requires verification');
assert(unknownMed.unconfirmedMessage?.includes('could not be confirmed') === true, 'Unconfirmed English advisory message generated', unknownMed);

const unknownMedHi = getMedicineUse('अज्ञात_दवा_123', 'hi');
assert(unknownMedHi.uses === null, 'Unknown medicine in Hindi returns uses = null');
assert(unknownMedHi.unconfirmedMessage?.includes('पुष्टि') === true, 'Unconfirmed Hindi advisory message generated', unknownMedHi);

// 6. Unclear / low-confidence OCR text
const unclearMed = getMedicineUse('Unclear', 'hi');
assert(unclearMed.uses === null && unclearMed.verificationRequired === true, 'Unclear OCR medicine requires verification without hallucination');

const emptyMed = getMedicineUse('', 'en');
assert(emptyMed.uses === null && emptyMed.verificationRequired === true, 'Empty medicine string requires verification without hallucination');

// 7. Prescription integrity: dosage/frequency/duration remains separate and intact
const mockPrescription: ExtractedMedication = {
  name: 'Paracetamol 650 mg',
  dosage: '650 mg',
  frequency: '1-0-1',
  duration: '5 days',
  instructions: 'After meals',
};
const medUse = getMedicineUse(mockPrescription.name, 'hi');
const enrichedPrescription: ExtractedMedication = {
  ...mockPrescription,
  uses: medUse.uses || undefined,
  usesLanguage: 'hi',
  verificationRequired: medUse.verificationRequired,
};

assert(enrichedPrescription.name === 'Paracetamol 650 mg', 'Prescription name remains intact');
assert(enrichedPrescription.dosage === '650 mg', 'Prescription dosage remains 650 mg');
assert(enrichedPrescription.frequency === '1-0-1', 'Prescription frequency remains 1-0-1');
assert(enrichedPrescription.duration === '5 days', 'Prescription duration remains 5 days');
assert(enrichedPrescription.instructions === 'After meals', 'Prescription instructions remain intact');
assert(typeof enrichedPrescription.uses === 'string', 'Medicine use is attached as separate metadata');


// ----------------------------------------------------
// FEATURE 2: NAVIGATION GUIDANCE TESTS
// ----------------------------------------------------
console.log('\n--- [FEATURE 2: SMART NAVIGATION GUIDANCE] ---');

const mockPatient: PatientProfile = {
  abhaId: '91-1234-5678-9012',
  name: 'Rameshwar Sharma',
  age: 58,
  gender: 'Male',
  mobile: '+91 9876543210',
  state: 'Delhi NCR',
  department: 'General Medicine',
  tokenNumber: 'OPD-204',
  registeredAt: '10:30 AM',
  isAbhaVerified: true,
  consentGranted: true,
};

// 1. Step 1 (Welcome Screen) -> Start Check-In
const gStep1En = getNavigationGuidance(1, mockPatient, 'en');
assert(gStep1En.actionButtonLabel === 'Start Check-In', 'Step 1 identifies button Start Check-In');
assert(gStep1En.guidanceText.includes('Start Check-In'), 'Step 1 guidance refers to Start Check-In', gStep1En);

const gStep1Hi = getNavigationGuidance(1, mockPatient, 'hi');
assert(gStep1Hi.guidanceText.includes('Start Check-In'), 'Step 1 Hindi guidance contains Start Check-In');

// 2. Step 2 (Demographics) -> Continue + Name validation awareness
const gStep2Ready = getNavigationGuidance(2, mockPatient, 'en');
assert(gStep2Ready.actionButtonLabel === 'Continue', 'Step 2 identifies button Continue');
assert(gStep2Ready.isActionReady === true, 'Step 2 is ready when name is present');

const patientWithoutName: PatientProfile = { ...mockPatient, name: '' };
const gStep2NeedsName = getNavigationGuidance(2, patientWithoutName, 'en');
assert(gStep2NeedsName.isActionReady === false, 'Step 2 is not ready when name is missing');
assert(gStep2NeedsName.guidanceText.toLowerCase().includes('name'), 'Step 2 guidance prompts to enter name');

// 3. Step 3 (Language selection) -> Continue / आगे बढ़ें translated guidance & speech
const gStep3Hi = getNavigationGuidance(3, mockPatient, 'hi');
assert(gStep3Hi.actionButtonLabel === 'आगे बढ़ें', 'Step 3 identifies button आगे बढ़ें in Hindi');
assert(gStep3Hi.guidanceText.includes('आगे बढ़ें'), 'Step 3 guidance displays आगे बढ़ें in Hindi');
assert(!gStep3Hi.guidanceText.includes('Continue'), 'Step 3 Hindi guidance does not hardcode Continue');
assert(gStep3Hi.speechText.includes('आगे बढ़ें'), 'Step 3 speech speaks आगे बढ़ें in Hindi');
assert(!gStep3Hi.speechText.includes('Continue'), 'Step 3 Hindi speech does not hardcode Continue');

const gStep3En = getNavigationGuidance(3, mockPatient, 'en');
assert(gStep3En.actionButtonLabel === 'Continue', 'Step 3 identifies button Continue in English');
assert(gStep3En.guidanceText.includes('Continue'), 'Step 3 guidance displays Continue in English');
assert(gStep3En.speechText.includes('Continue'), 'Step 3 speech speaks Continue in English');

const gStep3Ta = getNavigationGuidance(3, mockPatient, 'ta');
assert(gStep3Ta.actionButtonLabel === 'தொடரவும்', 'Step 3 identifies button தொடரவும் in Tamil');
assert(gStep3Ta.guidanceText.includes('தொடரவும்'), 'Step 3 Tamil guidance contains தொடரவும்');
assert(!gStep3Ta.guidanceText.includes('Continue'), 'Step 3 Tamil guidance does not hardcode Continue');
assert(gStep3Ta.speechText.includes('தொடரவும்'), 'Step 3 Tamil speech contains தொடரவும்');
assert(!gStep3Ta.speechText.includes('Continue'), 'Step 3 Tamil speech does not hardcode Continue');

const gStep3Te = getNavigationGuidance(3, mockPatient, 'te');
assert(gStep3Te.actionButtonLabel === 'కొనసాగించు', 'Step 3 identifies button కొనసాగించు in Telugu');
assert(gStep3Te.guidanceText.includes('కొనసాగించు'), 'Step 3 Telugu guidance contains కొనసాగించు');
assert(!gStep3Te.guidanceText.includes('Continue'), 'Step 3 Telugu guidance does not hardcode Continue');

// 4. Step 4 (Consent & Dept) -> Continue + Consent validation awareness across languages
const gStep4ReadyEn = getNavigationGuidance(4, mockPatient, 'en');
assert(gStep4ReadyEn.isActionReady === true, 'Step 4 is ready when consent is granted');
assert(gStep4ReadyEn.actionButtonLabel === 'Continue', 'Step 4 identifies button Continue in English');
assert(gStep4ReadyEn.guidanceText.includes('Continue'), 'Step 4 English guidance contains Continue');

const gStep4ReadyHi = getNavigationGuidance(4, mockPatient, 'hi');
assert(gStep4ReadyHi.actionButtonLabel === 'आगे बढ़ें', 'Step 4 identifies button आगे बढ़ें in Hindi');
assert(gStep4ReadyHi.guidanceText.includes('आगे बढ़ें'), 'Step 4 Hindi guidance contains आगे बढ़ें');
assert(!gStep4ReadyHi.guidanceText.includes('Continue'), 'Step 4 Hindi guidance does not hardcode Continue');
assert(gStep4ReadyHi.speechText.includes('आगे बढ़ें'), 'Step 4 Hindi speech contains आगे बढ़ें');
assert(!gStep4ReadyHi.speechText.includes('Continue'), 'Step 4 Hindi speech does not hardcode Continue');

const gStep4ReadyTa = getNavigationGuidance(4, mockPatient, 'ta');
assert(gStep4ReadyTa.actionButtonLabel === 'தொடரவும்', 'Step 4 identifies button தொடரவும் in Tamil');
assert(gStep4ReadyTa.guidanceText.includes('தொடரவும்'), 'Step 4 Tamil guidance contains தொடரவும்');
assert(!gStep4ReadyTa.guidanceText.includes('Continue'), 'Step 4 Tamil guidance does not hardcode Continue');
assert(gStep4ReadyTa.speechText.includes('தொடரவும்'), 'Step 4 Tamil speech contains தொடரவும்');
assert(!gStep4ReadyTa.speechText.includes('Continue'), 'Step 4 Tamil speech does not hardcode Continue');

const patientWithoutConsent: PatientProfile = { ...mockPatient, consentGranted: false };
const gStep4NeedsConsentHi = getNavigationGuidance(4, patientWithoutConsent, 'hi');
assert(gStep4NeedsConsentHi.isActionReady === false, 'Step 4 is not ready when consent is missing');
assert(gStep4NeedsConsentHi.guidanceText.includes('सहमति'), 'Step 4 Hindi guidance prompts for consent');
assert(gStep4NeedsConsentHi.guidanceText.includes('आगे बढ़ें'), 'Step 4 unready Hindi guidance contains आगे बढ़ें');
assert(!gStep4NeedsConsentHi.guidanceText.includes('Continue'), 'Step 4 unready Hindi guidance does not hardcode Continue');
assert(gStep4NeedsConsentHi.speechText.includes('आगे बढ़ें'), 'Step 4 unready Hindi speech contains आगे बढ़ें');
assert(!gStep4NeedsConsentHi.speechText.includes('Continue'), 'Step 4 unready Hindi speech does not hardcode Continue');

// 5. Step 5 (Document OCR) -> Start Questions / Skip (both English and Hindi multilingual sync)
const gStep5En = getNavigationGuidance(5, mockPatient, 'en');
assert(gStep5En.actionButtonLabel === 'Start Questions', 'Step 5 identifies button Start Questions');
assert(gStep5En.guidanceText.includes('Start Questions'), 'Step 5 guidance contains Start Questions');
assert(gStep5En.guidanceText.includes('Skip'), 'Step 5 guidance also mentions Skip option');

const gStep5Hi = getNavigationGuidance(5, mockPatient, 'hi');
assert(gStep5Hi.actionButtonLabel === 'सवाल-जवाब शुरू करें', 'Step 5 identifies button सवाल-जवाब शुरू करें in Hindi');
assert(gStep5Hi.guidanceText.includes('सवाल-जवाब शुरू करें'), 'Step 5 Hindi guidance contains सवाल-जवाब शुरू करें');
assert(gStep5Hi.guidanceText.includes('बिना रिपोर्ट के बढ़ें'), 'Step 5 Hindi guidance mentions बिना रिपोर्ट के बढ़ें');
assert(!gStep5Hi.guidanceText.includes('Start Questions'), 'Step 5 Hindi guidance does not hardcode Start Questions');
assert(!gStep5Hi.guidanceText.includes('Skip'), 'Step 5 Hindi guidance does not hardcode Skip');
assert(gStep5Hi.speechText.includes('सवाल-जवाब शुरू करें'), 'Step 5 Hindi speech contains सवाल-जवाब शुरू करें');
assert(!gStep5Hi.speechText.includes('Start Questions'), 'Step 5 Hindi speech does not hardcode Start Questions');

// 6. Step 6 (AI Intake) -> Review Answers / उत्तरों की जांच करें
const gStep6En = getNavigationGuidance(6, mockPatient, 'en');
assert(gStep6En.actionButtonLabel === 'Review Answers', 'Step 6 identifies button Review Answers in English');
assert(gStep6En.guidanceText.includes('Review Answers'), 'Step 6 English guidance contains Review Answers');

const gStep6Hi = getNavigationGuidance(6, mockPatient, 'hi');
assert(gStep6Hi.actionButtonLabel === 'उत्तरों की जांच करें', 'Step 6 identifies button उत्तरों की जांच करें in Hindi');
assert(gStep6Hi.guidanceText.includes('उत्तरों की जांच करें'), 'Step 6 Hindi guidance contains उत्तरों की जांच करें');
assert(!gStep6Hi.guidanceText.includes('Review Answers'), 'Step 6 Hindi guidance does not hardcode Review Answers');
assert(gStep6Hi.speechText.includes('उत्तरों की जांच करें'), 'Step 6 Hindi speech contains उत्तरों की जांच करें');
assert(!gStep6Hi.speechText.includes('Review Answers'), 'Step 6 Hindi speech does not hardcode Review Answers');

// 7. Step 7 (Review & Confirm) -> Submit to Doctor / डॉक्टर को भेजें
const gStep7En = getNavigationGuidance(7, mockPatient, 'en');
assert(gStep7En.actionButtonLabel === 'Submit to Doctor', 'Step 7 identifies button Submit to Doctor in English');
assert(gStep7En.guidanceText.includes('Submit to Doctor'), 'Step 7 English guidance contains Submit to Doctor');

const gStep7Hi = getNavigationGuidance(7, mockPatient, 'hi');
assert(gStep7Hi.actionButtonLabel === 'डॉक्टर को भेजें', 'Step 7 identifies button डॉक्टर को भेजें in Hindi');
assert(gStep7Hi.guidanceText.includes('डॉक्टर को भेजें'), 'Step 7 Hindi guidance contains डॉक्टर को भेजें');
assert(!gStep7Hi.guidanceText.includes('Submit to Doctor'), 'Step 7 Hindi guidance does not hardcode Submit to Doctor');
assert(gStep7Hi.speechText.includes('डॉक्टर को भेजें'), 'Step 7 Hindi speech contains डॉक्टर को भेजें');
assert(!gStep7Hi.speechText.includes('Submit to Doctor'), 'Step 7 Hindi speech does not hardcode Submit to Doctor');

// 8. Step 9 (Token Slip / Success) -> Open Doctor Station
const gStep9 = getNavigationGuidance(9, mockPatient, 'en');
assert(gStep9.actionButtonLabel === 'Open Doctor Station', 'Step 9 identifies button Open Doctor Station');
assert(gStep9.guidanceText.includes('Open Doctor Station'), 'Step 9 guidance contains Open Doctor Station');

// 9. All 9 languages guidance verification across steps
console.log('\n--- [MULTI-LANGUAGE GUIDANCE CONSISTENCY] ---');
for (const lang of languages) {
  for (let step = 1; step <= 9; step++) {
    const g = getNavigationGuidance(step, mockPatient, lang);
    assert(
      typeof g.guidanceText === 'string' && g.guidanceText.length > 5,
      `Step ${step} has valid guidance text in '${lang}'`
    );
    assert(
      typeof g.speechText === 'string' && g.speechText.length > 5,
      `Step ${step} has valid speech text in '${lang}'`
    );
  }
}

// 10. Multi-language UI translation coverage: ensures no fallback to English for regional languages
console.log('\n--- [MULTI-LANGUAGE UI TRANSLATION COVERAGE] ---');
const testKeys = [
  'btnStartCheckIn',
  'welcomeTitle',
  'welcomeSubtitle',
  'howItWorks',
  'voiceOn',
  'voiceOff',
  'patientNameAndId',
  'selectCheckInMethod',
  'basicPatientDetails',
  'opdClinicalDepartment',
  'consentNoticeLabel',
  'questionOnlyBtn',
  'ocrAnalyzingStatus',
  'reviewConfirmTitle',
  'reviewConfirmSubtitle',
  'patientInfoCardTitle',
  'medicalDocsCardTitle',
  'noDocsUploaded',
  'abdmPrivacyNotice',
  'intakeSynopsisTitle',
  'submitToDoctorNotice',
  'submittingTitle',
  'submittingSubtitle',
  'prescribedMedsSubtitle',
  'medicinesUnitLabel',
];

for (const key of testKeys) {
  for (const lang of languages) {
    const val = t(key, lang);
    assert(
      typeof val === 'string' && val.trim().length > 0,
      `Key "${key}" is defined in language '${lang}'`
    );
    if (lang !== 'en') {
      const enVal = TRANSLATIONS[key]?.en;
      assert(
        val !== enVal,
        `Key "${key}" in '${lang}' is localized (not English fallback)`
      );
    }
  }
}

// ----------------------------------------------------
// FEATURE 3: MULTILINGUAL VOICE & SPEECH SYNTHESIS TESTS
// ----------------------------------------------------
console.log('\n--- [FEATURE 3: MULTILINGUAL VOICE & SPEECH SYNTHESIS] ---');

// 1. All 9 Indian languages mapped to standard BCP-47 locales
const allSupportedLanguages: LanguageCode[] = ['hi', 'en', 'ta', 'te', 'bn', 'mr', 'gu', 'kn', 'pa'];
for (const lang of allSupportedLanguages) {
  const locale = BCP47_LOCALE_MAP[lang];
  assert(
    typeof locale === 'string' && locale.endsWith('-IN'),
    `Language '${lang}' maps to standard BCP-47 locale '${locale}'`
  );
  assert(
    Array.isArray(CANDIDATE_LOCALES[lang]) && CANDIDATE_LOCALES[lang].length > 0,
    `Candidate locales defined for language '${lang}'`
  );
  assert(
    Array.isArray(LANG_VOICE_KEYWORDS[lang]) && LANG_VOICE_KEYWORDS[lang].length > 0,
    `Voice detection keywords defined for language '${lang}'`
  );
}

// 2. Language code normalization
assert(normalizeLanguageCode('ta') === 'ta', 'Normalize "ta" returns "ta"');
assert(normalizeLanguageCode('ta-IN') === 'ta', 'Normalize "ta-IN" returns "ta"');
assert(normalizeLanguageCode('tamil') === 'ta', 'Normalize "tamil" returns "ta"');
assert(normalizeLanguageCode('te') === 'te', 'Normalize "te" returns "te"');
assert(normalizeLanguageCode('telugu') === 'te', 'Normalize "telugu" returns "te"');
assert(normalizeLanguageCode('bn') === 'bn', 'Normalize "bn" returns "bn"');
assert(normalizeLanguageCode('bengali') === 'bn', 'Normalize "bengali" returns "bn"');
assert(normalizeLanguageCode('mr') === 'mr', 'Normalize "mr" returns "mr"');
assert(normalizeLanguageCode('marathi') === 'mr', 'Normalize "marathi" returns "mr"');
assert(normalizeLanguageCode('gu') === 'gu', 'Normalize "gu" returns "gu"');
assert(normalizeLanguageCode('gujarati') === 'gu', 'Normalize "gujarati" returns "gu"');
assert(normalizeLanguageCode('kn') === 'kn', 'Normalize "kn" returns "kn"');
assert(normalizeLanguageCode('kannada') === 'kn', 'Normalize "kannada" returns "kn"');
assert(normalizeLanguageCode('pa') === 'pa', 'Normalize "pa" returns "pa"');
assert(normalizeLanguageCode('punjabi') === 'pa', 'Normalize "punjabi" returns "pa"');
assert(normalizeLanguageCode('hi') === 'hi', 'Normalize "hi" returns "hi"');
assert(normalizeLanguageCode('en') === 'en', 'Normalize "en" returns "en"');

// 3. Strict non-fallback: Regional languages must NEVER match Hindi or English voices
const mockEnglishVoice = {
  name: 'Microsoft David Desktop - English (United States)',
  lang: 'en-US',
  default: true,
  localService: true,
  voiceURI: 'David',
} as SpeechSynthesisVoice;

const mockHindiVoice = {
  name: 'Google हिन्दी',
  lang: 'hi-IN',
  default: false,
  localService: false,
  voiceURI: 'hi-IN-Google',
} as SpeechSynthesisVoice;

const testVoices = [mockEnglishVoice, mockHindiVoice];

const regionalKeys = ['ta', 'te', 'bn', 'mr', 'gu', 'kn', 'pa'];
for (const regLang of regionalKeys) {
  const matchedVoice = findBestVoiceForLanguage(testVoices, regLang);
  assert(
    matchedVoice === null,
    `Language '${regLang}' does NOT fall back to English or Hindi voices (returns null for cloud fallback trigger)`
  );
}

// 4. Cloud TTS fallback function exports
assert(typeof speakViaCloudTTS === 'function', 'speakViaCloudTTS is exported as a function');
assert(typeof stopSpeaking === 'function', 'stopSpeaking is exported as a function');

console.log('\n======================================================');
console.log(`  TEST RESULTS: ${passedTests}/${totalTests} PASSED (${failedTests} FAILED)  `);
console.log('======================================================\n');

if (failedTests > 0) {
  process.exit(1);
} else {
  console.log('ALL TESTS PASSED PERFECTLY!\n');
}
