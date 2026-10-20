import os
from main import ocr_digitize_document, OCRDigitizeRequest
import numpy as np
import cv2
import base64

# Create a sample prescription
img = np.full((500, 800, 3), 255, dtype=np.uint8)
cv2.putText(img, "APOLLO CLINIC CHENNAI", (40, 50), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 0, 0), 2)
cv2.putText(img, "Dr. K. Anbarasan MBBS Date: 20-03-2025", (40, 95), cv2.FONT_HERSHEY_SIMPLEX, 0.65, (0, 0, 0), 2)
cv2.putText(img, "Diagnosis: Gastroesophageal Reflux, Gastritis", (40, 140), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 0), 2)
cv2.putText(img, "1. Tab Pantocid 40mg 1 tab OD Before food", (40, 190), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 0), 2)
cv2.putText(img, "2. Syp Mucaine 10ml TDS After food", (40, 240), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 0), 2)
cv2.putText(img, "3. Tab Dolo 650mg SOS Fever", (40, 290), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 0), 2)

_, buffer = cv2.imencode('.jpg', img)
b64_str = base64.b64encode(buffer).decode('utf-8')

payload = {
    "imageBase64": f"data:image/jpeg;base64,{b64_str}",
    "mimeType": "image/jpeg",
    "documentType": "auto",
    "fileName": "offline_apollo_rx.jpg"
}

# Temporarily break Gemini client to simulate offline/quota failure
import main
main.client = None

req_obj = OCRDigitizeRequest(**payload)
res = ocr_digitize_document(req_obj)

print("\n--- OFFLINE FALLBACK TEST ---")
print("Success:", res.get("success"))
data = res.get("data", {})
print("Document Type:", data.get("documentType"))
print("Doctor/Hospital:", data.get("hospitalOrDoctor"))
print("Diagnoses:", data.get("diagnoses"))
print(f"Medications Count: {len(data.get('medications', []))}")
for idx, med in enumerate(data.get("medications", []), 1):
    print(f"  {idx}. {med.get('name')} | Dose: {med.get('dosage')} | Freq: {med.get('frequency')}")

assert res.get("success") is True
assert len(data.get("medications", [])) >= 2
print("\n--- OFFLINE DETERMINISTIC FALLBACK VERIFIED SUCCESSFULLY ---")
