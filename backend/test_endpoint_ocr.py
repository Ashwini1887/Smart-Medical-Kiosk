import requests
import base64
import json
import numpy as np
import cv2

# Create a sample prescription image
img = np.full((500, 900, 3), 255, dtype=np.uint8)
cv2.putText(img, "APOLLO HOSPITALS - OUTPATIENT PRESCRIPTION", (40, 50), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 0, 0), 2)
cv2.putText(img, "Dr. S. K. Verma, MD (General Medicine) Date: 05-09-2026", (40, 90), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 0), 2)
cv2.putText(img, "Patient Name: Rajesh Kumar | Age: 48 / M", (40, 130), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 0), 2)
cv2.putText(img, "Diagnosis: Essential Hypertension, Dyslipidemia", (40, 170), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 0), 2)
cv2.putText(img, "Rx Prescriptions:", (40, 210), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 0), 2)
cv2.putText(img, "1. Tab Telmisartan 40mg - 1 tab OD (Morning after food)", (40, 250), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 0), 2)
cv2.putText(img, "2. Tab Atorvastatin 10mg - 1 tab HS (Night at bedtime)", (40, 290), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 0), 2)
cv2.putText(img, "3. Tab Pantocid 40mg - 1 tab OD (Empty stomach)", (40, 330), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 0), 2)
cv2.putText(img, "Advice: Low salt diet, regular BP monitoring.", (40, 380), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 0), 2)

_, buffer = cv2.imencode('.jpg', img)
b64_str = base64.b64encode(buffer).decode('utf-8')
data_url = f"data:image/jpeg;base64,{b64_str}"

payload = {
    "imageBase64": data_url,
    "mimeType": "image/jpeg",
    "documentType": "auto",
    "patient_id": "test-patient-123",
    "session_id": "test-session-123",
    "fileName": "user_scanned_prescription.jpg"
}

print("Sending request to http://127.0.0.1:8000/api/ocr/digitize-document ...")
try:
    resp = requests.post("http://127.0.0.1:8000/api/ocr/digitize-document", json=payload, timeout=30)
    print("HTTP Status Code:", resp.status_code)
    print("Response JSON:")
    print(json.dumps(resp.json(), indent=2))
except Exception as e:
    print("Request failed:", e)
