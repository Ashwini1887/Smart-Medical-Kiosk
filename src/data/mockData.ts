import { LanguageOption, PatientProfile, DigitizedMedicalDocument } from '../types';

export const INDIAN_LANGUAGES: LanguageOption[] = [
  { code: 'hi', name: 'Hindi', nativeName: 'हिंदी', flagText: 'हि' },
  { code: 'en', name: 'English', nativeName: 'English', flagText: 'EN' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', flagText: 'த' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', flagText: 'తె' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', flagText: 'বা' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', flagText: 'म' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', flagText: 'ગુ' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', flagText: 'ಕ' },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', flagText: 'ਪੰ' },
];

export const SAMPLE_PATIENTS: PatientProfile[] = [
  {
    abhaId: '91-4829-1094-8201',
    abhaAddress: 'ramesh.kumar91@abdm',
    name: 'Rameshwar Prasad Sharma',
    age: 58,
    gender: 'Male',
    mobile: '+91 98765 43210',
    state: 'Uttar Pradesh',
    department: 'Cardiology & General Medicine',
    tokenNumber: 'CARD-104',
    registeredAt: '08:15 AM',
    isAbhaVerified: true,
    consentGranted: true,
    consentTimestamp: '2026-08-25T08:16:00Z',
  },
  {
    abhaId: '91-7712-4930-1845',
    abhaAddress: 'sunita.devi@abdm',
    name: 'Sunita Devi',
    age: 49,
    gender: 'Female',
    mobile: '+91 94123 78901',
    state: 'Bihar',
    department: 'AYUSH - Kayachikitsa & Panchakarma',
    tokenNumber: 'AYU-042',
    registeredAt: '08:30 AM',
    isAbhaVerified: true,
    consentGranted: true,
    consentTimestamp: '2026-08-25T08:31:00Z',
    ayushSpecific: {
      preferredStream: 'Ayurveda',
      priorAyushTreatment: true,
    },
  },
  {
    abhaId: '91-3320-9182-7462',
    abhaAddress: 'mohd.irfan@abdm',
    name: 'Mohammad Irfan',
    age: 36,
    gender: 'Male',
    mobile: '+91 88990 11223',
    state: 'Delhi NCR',
    department: 'Pulmonology & Chest Clinic',
    tokenNumber: 'PULM-019',
    registeredAt: '08:45 AM',
    isAbhaVerified: true,
    consentGranted: true,
    consentTimestamp: '2026-08-25T08:46:00Z',
  },
];

