import os
import sys
import base64
import json
import numpy as np
import cv2
from rapidocr_onnxruntime import RapidOCR

engine = RapidOCR()

def test_image(name, img):
    print(f"\n================ Testing {name} (shape: {img.shape}) ================")
    # 1. Raw image
    res, elapse = engine(img)
    raw_text = "\n".join([r[1] for r in res]) if res else ""
    print(f"Raw OCR text length: {len(raw_text)} chars")
    if res:
        for r in res[:5]:
            print(f"  - [{float(r[2]):.2f}] {r[1]}")
    else:
        print("  [NONE DETECTED]")

    # 2. Preprocessed image
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
    contrast = clahe.apply(gray)
    denoised = cv2.bilateralFilter(contrast, 9, 75, 75)
    preprocessed = cv2.cvtColor(denoised, cv2.COLOR_GRAY2BGR)
    res_prep, elapse_prep = engine(preprocessed)
    prep_text = "\n".join([r[1] for r in res_prep]) if res_prep else ""
    print(f"Preprocessed OCR text length: {len(prep_text)} chars")

# Test Case 1: Standard clean prescription (800x600)
img1 = np.full((600, 800, 3), 255, dtype=np.uint8)
cv2.putText(img1, "APOLLO HOSPITALS", (50, 50), cv2.FONT_HERSHEY_SIMPLEX, 1.0, (0, 0, 0), 2)
cv2.putText(img1, "Dr. S. K. Verma, MD Date: 05-09-2026", (50, 100), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 0), 2)
cv2.putText(img1, "Rx: Tab Telma 40mg 1 tab OD Morning", (50, 160), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 0), 2)
cv2.putText(img1, "Tab Metformin 500mg 1 tab BD After Food", (50, 220), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 0), 2)
cv2.putText(img1, "Tab Pan 40mg 1 tab OD Before Food", (50, 280), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 0), 2)
test_image("Standard 800x600 Clean Prescription", img1)

# Test Case 2: High Resolution Camera Image (3000x4000)
img2 = cv2.resize(img1, (4000, 3000), interpolation=cv2.INTER_CUBIC)
test_image("High Resolution 4000x3000 Image", img2)

# Test Case 3: Low Contrast / Grayish Photo (like phone shadow)
img3 = (img1.astype(np.float32) * 0.5 + 80).astype(np.uint8)
test_image("Low Contrast / Shadow Photo", img3)

# Test Case 4: Noisy / Grainy Photo
noise = np.random.normal(0, 25, img1.shape).astype(np.int16)
img4 = np.clip(img1.astype(np.int16) + noise, 0, 255).astype(np.uint8)
test_image("Noisy / Grainy Photo", img4)

# Test Case 5: 4-Channel RGBA PNG Image
img5 = cv2.cvtColor(img1, cv2.COLOR_BGR2BGRA)
test_image("RGBA 4-channel image", img5)

# Test Case 6: Hand-drawn / handwritten-style simulated text
img6 = np.full((600, 800, 3), 255, dtype=np.uint8)
cv2.putText(img6, "Rx", (50, 60), cv2.FONT_HERSHEY_SCRIPT_SIMPLEX, 1.2, (50, 0, 0), 2)
cv2.putText(img6, "Tab. Paracetamol 650mg TDS x 3d", (50, 120), cv2.FONT_HERSHEY_SCRIPT_SIMPLEX, 0.8, (20, 20, 20), 2)
cv2.putText(img6, "Cap. Amox 500mg TDS x 5d", (50, 180), cv2.FONT_HERSHEY_SCRIPT_SIMPLEX, 0.8, (20, 20, 20), 2)
cv2.putText(img6, "Syp. Corex 5ml BD", (50, 240), cv2.FONT_HERSHEY_SCRIPT_SIMPLEX, 0.8, (20, 20, 20), 2)
test_image("Simulated Handwritten Style", img6)
