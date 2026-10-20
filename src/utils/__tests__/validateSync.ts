import { getNavigationGuidance } from '../navigationGuidance';
import { TRANSLATIONS } from '../translations';
import { PatientProfile, LanguageCode } from '../../types';

const mockPatient: PatientProfile = {
  abhaId: '91-1234-5678-9012',
  name: 'Rahul Sharma',
  age: 32,
  gender: 'Male',
  mobile: '9876543210',
  state: 'Delhi NCR',
  department: 'General Medicine',
  tokenNumber: 'OPD-204',
  registeredAt: '10:30 AM',
  isAbhaVerified: true,
  consentGranted: true,
};

const languages: LanguageCode[] = ['en', 'hi', 'ta', 'te', 'bn', 'mr', 'gu', 'kn', 'pa'];

function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(`FAIL: ${message}`);
  }
  console.log(`  ✓ PASS: ${message}`);
}

console.log('\n=== VERIFYING STEP 1 (WELCOME SCREEN) ===');
const s1En = getNavigationGuidance(1, mockPatient, 'en');
assert(s1En.actionButtonLabel === 'Start Check-In', 'Step 1 EN button is "Start Check-In"');
assert(s1En.guidanceText.includes('Start Check-In'), 'Step 1 EN guidance mentions "Start Check-In"');
assert(s1En.speechText.includes('Start Check-In'), 'Step 1 EN speech mentions "Start Check-In"');

const s1Hi = getNavigationGuidance(1, mockPatient, 'hi');
assert(s1Hi.actionButtonLabel === 'Start Check-In', 'Step 1 HI button is "Start Check-In"');
assert(s1Hi.guidanceText.includes('Start Check-In'), 'Step 1 HI guidance mentions "Start Check-In"');
assert(s1Hi.speechText.includes('मेडिकियोस्क में आपका स्वागत है'), 'Step 1 HI speech includes Welcome message');
assert(s1Hi.speechText.includes('Start Check-In'), 'Step 1 HI speech mentions "Start Check-In"');

console.log('\n=== VERIFYING STEP 3 (LANGUAGE SELECTION FULL GUIDANCE) ===');
const s3Hi = getNavigationGuidance(3, mockPatient, 'hi');
assert(s3Hi.actionButtonLabel === 'आगे बढ़ें', 'Step 3 Hindi button is "आगे बढ़ें"');
assert(s3Hi.guidanceText.includes('ऊपर अपनी पसंदीदा भाषा कार्ड चुनें'), 'Step 3 Hindi guidance retains full original instructions');
assert(s3Hi.guidanceText.includes('आगे बढ़ें'), 'Step 3 Hindi guidance includes "आगे बढ़ें"');
assert(!s3Hi.guidanceText.includes('Continue'), 'Step 3 Hindi guidance does not hardcode "Continue"');
assert(s3Hi.speechText.includes('अपनी पसंदीदा भाषा चुनें'), 'Step 3 Hindi speech retains full prompt');
assert(s3Hi.speechText.includes('आगे बढ़ें'), 'Step 3 Hindi speech includes "आगे बढ़ें"');
assert(!s3Hi.speechText.includes('Continue'), 'Step 3 Hindi speech does not hardcode "Continue"');

const s3En = getNavigationGuidance(3, mockPatient, 'en');
assert(s3En.actionButtonLabel === 'Continue', 'Step 3 English button is "Continue"');
assert(s3En.guidanceText.includes('Select your preferred language card above'), 'Step 3 English guidance retains full original instructions');
assert(s3En.speechText.includes('Please select your language and tap Continue'), 'Step 3 English speech retains full prompt');