// Helper to generate a realistic Base64 Medical Document Image for demo OCR
export function createSampleDocumentImage(type: 'rx' | 'lab' | 'ayush' | 'discharge'): string {
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 1100;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Background Paper texture
  ctx.fillStyle = '#fbfbf8';
  ctx.fillRect(0, 0, 800, 1100);

  // Border & Header
  ctx.strokeStyle = '#2563eb';
  ctx.lineWidth = 3;
  ctx.strokeRect(30, 30, 740, 1040);

  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(35, 35, 730, 90);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.textAlign = 'center';

  if (type === 'rx') {
    ctx.fillText('ALL INDIA INSTITUTE OF MEDICAL SCIENCES (AIIMS)', 400, 75);
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText('Department of Cardiology & Internal Medicine | OPD Consultation Slip', 400, 102);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText('Patient Name: Rameshwar Sharma | Age: 58/M | CR No: 2024098124', 60, 160);
    ctx.fillText('Date: 12-Jan-2025 | Consultant: Dr. S. K. Mukherjee, MD, DM (Cardio)', 60, 185);

    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(60, 205);
    ctx.lineTo(740, 205);
    ctx.stroke();

    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillStyle = '#0f172a';
    ctx.fillText('Clinical Complaints & Findings:', 60, 240);
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText('• Retrosternal heaviness on brisk walking for 3 weeks (Class II)', 70, 270);
    ctx.fillText('• Known Hypertensive (5 yrs), T2DM (8 yrs) on irregular medications', 70, 298);
    ctx.fillText('• BP: 154/96 mmHg | Pulse: 82/min reg | SpO2: 98% room air', 70, 326);

    ctx.font = 'bold 26px serif';
    ctx.fillStyle = '#2563eb';
    ctx.fillText('℞', 60, 390);

    ctx.font = 'bold 16px monospace';
    ctx.fillStyle = '#0f172a';
    ctx.fillText('1. Tab TELMA-AM (Telmisartan 40mg + Amlodipine 5mg) - 1 tab OD (Morning)', 70, 430);
    ctx.fillText('2. Tab GLYCOMET-GP 1 (Glimepiride 1mg + Metformin 500mg) - 1 tab BD (c meals)', 70, 480);
    ctx.fillText('3. Tab ECOSPRIN-AV 75/20 (Aspirin 75mg + Atorvastatin 20mg) - 1 tab HS', 70, 530);
    ctx.fillText('4. Tab PAN-D (Pantoprazole + Domperidone) - 1 tab OD (Empty Stomach x 14d)', 70, 580);
    ctx.fillText('5. Tab SORBITRATE 5mg - 1 tab SOS sublingual if acute chest pain occurs', 70, 630);

    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText('Investigations Advised:', 60, 710);
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText('• 12-Lead ECG (Done: T-wave inversion in V4-V6)', 70, 740);
    ctx.fillText('• 2D Echocardiography + Doppler', 70, 770);
    ctx.fillText('• Fasting Lipid Profile, HbA1c, Serum Creatinine, Microalbuminuria', 70, 800);

    ctx.font = 'italic 14px system-ui, sans-serif';
    ctx.fillStyle = '#dc2626';
    ctx.fillText('⚠️ Review in OPD in 2 weeks or report to Emergency if resting pain persists.', 60, 880);

    // Doctor signature mock
    ctx.font = 'bold 18px cursive';
    ctx.fillStyle = '#1e3a8a';
    ctx.fillText('Dr. S.K. Mukherjee', 560, 970);
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillStyle = '#64748b';
    ctx.fillText('Reg No: MCI-54812', 580, 995);
  } else if (type === 'lab') {
    ctx.fillText('DR. LAL PATHLABS & NATIONAL DIAGNOSTIC CENTER', 400, 75);
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText('NABL Accredited Reference Clinical Laboratory | ISO 15189:2012', 400, 102);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText('Patient: Rameshwar Sharma | Age: 58 Y / Male | Ref Dr: Dr. S.K. Mukherjee', 60, 155);
    ctx.fillText('Lab Ref No: DLP-8910482 | Sample Collected: 15-Jan-2025 08:30 AM', 60, 180);

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(55, 210, 690, 30);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText('TEST DESCRIPTION', 70, 230);
    ctx.fillText('OBSERVED VALUE', 320, 230);
    ctx.fillText('UNIT', 480, 230);
    ctx.fillText('REFERENCE RANGE', 590, 230);

    const rows = [
      { name: 'Fasting Plasma Glucose', val: '178.0', unit: 'mg/dL', ref: '70.0 - 99.0', flag: 'HIGH' },
      { name: 'Glycosylated Hemoglobin (HbA1c)', val: '8.6', unit: '%', ref: '< 5.7 Normal', flag: 'HIGH' },
      { name: 'Estimated Average Glucose (eAG)', val: '200.2', unit: 'mg/dL', ref: '< 117.0', flag: 'HIGH' },
      { name: 'Serum Creatinine', val: '1.62', unit: 'mg/dL', ref: '0.70 - 1.20', flag: 'HIGH' },
      { name: 'Blood Urea Nitrogen (BUN)', val: '28.4', unit: 'mg/dL', ref: '7.0 - 20.0', flag: 'HIGH' },
      { name: 'Total Cholesterol', val: '246.0', unit: 'mg/dL', ref: '< 200.0 Desirable', flag: 'HIGH' },
      { name: 'Triglycerides', val: '228.0', unit: 'mg/dL', ref: '< 150.0 Normal', flag: 'HIGH' },
      { name: 'HDL Cholesterol (Good)', val: '36.5', unit: 'mg/dL', ref: '> 40.0 Low risk', flag: 'LOW' },
      { name: 'LDL Cholesterol (Direct)', val: '163.9', unit: 'mg/dL', ref: '< 100.0 Optimal', flag: 'HIGH' },
      { name: 'Serum Glutamic Pyruvic Transaminase (SGPT)', val: '54.0', unit: 'U/L', ref: '< 50.0', flag: 'HIGH' },
      { name: 'Hemoglobin (Hb)', val: '13.4', unit: 'g/dL', ref: '13.0 - 17.0', flag: 'NORMAL' },
    ];

    let y = 275;
    rows.forEach((r, idx) => {
      ctx.fillStyle = idx % 2 === 0 ? '#f8fafc' : '#ffffff';
      ctx.fillRect(55, y - 20, 690, 32);

      ctx.fillStyle = r.flag === 'HIGH' || r.flag === 'LOW' ? '#b91c1c' : '#1e293b';
      ctx.font = r.flag !== 'NORMAL' ? 'bold 13px system-ui, sans-serif' : '13px system-ui, sans-serif';

      ctx.fillText(r.name, 70, y);
      ctx.fillText(`${r.val} ${r.flag !== 'NORMAL' ? `[${r.flag}]` : ''}`, 320, y);
      ctx.fillText(r.unit, 480, y);
      ctx.fillText(r.ref, 590, y);
      y += 36;
    });

    ctx.fillStyle = '#991b1b';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText('ALERT: Significant glycemic decompensation (HbA1c 8.6%) & early nephro-stress (Creatinine 1.62 mg/dL).', 60, y + 40);

    ctx.font = '12px system-ui, sans-serif';
    ctx.fillStyle = '#64748b';
    ctx.fillText('Report verified by Dr. R. Singhania, MD (Pathology) | Digital Signature Valid', 60, 1000);
  } else if (type === 'ayush') {
    ctx.fillStyle = '#065f46';
    ctx.fillRect(35, 35, 730, 90);

    ctx.fillStyle = '#ffffff';
    ctx.fillText('ALL INDIA INSTITUTE OF AYURVEDA (AIIA), NEW DELHI', 400, 75);
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText('Department of Kayachikitsa & Panchakarma | OPD Chikitsa Patraka', 400, 102);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText('Rogi: Sunita Devi | Vaya: 49/F | Linga: Stree | OPD No: AIIA-2025-0841', 60, 155);

    ctx.fillStyle = '#065f46';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText('1. Ashtavidha & Dashavidha Pariksha (अष्टविध एवं दशविध परीक्षा):', 60, 200);

    ctx.fillStyle = '#1f2937';
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText('• Prakriti (प्रकृति): Vata-Pitta Pradhana (वात-पित्त प्रधान)', 75, 230);
    ctx.fillText('• Vikriti (विकृति): Vata-Kapha Vriddhi, Dushya: Asthi, Majja, Meda', 75, 258);
    ctx.fillText('• Agni (अग्नि): Vishamagni (विषमाग्नि - Irregular appetite & gas formation)', 75, 286);
    ctx.fillText('• Koshtha (कोष्ठ): Krura Koshtha (क्रूर कोष्ठ - Chronic constipation/dry stools)', 75, 314);
    ctx.fillText('• Nadi (नाड़ी): Vata-Pitta (गति: सर्प-मण्डूक गति)', 75, 342);
    ctx.fillText('• Shabda (शब्द): Spashta | Sparsha: Sheeta-Ruksha | Drik: Samanya', 75, 370);
    ctx.fillText('• Ahara-Vihara (आहार-विहार): Ati-Ruksha, Katu ahara sevana, Ratrijagarana (late sleep)', 75, 398);

    ctx.fillStyle = '#065f46';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText('2. Nidana & Roga Vinishchaya (रोग विनिश्चय):', 60, 445);
    ctx.fillStyle = '#1f2937';
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText('• Sandhigata Vata (संधिगत वात - Bilateral Knee Osteoarthritis with crepitus)', 75, 475);
    ctx.fillText('• Grahani Dosha (ग्रहणी दोष - Chronic IBS / malabsorption and bloating)', 75, 503);

    ctx.fillStyle = '#065f46';
    ctx.font = 'bold 18px serif';
    ctx.fillText('Aushadha Sevana (औषध योजना):', 60, 560);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText('1. Yogaraj Guggulu - 2 Vati (250mg each) BD with Koshna Jala (Warm water)', 75, 600);
    ctx.fillText('2. Maharasnadi Kwatha - 20ml with 20ml lukewarm water BD after meals', 75, 638);
    ctx.fillText('3. Mustakarishta - 20ml with equal water BD after food (for Grahani/Agni)', 75, 676);
    ctx.fillText('4. Ksheerabala Taila (101 Avarthi) - 5 drops with warm milk at bedtime', 75, 714);
    ctx.fillText('5. Janu Basti with Mahanarayana Taila - Advised in Panchakarma Dept (7 sessions)', 75, 752);

    ctx.fillStyle = '#065f46';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText('Pathya-Apathya (पथ्य-अपथ्य / Diet & Lifestyle):', 60, 810);
    ctx.fillStyle = '#374151';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('• Pathya: Godhuma, Purana Shali, Mudga Yusha, Ghrita in small amounts, Warm water', 75, 840);
    ctx.fillText('• Apathya: Masha, Chana, Sheeta jala, Fried snacks, Late night awakening', 75, 868);

    ctx.font = 'bold 16px cursive';
    ctx.fillStyle = '#065f46';
    ctx.fillText('Vaidya A. Sharma, BAMS, MD (Ayu)', 540, 970);
  } else {
    ctx.fillText('INDIRA GANDHI INSTITUTE OF CARDIOLOGY - DISCHARGE SUMMARY', 400, 75);
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText('Apex Tertiary Cardiac Referral Center | IPD No: IP-2023-9941', 400, 102);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText('Patient Name: Rameshwar Sharma | 58 Y / M | Admission: 04-Nov-2023 | Discharge: 08-Nov-2023', 60, 155);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText('FINAL DIAGNOSIS:', 60, 200);
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText('• Acute Coronary Syndrome - NSTEMI (Troponin I Positive: 1.84 ng/mL)', 75, 230);
    ctx.fillText('• Single Vessel Coronary Artery Disease (90% Mid LAD Stenosis)', 75, 258);
    ctx.fillText('• Type 2 Diabetes Mellitus | Systemic Essential Hypertension', 75, 286);

    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText('PROCEDURE PERFORMED:', 60, 335);
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText('• Coronary Angiography + Primary Percutaneous Transluminal Angioplasty (PTCA)', 75, 365);
    ctx.fillText('• Drug-Eluting Stent (DES) Resolute Onyx 3.0 x 24 mm successfully deployed in Mid LAD', 75, 393);
    ctx.fillText('• Post-procedure TIMI III flow achieved. No acute complications.', 75, 421);

    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText('DISCHARGE MEDICATIONS (Dual Anti-Platelet Therapy):', 60, 480);
    ctx.font = 'bold 14px monospace';
    ctx.fillText('1. Tab TICAGRELOR 90mg - 1 tab BD (Must not stop without Cardiologist advice)', 75, 515);
    ctx.fillText('2. Tab ASPIRIN 75mg - 1 tab OD after lunch', 75, 545);
    ctx.fillText('3. Tab ROSUVASTATIN 40mg - 1 tab HS', 75, 575);
    ctx.fillText('4. Tab METOPROLOL SUCCINATE XL 25mg - 1 tab OD (Morning)', 75, 605);
    ctx.fillText('5. Tab RAMIPRIL 2.5mg - 1 tab OD (Night)', 75, 635);
  }

  return canvas.toDataURL('image/jpeg', 0.88);
}
