import os
import sys
import base64
import json
import numpy as np
import cv2
from rapidocr_onnxruntime import RapidOCR

print("Python version:", sys.version)
engine = RapidOCR()

# Test 1: Clear printed prescription text
img1 = np.full((400, 800, 3), 255, dtype=np.uint8)
cv2.putText(img1, "AIIMS OPD CLINICAL PRESCRIPTION", (50, 50), cv2.FONT_HERSHEY_SIMPLEX, 0.9, (0, 0, 0), 2)
cv2.putText(img1, "Dr. Ramesh Sharma MD (Cardiology) Date: 12/01/2025", (50, 100), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 0), 2)
cv2.putText(img1, "Diagnosis: Essential Hypertension, T2DM", (50, 150), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 0), 2)
cv2.putText(img1, "1. Tab Telma 40mg 1 tab OD Morning", (50, 200), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 0), 2)
cv2.putText(img1, "2. Tab Metformin 500mg 1 tab BD After food", (50, 250), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 0), 2)
cv2.putText(img1, "3. Tab Dolo 650mg SOS for fever", (50, 300), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 0), 2)
cv2.putText(img1, "BP: 140/90 mmHg, Pulse: 78 bpm", (50, 350), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 0), 2)

res1, elapse1 = engine(img1)
print("\n--- Test 1 (Clear Printed Report) ---")
if res1:
    for item in res1:
        print(f"Text: '{item[1]}' | Score: {float(item[2]):.3f}")
else:
    print("Test 1 failed: No OCR result")

# Test 2: Lab Report
img2 = np.full((400, 800, 3), 255, dtype=np.uint8)
cv2.putText(img2, "DR LAL PATHLABS - BIOCHEMISTRY REPORT", (50, 50), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 0, 0), 2)
cv2.putText(img2, "Patient: Sunita Devi | Date: 15-Jan-2025", (50, 100), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 0), 2)
cv2.putText(img2, "HbA1c Glycated Hemoglobin: 7.8 % (Ref: < 5.7)", (50, 160), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 0), 2)
cv2.putText(img2, "Fasting Blood Sugar: 148 mg/dL (Ref: 70-100)", (50, 210), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 0), 2)
cv2.putText(img2, "Serum Total Cholesterol: 235 mg/dL (Ref: < 200)", (50, 260), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 0), 2)
cv2.putText(img2, "Serum Creatinine: 0.95 mg/dL (Ref: 0.7-1.2)", (50, 310), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 0), 2)

res2, elapse2 = engine(img2)
print("\n--- Test 2 (Lab Report) ---")
if res2:
    for item in res2:
        print(f"Text: '{item[1]}' | Score: {float(item[2]):.3f}")
else:
    print("Test 2 failed: No OCR result")

# Test 3: Slightly blurry image (Gaussian blur)
img3 = cv2.GaussianBlur(img1, (5, 5), 1.2)
res3, elapse3 = engine(img3)
print("\n--- Test 3 (Slightly Blurry Image - Raw) ---")
if res3:
    for item in res3:
        print(f"Text: '{item[1]}' | Score: {float(item[2]):.3f}")
else:
    print("Test 3 raw returned no result, testing preprocessing...")

# Preprocess img3
gray = cv2.cvtColor(img3, cv2.COLOR_BGR2GRAY)
clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
contrast = clahe.apply(gray)
denoised = cv2.bilateralFilter(contrast, 9, 75, 75)
preprocessed = cv2.cvtColor(denoised, cv2.COLOR_GRAY2BGR)
res3_prep, elapse3_prep = engine(preprocessed)
print("\n--- Test 3 (Slightly Blurry Image - Preprocessed) ---")
if res3_prep:
    for item in res3_prep:
        print(f"Text: '{item[1]}' | Score: {float(item[2]):.3f}")
else:
    print("Test 3 prep returned no result")
