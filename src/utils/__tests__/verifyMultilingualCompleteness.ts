/**
 * Dedicated Multilingual Verification Suite
 * Verifies all 9 Indian languages for translations, guidance, speech, and absence of English fallback.
 */
import { TRANSLATIONS, t, LanguageCode } from '../translations';
import { getNavigationGuidance } from '../navigationGuidance';
import { PatientProfile } from '../../types';

const languages: LanguageCode[] = ['en', 'hi', 'ta', 'te', 'bn', 'mr', 'gu', 'kn', 'pa'];

const mockPatient: PatientProfile = {
  abhaId: '91-1234-5678-9012',
  patient_id: 'P-TEST',
  session_id: 'S-TEST',
  name: 'Rameshwar Sharma',
  age: 54,
  gender: 'Male',
  mobile: '9876543210',
  state: 'Delhi NCR',
  department: 'Cardiology & General Medicine',
  tokenNumber: 'OPD-101',
  registeredAt: '10:30 AM',
  isAbhaVerified: true,
  consentGranted: true,
};

let totalChecks = 0;
let passedChecks = 0;
let failedChecks = 0;

function assert(condition: boolean, msg: string) {
  totalChecks++;
  if (condition) {
    passedChecks++;
    console.log(`  ✓ PASS: ${msg}`);
  } else {
    failedChecks++;
    console.error(`  ✗ FAIL: ${msg}`);
  }
}

console.log('\n======================================================');
console.log('  VERIFYING MULTILINGUAL TRANSLATION COMPLETENESS    ');
console.log('======================================================\n');

const requiredKeys = [
  'btnStartCheckIn',
  'welcomeTitle',
  'welcomeSubtitle',
  'howItWorks',
  'howItWorksStep1',
  'howItWorksStep2',
  'howItWorksStep3',
  'howItWorksStep4',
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
  'noSymptomsRecorded',
  'submitToDoctorNotice',
  'submittingTitle',
  'submittingSubtitle',
  'prescribedMedsSubtitle',
  'medicinesUnitLabel',
];

for (const key of requiredKeys) {
  const dict = TRANSLATIONS[key];
  assert(!!dict, `Key "${key}" exists in TRANSLATIONS dictionary`);
  for (const lang of languages) {
    const val = t(key, lang);
    assert(typeof val === 'string' && val.trim().length > 0, `Key "${key}" has non-empty translation in [${lang}]`);
    if (lang !== 'en') {
      const enVal = dict?.en;
      assert(val !== enVal, `Key "${key}" in [${lang}] is localized (not English fallback)`);
    }
  }
}

console.log('\n======================================================');
console.log('  VERIFYING STEP 1 TO 9 GUIDANCE & SPEECH (9 LANGS)  ');
console.log('======================================================\n');

for (let step = 1; step <= 9; step++) {
  for (const lang of languages) {
    const guidance = getNavigationGuidance(step, mockPatient, lang);
    assert(guidance.actionButtonLabel.trim().length > 0, `Step ${step} [${lang}] has non-empty action button label`);
    assert(guidance.guidanceText.trim().length > 0, `Step ${step} [${lang}] has non-empty guidance text`);
    assert(guidance.speechText.trim().length > 0, `Step ${step} [${lang}] has non-empty speech text`);
    assert(guidance.stepTitle.trim().length > 0, `Step ${step} [${lang}] has non-empty step title`);
  }
}

console.log(`\n======================================================`);
console.log(`  VERIFICATION RESULTS: ${passedChecks}/${totalChecks} PASSED (${failedChecks} FAILED)  `);
console.log(`======================================================\n`);

if (failedChecks > 0) {
  process.exit(1);
} else {
  console.log('ALL MULTILINGUAL VERIFICATION CHECKS PASSED PERFECTLY!\n');
  process.exit(0);
}
