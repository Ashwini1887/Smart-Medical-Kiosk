# -*- coding: utf-8 -*-
import sys
try:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    if hasattr(sys.stderr, "reconfigure"):
        sys.stderr.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

import json
import requests
import uuid

BASE_URL = "http://127.0.0.1:8000"

def test_language_flow(lang_code: str, lang_name: str, expected_scripts: list, initial_greeting: str, sample_replies: list):
    print(f"\n========================================================")
    print(f"TESTING {lang_name.upper()} ({lang_code}) - 3+ TURNS INTERVIEW")
    print(f"========================================================")
    
    session_id = f"test-session-{lang_code}-{uuid.uuid4().hex[:8]}"
    patient_id = f"P-{lang_code}-{uuid.uuid4().hex[:6]}"
    
    patient_profile = {
        "patient_id": patient_id,
        "session_id": session_id,
        "name": "Ramesh Kumar",
        "gender": "Male",
        "age": 48,
        "tokenNumber": f"{lang_code.upper()}-101"
    }
    
    # Turn 1 is initial greeting (frontend initialized)
    messages = [
        {"role": "ai", "text": initial_greeting}
    ]
    
    current_history = {}
    
    print(f"[Turn 1 Greeting ({lang_name})]: {initial_greeting[:80]}...")
    
    for turn_idx, reply in enumerate(sample_replies, start=2):
        print(f"\n--- Turn {turn_idx}: Patient replies ({lang_name}) ---")
        print(f"Patient says: {reply}")
        messages.append({"role": "patient", "text": reply})
        
        payload = {
            "language": lang_code,
            "opdMode": "allopathy",
            "messages": messages,
            "patientProfile": patient_profile,
            "currentHistory": current_history
        }
        
        resp = requests.post(f"{BASE_URL}/api/chat/history-interview", json=payload, timeout=30)
        assert resp.status_code == 200, f"Failed turn {turn_idx}: {resp.status_code} - {resp.text}"
        data = resp.json().get("data", {})
        
        next_q = data.get("nextQuestion", "")
        audio_text = data.get("audioPromptText", "")
        options = data.get("quickOptions", [])
        extracted = data.get("extractedEntities", {})
        
        print(f"Generated Question {turn_idx} ({lang_name}): {next_q}")
        print(f"Audio Text {turn_idx}: {audio_text}")
        print(f"Options Count: {len(options)}")
        for opt in options[:3]:
            print(f"   * Option: {opt.get('label')} (En: {opt.get('englishLabel')})")
            
        # Verify language persistence:
        # If not English, the question must contain the expected native script characters or non-ASCII
        if lang_code != "en":
            has_native_char = any(any(c in next_q for c in expected_scripts) for _ in [1]) or any(ord(c) > 127 for c in next_q)
            assert has_native_char, f"Turn {turn_idx} for {lang_name} fell back to English! Got: {next_q}"
            
            # Check options labels are also in native language
            for opt in options:
                lbl = opt.get("label", "")
                has_native_lbl = any(ord(c) > 127 for c in lbl)
                assert has_native_lbl, f"Option label for {lang_name} fell back to English: {lbl}"
                
        # Append AI response to messages for next turn
        messages.append({"role": "ai", "text": next_q})
        if extracted:
            current_history.update({k: v for k, v in extracted.items() if v})
            
        # Test TTS endpoint for this question
        tts_payload = {
            "text": audio_text or next_q,
            "language": lang_code
        }
        tts_resp = requests.post(f"{BASE_URL}/api/tts", json=tts_payload, timeout=20)
        print(f"TTS Synthesis HTTP Status: {tts_resp.status_code} ({len(tts_resp.content)} bytes audio)")
        assert tts_resp.status_code == 200, f"TTS failed for {lang_name}: {tts_resp.status_code}"
        assert len(tts_resp.content) > 100, f"TTS audio output too small for {lang_name}"
        
    print(f"\n[PASSED] {lang_name.upper()} 3+ TURNS ALL VERIFIED IN NATIVE LANGUAGE!\n")

def run_all_tests():
    # 1. Tamil (ta)
    test_language_flow(
        lang_code="ta",
        lang_name="Tamil",
        expected_scripts=["வ", "ண", "க்", "க", "ம", "ப்", "ர", "ச", "்", "ச", "ன", "ை", "நா", "ள", "வ", "ல", "ி"],
        initial_greeting="வணக்கம் Ramesh Kumar. மருத்துவரை சந்திக்கும் முன் உங்கள் முக்கிய அறிகுறி என்ன?",
        sample_replies=[
            "நெஞ்சு பாரம் / வலி (Chest Pain)",
            "1-2 நாட்களாக (திடீரென)",
            "இடது பக்கம்"
        ]
    )

    # 2. Telugu (te)
    test_language_flow(
        lang_code="te",
        lang_name="Telugu",
        expected_scripts=["న", "మ", "స్", "కా", "ర", "ం", "ఛా", "తీ", "లో", "నొ", "ప్", "పి", "రో", "జు", "లు"],
        initial_greeting="నమస్కారం Ramesh Kumar గారు. ఈరోజు డాక్టర్‌ను కలవడానికి మీ ముఖ్య కారణం లేదా లక్షణం ఏమిటి?",
        sample_replies=[
            "ఛాతీలో నొప్పి / బరువు (Chest Pain)",
            "1-2 రోజులుగా (తీవ్రంగా)",
            "ఎడమ వైపు"
        ]
    )

    # 3. Marathi (mr)
    test_language_flow(
        lang_code="mr",
        lang_name="Marathi",
        expected_scripts=["न", "म", "स्", "का", "र", "छा", "ती", "त", "क", "ळ", "दु", "ख", "णे", "दि", "व", "स"],
        initial_greeting="नमस्कार Ramesh Kumar. आज डॉक्टरांना दाखवण्याचे तुमचे मुख्य कारण किंवा त्रास कोणता आहे?",
        sample_replies=[
            "चालताना छातीत कळ / जडपणा",
            "1-2 दिवसांपासून (अचानक)",
            "डाव्या बाजूला"
        ]
    )

    # 4. Hindi (hi)
    test_language_flow(
        lang_code="hi",
        lang_name="Hindi",
        expected_scripts=["न", "म", "स्", "ते", "छा", "ती", "में", "द", "र्", "द"],
        initial_greeting="श्री Ramesh Kumar जी, आज डॉक्टर को दिखाने का मुख्य कारण या क्या तकलीफ हो रहे हैं?",
        sample_replies=[
            "Chest heaviness on walking since 3 weeks",
            "1-2 days",
            "Left side"
        ]
    )

    # 5. English (en)
    test_language_flow(
        lang_code="en",
        lang_name="English",
        expected_scripts=[],
        initial_greeting="Welcome Ramesh Kumar! What is your chief symptom or reason for consulting the doctor today?",
        sample_replies=[
            "Retrosternal chest heaviness on walking",
            "1-2 days",
            "Left side"
        ]
    )

    print("\n========================================================")
    print("ALL MULTILINGUAL TESTS PASSED (100% PERSISTENCE CONFIRMED)")
    print("========================================================")

if __name__ == "__main__":
    run_all_tests()
