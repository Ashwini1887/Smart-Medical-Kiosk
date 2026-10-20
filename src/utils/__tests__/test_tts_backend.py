import os
import sys
from pathlib import Path

# Add backend directory to sys.path relative to this test file's location
backend_dir = Path(__file__).resolve().parents[3] / "backend"
if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))

import requests
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

tests = [
    ('ta', 'வணக்கம், மெடிகியோஸ்கிற்கு உங்களை வரவேற்கிறோம்.'),
    ('te', 'మెడికియోస్క్‌కు స్వాగతం. ప్రారంభించడానికి కొనసాగించు క్లిక్ చేయండి.'),
    ('bn', 'মেডিকিয়স্কে আপনাকে স্বাগত। শুরু করতে এগিয়ে যান এ ট্যাপ করুন।'),
    ('mr', 'मेडिकिओस्कमध्ये आपले स्वागत आहे. सुरू करण्यासाठी पुढे जा वर टॅप करा.'),
    ('gu', 'મેડિકિયોસ્ક પર આપનું સ્વાગત છે. શરૂ કરવા માટે આગળ વધો પર ટેપ કરો.'),
    ('kn', 'ಮೆಡಿಕಿಯೋಸ್ಕ್‌ಗೆ ತಮಗೆ ಸುಸ್ವಾಗತ. ಪ್ರಾರಂಭಿಸಲು ಮುಂದುವರಿಯಿರಿ ಎಂಬುದನ್ನು ಒತ್ತಿ.'),
    ('pa', 'ਮੈਡੀਕਿਓਸਕ ਵਿੱਚ ਤੁਹਾਡਾ ਸੁਆਗਤ ਹੈ। ਸ਼ੁਰੂ ਕਰਨ ਲਈ ਅੱਗੇ ਵਧੋ ਤੇ ਕਲਿੱਕ ਕਰੋ।'),
    ('hi', 'मेडिकियोस्क में आपका स्वागत है।'),
    ('en', 'Welcome to MediKiosk.')
]

print("=== PART 1: Direct Backend Test (/api/tts via FastAPI) ===")
all_passed = True
for lang, text in tests:
    res = client.post('/api/tts', json={'text': text, 'lang': lang})
    ct = res.headers.get('content-type', '')
    size = len(res.content)
    status = res.status_code
    is_ok = (status == 200) and ('audio' in ct) and (size > 1000)
    if not is_ok:
        all_passed = False
    result_str = "PASS" if is_ok else "FAIL"
    print(f"[{lang}] status={status}, content_type={ct}, size={size} bytes -> {result_str}")

print("\n=== PART 2: Vite Dev Server Proxy Test (http://localhost:3000/api/tts) ===")
proxy_passed = True
for lang, text in tests:
    try:
        res = requests.post('http://localhost:3000/api/tts', json={'text': text, 'lang': lang}, timeout=10)
        ct = res.headers.get('content-type', '')
        size = len(res.content)
        status = res.status_code
        is_ok = (status == 200) and ('audio' in ct) and (size > 1000)
        if not is_ok:
            proxy_passed = False
        result_str = "PASS" if is_ok else "FAIL"
        print(f"[{lang}] proxy status={status}, content_type={ct}, size={size} bytes -> {result_str}")
    except Exception as e:
        print(f"[{lang}] proxy connection error: {e}")
        proxy_passed = False

if all_passed and proxy_passed:
    print("\nALL 9 LANGUAGES PASSED BOTH DIRECT AND PROXY TTS TESTS!")
else:
    print("\nSOME TTS TESTS FAILED!")
    sys.exit(1)
