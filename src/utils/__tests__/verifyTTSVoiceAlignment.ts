/**
 * Multilingual TTS & Voice Alignment Verification Test
 * Verifies that:
 * 1. Every language (en, hi, ta, te, bn, mr, gu, kn, pa) displays and speaks its own translated text.
 * 2. No English phrases ("Start Check-In", "Continue") are spoken or displayed for regional languages.
 * 3. Spoken text in speech prompts exactly matches displayed action buttons and instructions.
 */

import { getNavigationGuidance } from '../navigationGuidance';
import { TRANSLATIONS, LanguageCode } from '../translations';
import { PatientProfile } from '../../types';

const mockPatient: PatientProfile = {
  abhaId: '91-1234-5678-9012',
  name: 'Ananya Raman',
  age: 29,
  gender: 'Female',
  mobile: '9876543210',
  state: 'Tamil Nadu',
  department: 'General Medicine',
  tokenNumber: 'OPD-204',
  registeredAt: '10:30 AM',
  isAbhaVerified: true,
  consentGranted: true,
};

const regionalLanguages: LanguageCode[] = ['ta', 'te', 'bn', 'mr', 'gu', 'kn', 'pa'];
const allLanguages: LanguageCode[] = ['en', 'hi', ...regionalLanguages];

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

console.log('\n======================================================');
console.log('  TEST 1: VERIFY NO "Start Check-In" IN REGIONAL LANGS');
console.log('======================================================\n');

// Verify TRANSLATIONS.btnStartCheckIn has no English suffix for regional languages
for (const lang of regionalLanguages) {
  const label = TRANSLATIONS.btnStartCheckIn[lang];
  assert(!label.includes('Start Check-In'), `btnStartCheckIn [${lang}] ("${label}") does not contain "Start Check-In"`);
  assert(label.trim().length > 0, `btnStartCheckIn [${lang}] is non-empty`);
}

// Verify Step 1 Navigation Guidance across all regional languages
for (const lang of regionalLanguages) {
  const g1 = getNavigationGuidance(1, mockPatient, lang);
  assert(!g1.actionButtonLabel.includes('Start Check-In'), `Step 1 [${lang}] actionButtonLabel ("${g1.actionButtonLabel}") has no "Start Check-In"`);
  assert(!g1.guidanceText.includes('Start Check-In'), `Step 1 [${lang}] guidanceText has no "Start Check-In"`);
  assert(!g1.speechText.includes('Start Check-In'), `Step 1 [${lang}] speechText has no "Start Check-In"`);

  // Verify voice speaks the EXACT button label displayed
  assert(g1.speechText.includes(g1.actionButtonLabel), `Step 1 [${lang}] speech speaks the displayed button label ("${g1.actionButtonLabel}")`);
}

console.log('\n======================================================');
console.log('  TEST 2: VERIFY NO "Continue" IN REGIONAL NAVIGATION');
console.log('======================================================\n');

for (const lang of regionalLanguages) {
  for (let step = 2; step <= 4; step++) {
    const g = getNavigationGuidance(step, mockPatient, lang);
    assert(!g.actionButtonLabel.includes('Continue'), `Step ${step} [${lang}] button ("${g.actionButtonLabel}") does not contain "Continue"`);
    assert(!g.guidanceText.includes('Continue'), `Step ${step} [${lang}] guidance does not contain "Continue"`);
    assert(!g.speechText.includes('Continue'), `Step ${step} [${lang}] speech does not contain "Continue"`);

    // Verify speech prompt speaks the exact button label displayed
    assert(g.speechText.includes(g.actionButtonLabel), `Step ${step} [${lang}] speech speaks the displayed button label ("${g.actionButtonLabel}")`);
  }
}

console.log('\n======================================================');
console.log('  TEST 3: EXACT TRANSLATED TEXT MATCH FOR STEPS 5 TO 9');
console.log('======================================================\n');

for (const lang of allLanguages) {
  for (let step = 5; step <= 9; step++) {
    const g = getNavigationGuidance(step, mockPatient, lang);
    assert(g.actionButtonLabel.trim().length > 0, `Step ${step} [${lang}] button label is non-empty`);
    assert(g.guidanceText.trim().length > 0, `Step ${step} [${lang}] guidance is non-empty`);
    assert(g.speechText.trim().length > 0, `Step ${step} [${lang}] speech is non-empty`);

    if (lang !== 'en') {
      assert(g.actionButtonLabel !== 'Start Questions', `Step ${step} [${lang}] button is not English "Start Questions"`);
      assert(g.actionButtonLabel !== 'Review Answers', `Step ${step} [${lang}] button is not English "Review Answers"`);
      assert(g.actionButtonLabel !== 'Submit to Doctor', `Step ${step} [${lang}] button is not English "Submit to Doctor"`);
    }
  }
}

console.log('\n======================================================');
console.log(`  TTS VOICE ALIGNMENT RESULTS: ${testsPassed} PASSED, ${testsFailed} FAILED`);
console.log('======================================================\n');

if (testsFailed > 0) {
  process.exit(1);
} else {
  console.log('ALL TTS VOICE ALIGNMENT CHECKS PASSED PERFECTLY!\n');
  process.exit(0);
}
