import re
import json
from datetime import datetime
from medicine_knowledge import MEDICINE_KNOWLEDGE

def extract_entities_from_raw_ocr(extracted_text: str, document_type_hint: str = "auto") -> dict:
    if not extracted_text or not extracted_text.strip():
        return {
            "documentType": "Prescription" if document_type_hint == "auto" else document_type_hint,
            "documentDate": datetime.now().strftime("%Y-%m-%d"),
            "hospitalOrDoctor": "Unknown",
            "summary": "Could not extract readable text from document.",
            "diagnoses": [],
            "medications": [],
            "investigations": [],
            "clinicalAlerts": [],
            "rawOcrConfidence": 0.0
        }

    lines = [l.strip() for l in extracted_text.splitlines() if l.strip()]
    
    # 1. Document Date
    doc_date = datetime.now().strftime("%Y-%m-%d")
    date_patterns = [
        r'\b(\d{1,2}[-\/\.]\d{1,2}[-\/\.]\d{2,4})\b',
        r'\b(\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{2,4})\b',
        r'\b((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2},?\s+\d{2,4})\b'
    ]
    for line in lines:
        for dp in date_patterns:
            m = re.search(dp, line, re.IGNORECASE)
            if m:
                raw_d = m.group(1)
                # Convert common formats to YYYY-MM-DD if possible
                try:
                    for fmt in ["%d/%m/%Y", "%d-%m-%Y", "%d.%m.%Y", "%d-%b-%Y", "%d %b %Y", "%d %B %Y", "%Y-%m-%d"]:
                        try:
                            parsed_d = datetime.strptime(raw_d, fmt)
                            doc_date = parsed_d.strftime("%Y-%m-%d")
                            break
                        except ValueError:
                            pass
                except Exception:
                    pass
                break
        if doc_date != datetime.now().strftime("%Y-%m-%d"):
            break

    # 2. Hospital / Doctor Name
    hospital_doctor = "Clinical Healthcare Provider"
    for line in lines:
        if re.search(r'\b(Dr\.?|Doctor|Hospital|Clinic|Institute|AIIMS|Apollo|Fortis|Max|PathLabs|Dispensary|Chikitsalaya|Medical)\b', line, re.IGNORECASE):
            cleaned = re.sub(r'^(Rx|Date[:\s\d\/\.\-]+|OPD\s*No\.?|Patient\s*Name[:\s\w]+)', '', line, flags=re.IGNORECASE).strip()
            if len(cleaned) >= 4:
                hospital_doctor = cleaned
                break

    # 3. Document Type Classification
    text_lower = extracted_text.lower()
    if any(k in text_lower for k in ["hba1c", "lipid", "biochemistry", "pathlab", "pathology", "cholesterol", "creatinine", "serum", "hemoglobin", "mg/dl"]):
        doc_type = "Lab Report"
    elif any(k in text_lower for k in ["discharge", "admission", "admitted", "course in hospital", "condition at discharge"]):
        doc_type = "Discharge Summary"
    elif any(k in text_lower for k in ["ayurveda", "chikitsa", "ayush", "kayachikitsa", "vata", "pitta", "kapha", "churna", "arishta", "rasa", "kwath"]):
        doc_type = "AYUSH Record"
    else:
        doc_type = "Prescription" if document_type_hint == "auto" else document_type_hint

    # 4. Diagnoses
    diagnoses = []
    for line in lines:
        m = re.search(r'(?:Diagnosis|Dx|Impression|Known case of|Provisional Diagnosis)[:\s]+([^,\n;]+(?:,\s*[^,\n;]+)*)', line, re.IGNORECASE)
        if m:
            dx_text = m.group(1).strip()
            for dx in re.split(r'[,;]|\band\b', dx_text):
                dx_clean = dx.strip()
                if dx_clean and len(dx_clean) > 2 and dx_clean.lower() not in [d.lower() for d in diagnoses]:
                    diagnoses.append(dx_clean)

    # 5. Medications Extraction
    medications = []
    med_prefixes = r'^(?:\d+[\.\)]\s*)?(?:Tab(?:let)?\.?|Cap(?:sule)?\.?|Syp(?:rup)?\.?|Inj(?:ection)?\.?|Oint(?:ment)?\.?|Drops?|Cream)\s+'
    frequency_pattern = r'\b(OD|BD|TDS|QID|HS|SOS|1-0-0|1-0-1|1-1-1|0-0-1|0-1-0|Once daily|Twice daily|Thrice daily)\b'
    timing_pattern = r'\b(Before food|After food|Empty stomach|With water|With milk|At bedtime|Post lunch|Morning|Night|Evening)\b'
    dosage_pattern = r'\b(\d+(?:\.\d+)?\s*(?:mg|g|mcg|ml|IU|Tab|Cap))\b'

    for line in lines:
        line_clean = line.strip()
        is_med = False
        med_name = ""
        dosage = ""
        frequency = "As directed"
        timing = ""
        instructions = ""

        # Check by prefix (Tab, Cap, etc.)
        if re.search(med_prefixes, line_clean, re.IGNORECASE):
            is_med = True
        else:
            # Check by known medicine synonyms in MEDICINE_KNOWLEDGE
            for key, info in MEDICINE_KNOWLEDGE.items():
                for syn in info.get("synonyms", []):
                    if re.search(r'\b' + re.escape(syn) + r'\b', line_clean, re.IGNORECASE):
                        is_med = True
                        break
                if is_med:
                    break

        if is_med:
            # Extract frequency
            f_match = re.search(frequency_pattern, line_clean, re.IGNORECASE)
            if f_match:
                frequency = f_match.group(1).upper()

            # Extract timing
            t_match = re.search(timing_pattern, line_clean, re.IGNORECASE)
            if t_match:
                timing = t_match.group(1)

            # Extract dosage
            d_match = re.search(dosage_pattern, line_clean, re.IGNORECASE)
            if d_match:
                dosage = d_match.group(1)
            else:
                dosage = "1 tablet"

            # Clean medication name
            cleaned_name = re.sub(r'^(?:\d+[\.\)]\s*)?(?:Rx:?\s*)?', '', line_clean, flags=re.IGNORECASE).strip()
            # If name has dosage/frequency attached at the end, extract core name
            name_part = cleaned_name
            for kw in [frequency, timing, "Morning", "Night", "After food", "Before food", "Empty stomach"]:
                if kw:
                    name_part = re.sub(re.escape(kw), '', name_part, flags=re.IGNORECASE).strip()
            name_part = re.sub(r'[-–—:,]+$', '', name_part).strip()

            if len(name_part) >= 3 and not any(m["name"].lower() == name_part.lower() for m in medications):
                medications.append({
                    "name": name_part,
                    "dosage": dosage,
                    "frequency": frequency,
                    "timing": timing or "As advised",
                    "duration": "As directed",
                    "instructions": line_clean,
                    "status": "active",
                    "source_text": line_clean
                })

    # 6. Investigations Extraction (for Lab Reports)
    investigations = []
    inv_pattern = r'([A-Za-z0-9\s\(\)\-\/]+)[:\s]+(\d+(?:\.\d+)?)\s*([a-zA-Z%\/\.\d]+)?(?:\s*\(Ref[:\s]*([^\)]+)\))?'
    for line in lines:
        if any(unit in line for unit in ["mg/dL", "%", "g/dL", "U/L", "mmol/L", "ng/mL", "bpm", "mmHg"]):
            m = re.search(r'([A-Za-z\s\(\)\-]+)[:\s]+(\d+(?:\.\d+)?)\s*([a-zA-Z%\/\d]+)?', line)
            if m:
                test_name = m.group(1).strip()
                val = m.group(2).strip()
                unit = m.group(3).strip() if m.group(3) else ""
                ref_match = re.search(r'Ref[:\s]*([^,\)]+)', line, re.IGNORECASE)
                ref = ref_match.group(1).strip() if ref_match else "Standard"
                if len(test_name) >= 3 and not any(inv["testName"].lower() == test_name.lower() for m in investigations):
                    investigations.append({
                        "testName": test_name,
                        "value": val,
                        "unit": unit,
                        "referenceRange": ref,
                        "isAbnormal": False,
                        "flag": "NORMAL"
                    })

    # 7. Summary
    med_summary = f"Prescribed {len(medications)} medication(s)." if medications else ""
    dx_summary = f"Diagnosis: {', '.join(diagnoses)}." if diagnoses else ""
    summary = f"{doc_type} from {hospital_doctor}. {dx_summary} {med_summary}".strip()

    return {
        "documentType": doc_type,
        "documentDate": doc_date,
        "hospitalOrDoctor": hospital_doctor,
        "summary": summary,
        "diagnoses": diagnoses,
        "medications": medications,
        "investigations": investigations,
        "clinicalAlerts": [],
        "rawOcrConfidence": 95.0
    }

# Test with our previous OCR text
sample_ocr = """AIIMS OPD CLINICAL PRESCRIPTION
Dr. Ramesh Sharma MD (Cardiology) Date: 12/01/2025
Diagnosis: Essential Hypertension, T2DM
1. Tab Telma 40mg 1 tab OD Morning
2. Tab Metformin 500mg 1 tab BD After food
3. Tab Dolo 650mg SOS for fever
BP: 140/90 mmHg, Pulse: 78 bpm"""

parsed = extract_entities_from_raw_ocr(sample_ocr)
print(json.dumps(parsed, indent=2))