console.log('\n=== VERIFYING ALL 9 LANGUAGES FOR STEPS 2, 3, 4 (READY & UNREADY) ===');
for (const lang of languages) {
  const expectedNav = TRANSLATIONS.btnContinue[lang];

  // Step 2 Ready
  const s2Ready = getNavigationGuidance(2, mockPatient, lang);
  assert(s2Ready.actionButtonLabel === expectedNav, `Step 2 [${lang}] button is "${expectedNav}"`);
  assert(s2Ready.guidanceText.includes(expectedNav), `Step 2 [${lang}] guidance text includes "${expectedNav}"`);
  assert(s2Ready.speechText.includes(expectedNav), `Step 2 [${lang}] speech text includes "${expectedNav}"`);
  if (lang !== 'en') {
    assert(!s2Ready.guidanceText.includes('Continue'), `Step 2 [${lang}] guidance does not hardcode "Continue"`);
    assert(!s2Ready.speechText.includes('Continue'), `Step 2 [${lang}] speech does not hardcode "Continue"`);
  }

  // Step 2 Unready
  const s2Unready = getNavigationGuidance(2, { ...mockPatient, name: '' }, lang);
  assert(s2Unready.actionButtonLabel === expectedNav, `Step 2 unready [${lang}] button is "${expectedNav}"`);
  assert(s2Unready.guidanceText.includes(expectedNav), `Step 2 unready [${lang}] guidance text includes "${expectedNav}"`);
  assert(s2Unready.speechText.includes(expectedNav), `Step 2 unready [${lang}] speech text includes "${expectedNav}"`);
  if (lang !== 'en') {
    assert(!s2Unready.guidanceText.includes('Continue'), `Step 2 unready [${lang}] guidance does not hardcode "Continue"`);
    assert(!s2Unready.speechText.includes('Continue'), `Step 2 unready [${lang}] speech does not hardcode "Continue"`);
  }

  // Step 3
  const s3 = getNavigationGuidance(3, mockPatient, lang);
  assert(s3.actionButtonLabel === expectedNav, `Step 3 [${lang}] button is "${expectedNav}"`);
  assert(s3.guidanceText.includes(expectedNav), `Step 3 [${lang}] guidance text includes "${expectedNav}"`);
  assert(s3.speechText.includes(expectedNav), `Step 3 [${lang}] speech text includes "${expectedNav}"`);
  if (lang !== 'en') {
    assert(!s3.guidanceText.includes('Continue'), `Step 3 [${lang}] guidance does not hardcode "Continue"`);
    assert(!s3.speechText.includes('Continue'), `Step 3 [${lang}] speech does not hardcode "Continue"`);
  }

  // Step 4 Ready
  const s4Ready = getNavigationGuidance(4, mockPatient, lang);
  assert(s4Ready.actionButtonLabel === expectedNav, `Step 4 ready [${lang}] button is "${expectedNav}"`);
  assert(s4Ready.guidanceText.includes(expectedNav), `Step 4 ready [${lang}] guidance text includes "${expectedNav}"`);
  assert(s4Ready.speechText.includes(expectedNav), `Step 4 ready [${lang}] speech text includes "${expectedNav}"`);
  if (lang !== 'en') {
    assert(!s4Ready.guidanceText.includes('Continue'), `Step 4 ready [${lang}] guidance does not hardcode "Continue"`);
    assert(!s4Ready.speechText.includes('Continue'), `Step 4 ready [${lang}] speech does not hardcode "Continue"`);
  }

  // Step 4 Unready (consent false)
  const s4Unready = getNavigationGuidance(4, { ...mockPatient, consentGranted: false }, lang);
  assert(s4Unready.actionButtonLabel === expectedNav, `Step 4 unready [${lang}] button is "${expectedNav}"`);
  assert(s4Unready.guidanceText.includes(expectedNav), `Step 4 unready [${lang}] guidance text includes "${expectedNav}"`);
  assert(s4Unready.speechText.includes(expectedNav), `Step 4 unready [${lang}] speech text includes "${expectedNav}"`);
  if (lang !== 'en') {
    assert(!s4Unready.guidanceText.includes('Continue'), `Step 4 unready [${lang}] guidance does not hardcode "Continue"`);
    assert(!s4Unready.speechText.includes('Continue'), `Step 4 unready [${lang}] speech does not hardcode "Continue"`);
  }

  // Step 5 (Document OCR / Start Questions / Skip Report)
  const expectedStartQuestions = TRANSLATIONS.btnStartQuestions[lang];
  const expectedSkipReport = TRANSLATIONS.btnSkipReport[lang];

  const s5 = getNavigationGuidance(5, mockPatient, lang);
  assert(s5.actionButtonLabel === expectedStartQuestions, `Step 5 [${lang}] button is "${expectedStartQuestions}"`);
  assert(s5.guidanceText.includes(expectedStartQuestions), `Step 5 [${lang}] guidance includes "${expectedStartQuestions}"`);
  assert(s5.guidanceText.includes(expectedSkipReport), `Step 5 [${lang}] guidance includes "${expectedSkipReport}"`);
  assert(s5.speechText.includes(expectedStartQuestions), `Step 5 [${lang}] speech includes "${expectedStartQuestions}"`);
  if (lang !== 'en') {
    assert(!s5.guidanceText.includes('Start Questions'), `Step 5 [${lang}] guidance does not hardcode "Start Questions"`);
    assert(!s5.guidanceText.includes('Skip'), `Step 5 [${lang}] guidance does not hardcode "Skip"`);
    assert(!s5.speechText.includes('Start Questions'), `Step 5 [${lang}] speech does not hardcode "Start Questions"`);
  }

  // Step 5 when document is uploaded
  const s5Doc = getNavigationGuidance(5, mockPatient, lang, { isDocUploaded: true });
  assert(s5Doc.actionButtonLabel === expectedStartQuestions, `Step 5 doc uploaded [${lang}] button is "${expectedStartQuestions}"`);
  assert(s5Doc.guidanceText.includes(expectedStartQuestions), `Step 5 doc uploaded [${lang}] guidance includes "${expectedStartQuestions}"`);
  assert(s5Doc.speechText.includes(expectedStartQuestions), `Step 5 doc uploaded [${lang}] speech includes "${expectedStartQuestions}"`);
  if (lang !== 'en') {
    assert(!s5Doc.guidanceText.includes('Start Questions'), `Step 5 doc uploaded [${lang}] guidance does not hardcode "Start Questions"`);
    assert(!s5Doc.speechText.includes('Start Questions'), `Step 5 doc uploaded [${lang}] speech does not hardcode "Start Questions"`);
  }

  // Step 6 (AI Intake / Review Answers)
  const expectedReviewAnswers = TRANSLATIONS.btnReviewAnswers[lang];
  const s6 = getNavigationGuidance(6, mockPatient, lang);
  assert(s6.actionButtonLabel === expectedReviewAnswers, `Step 6 [${lang}] button is "${expectedReviewAnswers}"`);
  assert(s6.guidanceText.includes(expectedReviewAnswers), `Step 6 [${lang}] guidance includes "${expectedReviewAnswers}"`);
  assert(s6.speechText.includes(expectedReviewAnswers), `Step 6 [${lang}] speech includes "${expectedReviewAnswers}"`);
  if (lang !== 'en') {
    assert(!s6.guidanceText.includes('Review Answers'), `Step 6 [${lang}] guidance does not hardcode "Review Answers"`);
    assert(!s6.speechText.includes('Review Answers'), `Step 6 [${lang}] speech does not hardcode "Review Answers"`);
  }

  // Step 7 (Review & Confirm / Submit to Doctor)
  const expectedSubmitDoctor = TRANSLATIONS.btnSubmitDoctor[lang];
  const s7 = getNavigationGuidance(7, mockPatient, lang);
  assert(s7.actionButtonLabel === expectedSubmitDoctor, `Step 7 [${lang}] button is "${expectedSubmitDoctor}"`);
  assert(s7.guidanceText.includes(expectedSubmitDoctor), `Step 7 [${lang}] guidance includes "${expectedSubmitDoctor}"`);
  assert(s7.speechText.includes(expectedSubmitDoctor), `Step 7 [${lang}] speech includes "${expectedSubmitDoctor}"`);
  if (lang !== 'en') {
    assert(!s7.guidanceText.includes('Submit to Doctor'), `Step 7 [${lang}] guidance does not hardcode "Submit to Doctor"`);
    assert(!s7.speechText.includes('Submit to Doctor'), `Step 7 [${lang}] speech does not hardcode "Submit to Doctor"`);
  }
}

console.log('\n======================================================');
console.log('  ALL NAVIGATION SYNCHRONIZATION TESTS PASSED 100%!  ');
console.log('======================================================\n');
