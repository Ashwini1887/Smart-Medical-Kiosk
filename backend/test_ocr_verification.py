import requests
import base64
import json
import numpy as np
import cv2

print("==========================================================")
print("       STEP 5 — END-TO-END OCR VERIFICATION TEST         ")
print("==========================================================")

# Create a realistic handwritten/printed medical prescription
img = np.full((600, 950, 3), 255, dtype=np.uint8)
cv2.putText(img, "FORTIS MEMORIAL RESEARCH INSTITUTE", (40, 50), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 0, 0), 2)
cv2.putText(img, "Dr. Priya Narang, MD Date: 18-Feb-2025", (40, 95), cv2.FONT_HERSHEY_SIMPLEX, 0.65, (0, 0, 0), 2)
cv2.putText(img, "Patient: Ananya Roy | 34 Y / Female", (40, 135), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 0), 2)
cv2.putText(img, "Diagnosis: Acute Bronchitis, Allergic Rhinitis", (40, 180), cv2.FONT_HERSHEY_SIMPLEX, 0.65, (0, 0, 0), 2)
cv2.putText(img, "Rx:", (40, 225), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 0), 2)
cv2.putText(img, "1. Tab Augmentin 625mg 1 tab BD After Food x 5 days", (40, 265), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 0), 2)
cv2.putText(img, "2. Tab Montair-LC 1 tab HS Bedtime x 10 days", (40, 310), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 0), 2)
cv2.putText(img, "3. Syp Ascoril-D 10ml TDS x 5 days", (40, 355), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 0), 2)
cv2.putText(img, "4. Tab Pan 40mg 1 tab OD Empty Stomach", (40, 400), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 0), 2)
cv2.putText(img, "Advice: Warm saline gargles, steam inhalation twice daily.", (40, 455), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (0, 0, 0), 2)

_, buffer = cv2.imencode('.jpg', img)
b64_str = base64.b64encode(buffer).decode('utf-8')
data_url = f"data:image/jpeg;base64,{b64_str}"

payload = {
    "imageBase64": data_url,
    "mimeType": "image/jpeg",
    "documentType": "auto",
    "patient_id": "P-TEST-VERIFY-001",
    "session_id": "SES-TEST-VERIFY-001",
    "fileName": "user_fortis_prescription.jpg"
}

# 1. Test directly with python function
from main import ocr_digitize_document, OCRDigitizeRequest
req_obj = OCRDigitizeRequest(**payload)
print("\n[TEST] Calling ocr_digitize_document directly in Python environment:")
result = ocr_digitize_document(req_obj)

print("\n[TEST RESULT] Success flag:", result.get("success"))
data = result.get("data", {})
print("[TEST RESULT] Document Type:", data.get("documentType"))
print("[TEST RESULT] Doctor/Hospital:", data.get("hospitalOrDoctor"))
print("[TEST RESULT] Date:", data.get("documentDate"))
print("[TEST RESULT] Diagnoses:", data.get("diagnoses"))
print(f"[TEST RESULT] Medications Count: {len(data.get('medications', []))}")
for idx, med in enumerate(data.get("medications", []), 1):
    print(f"  {idx}. {med.get('name')} | Dose: {med.get('dosage')} | Freq: {med.get('frequency')} | Timing: {med.get('timing')}")

# Verify assertions
assert result.get("success") is True, "Result success should be True"
assert len(data.get("medications", [])) >= 3, f"Expected at least 3 medications, got {len(data.get('medications', []))}"
assert data.get("documentType") == "Prescription", "Document type should be Prescription"
assert "Narang" in data.get("hospitalOrDoctor", "") or "Fortis" in data.get("hospitalOrDoctor", ""), "Should extract doctor or hospital name"

print("\n==========================================================")
print("       ALL OCR PIPELINE CHECKS PASSED SUCCESSFULLY!       ")
print("==========================================================")
