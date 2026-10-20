# -*- coding: utf-8 -*-
"""
Multilingual Clinical Intake Question Bank for MediKiosk
Supports All 9 Indian Languages:
Hindi (hi), English (en), Tamil (ta), Telugu (te), Bengali (bn),
Marathi (mr), Gujarati (gu), Kannada (kn), Punjabi (pa)
"""

from typing import Dict, Any, List, Set, Optional

# Mapping of normalized language names to language keys
LANG_NORMALIZATION_MAP = {
    "hindi": "Hindi",
    "hi": "Hindi",
    "english": "English",
    "en": "English",
    "tamil": "Tamil",
    "ta": "Tamil",
    "telugu": "Telugu",
    "te": "Telugu",
    "bengali": "Bengali",
    "bn": "Bengali",
    "marathi": "Marathi",
    "mr": "Marathi",
    "gujarati": "Gujarati",
    "gu": "Gujarati",
    "kannada": "Kannada",
    "kn": "Kannada",
    "punjabi": "Punjabi",
    "pa": "Punjabi",
}

def get_normalized_lang_name(lang: str) -> str:
    if not lang:
        return "Hindi"
    l = lang.lower().strip()
    return LANG_NORMALIZATION_MAP.get(l, "Hindi")

# Full 9-language question bank for all stages of clinical intake
MULTILINGUAL_CLINICAL_QUESTIONS: Dict[str, Dict[str, Any]] = {
    "CHIEF_COMPLAINT_ALLOPATHY": {
        "Hindi": {
            "question": "{honorific}, आज डॉक्टर को दिखाने का मुख्य कारण या क्या तकलीफ हो {verb}? (जैसे- छाती में भारीपन, सांस फूलना, या बुखार)",
            "english": "Welcome {name}! What is your chief symptom or reason for consulting the doctor today?",
            "audio": "{honorific}, आज आपको क्या मुख्य तकलीफ हो {verb}?",
            "options": [
                {"label": "चलने पर छाती में भारीपन / जकड़न", "englishLabel": "Chest heaviness on walking", "value": "Chest heaviness on walking since 3 weeks"},
                {"label": "सीढ़ियां चढ़ने पर सांस फूलना", "englishLabel": "Breathlessness on stairs", "value": "Exertional dyspnea"},
                {"label": "3 दिन से तेज बुखार व बदन दर्द", "englishLabel": "High fever & chills", "value": "Fever with chills for 3 days"},
                {"label": "पेट में तेज दर्द व उल्टी", "englishLabel": "Severe abdominal pain", "value": "Severe epigastric pain"}
            ]
        },
        "Tamil": {
            "question": "வணக்கம் {name}. மருத்துவரை சந்திக்கும் முன் உங்கள் முக்கிய அறிகுறி என்ன? (எ.கா. நெஞ்சு வலி, மூச்சுத் திணறல் அல்லது காய்ச்சல்)",
            "english": "Welcome {name}! What is your chief symptom or reason for consulting the doctor today?",
            "audio": "வணக்கம் {name}. உங்கள் முக்கிய அறிகுறி என்ன?",
            "options": [
                {"label": "நெஞ்சு பாரம் / வலி (Chest Pain)", "englishLabel": "Chest heaviness on walking", "value": "Chest heaviness on walking since 3 weeks"},
                {"label": "மூச்சுத் திணறல் (Shortness of Breath)", "englishLabel": "Breathlessness on stairs", "value": "Exertional dyspnea"},
                {"label": "காய்ச்சல் & உடல் வலி (Fever)", "englishLabel": "High fever & chills", "value": "Fever with chills for 3 days"},
                {"label": "வயிற்று வலி & வாந்தி (Abdomen pain)", "englishLabel": "Severe epigastric pain", "value": "Severe epigastric pain and vomiting"}
            ]
        },
        "Telugu": {
            "question": "నమస్కారం {name} గారు. ఈరోజు డాక్టర్‌ను కలవడానికి మీ ముఖ్య కారణం లేదా లక్షణం ఏమిటి? (ఉదా. ఛాతీలో నొప్పి, ఆయాసం లేదా జ్వరం)",
            "english": "Welcome {name}! What is your chief symptom or reason for consulting the doctor today?",
            "audio": "నమస్కారం {name} గారు. మీ ముఖ్య లక్షణం ఏమిటి?",
            "options": [
                {"label": "ఛాతీలో నొప్పి / బరువు (Chest Pain)", "englishLabel": "Chest heaviness on walking", "value": "Chest heaviness on walking since 3 weeks"},
                {"label": "ఆయాసం & శ్వాస ఆడకపోవడం", "englishLabel": "Shortness of breath", "value": "Exertional dyspnea"},
                {"label": "జ్వరం & ఒళ్లు నొప్పులు (Fever)", "englishLabel": "High fever & chills", "value": "Fever with chills for 3 days"},
                {"label": "కడుపు నొప్పి (Stomach Pain)", "englishLabel": "Severe stomach pain", "value": "Severe epigastric pain"}
            ]
        },
        "Marathi": {
            "question": "नमस्कार {name}. आज डॉक्टरांना दाखवण्याचे तुमचे मुख्य कारण किंवा त्रास कोणता आहे? (उदा. छातीत कळ, धाप लागणे, किंवा ताप)",
            "english": "Welcome {name}! What is your chief symptom or reason for consulting the doctor today?",
            "audio": "नमस्कार {name}. आज तुम्हाला कोणता त्रास होत आहे?",
            "options": [
                {"label": "चालताना छातीत कळ / जडपणा", "englishLabel": "Chest heaviness on walking", "value": "Chest heaviness on walking since 3 weeks"},
                {"label": "धाप लागणे (Shortness of breath)", "englishLabel": "Exertional dyspnea", "value": "Exertional dyspnea"},
                {"label": "ताप आणि अंगदुखी (Fever)", "englishLabel": "Fever and body ache", "value": "Fever with chills for 3 days"},
                {"label": "पोटात दुखणे व मळमळ (Stomach pain)", "englishLabel": "Severe stomach pain", "value": "Severe epigastric pain"}
            ]
        },
        "Bengali": {
            "question": "নমস্কার {name}। আজ ডাক্তার দেখানোর প্রধান কারণ বা কষ্ট কী? (যেমন- বুকে চাপ বা ব্যথা, শ্বাসকষ্ট, বা জ্বর)",
            "english": "Welcome {name}! What is your chief symptom or reason for consulting the doctor today?",
            "audio": "নমস্কার {name}। আপনার প্রধান কষ্ট কী?",
            "options": [
                {"label": "বুকে ভার বা ব্যথা (Chest Pain)", "englishLabel": "Chest heaviness on walking", "value": "Chest heaviness on walking since 3 weeks"},
                {"label": "হাঁটার সময় শ্বাসকষ্ট (Dyspnea)", "englishLabel": "Shortness of breath", "value": "Exertional dyspnea"},
                {"label": "জ্বর ও শরীর ব্যথা (Fever)", "englishLabel": "Fever with body ache", "value": "Fever with chills for 3 days"},
                {"label": "পেটে ব্যথা ও বমি (Abdominal pain)", "englishLabel": "Severe epigastric pain", "value": "Severe epigastric pain"}
            ]
        },
        "Gujarati": {
            "question": "નમસ્તે {name}. આજે ડૉક્ટરને બતાવવાનું મુખ્ય કારણ અથવા તકલીફ શું છે? (જેમ કે છાતીમાં દુખાવો, શ્વાસ ચડવો, કે તાવ)",
            "english": "Welcome {name}! What is your chief symptom or reason for consulting the doctor today?",
            "audio": "નમસ્તે {name}. આજે શું તકલીફ છે?",
            "options": [
                {"label": "ચાલતી વખતે છાતીમાં ભારેપણું", "englishLabel": "Chest heaviness on walking", "value": "Chest heaviness on walking since 3 weeks"},
                {"label": "શ્વાસ ચડવો (Shortness of breath)", "englishLabel": "Exertional dyspnea", "value": "Exertional dyspnea"},
                {"label": "તાવ અને કળતર (Fever)", "englishLabel": "Fever and body pain", "value": "Fever with chills for 3 days"},
                {"label": "પેટમાં દુખાવો અને ઉલ્ટી", "englishLabel": "Severe stomach pain", "value": "Severe epigastric pain"}
            ]
        },
        "Kannada": {
            "question": "ನಮಸ್ಕಾರ {name} ಅವರೇ. ಇಂದು ವೈದ್ಯರನ್ನು ಭೇಟಿಯಾಗಲು ನಿಮ್ಮ ಮುಖ್ಯ ರೋಗಲಕ್ಷಣ ಯಾವುದು? (ಉದಾ. ಎದೆ ನೋವು, ಉಸಿರಾಟದ ತೊಂದರೆ ಅಥವಾ ಜ್ವರ)",
            "english": "Welcome {name}! What is your chief symptom or reason for consulting the doctor today?",
            "audio": "ನಮಸ್ಕಾರ {name} ಅವರೇ. ನಿಮ್ಮ ಮುಖ್ಯ ರೋಗಲಕ್ಷಣ ಯಾವುದು?",
            "options": [
                {"label": "ನಡೆದಾಗ ಎದೆಯಲ್ಲಿ ಭಾರ / ನೋವು", "englishLabel": "Chest heaviness on walking", "value": "Chest heaviness on walking since 3 weeks"},
                {"label": "ಉಸಿರಾಟದ ತೊಂದರೆ (Shortness of breath)", "englishLabel": "Exertional dyspnea", "value": "Exertional dyspnea"},
                {"label": "ಜ್ವರ ಮತ್ತು ಮೈಕೈ ನೋವು (Fever)", "englishLabel": "Fever with body pain", "value": "Fever with chills for 3 days"},
                {"label": "ಹೊಟ್ಟೆ ನೋವು (Stomach pain)", "englishLabel": "Severe stomach pain", "value": "Severe epigastric pain"}
            ]
        },
        "Punjabi": {
            "question": "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ {name} ਜੀ। ਅੱਜ ਡਾਕਟਰ ਨੂੰ ਦਿਖਾਉਣ ਦਾ ਮੁੱਖ ਕਾਰਨ ਜਾਂ ਤਕਲੀਫ਼ ਕੀ ਹੈ? (ਜਿਵੇਂ ਛਾਤੀ ਵਿੱਚ ਭਾਰਾਪਣ, ਸਾਹ ਚੜ੍ਹਨਾ, ਜਾਂ ਬੁਖ਼ਾਰ)",
            "english": "Welcome {name}! What is your chief symptom or reason for consulting the doctor today?",
            "audio": "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ {name} ਜੀ। ਅੱਜ ਕੀ ਤਕਲੀਫ਼ ਹੈ?",
            "options": [
                {"label": "ਤੁਰਨ ਵੇਲੇ ਛਾਤੀ ਵਿੱਚ ਭਾਰਾਪਣ", "englishLabel": "Chest heaviness on walking", "value": "Chest heaviness on walking since 3 weeks"},
                {"label": "ਸਾਹ ਚੜ੍ਹਨਾ (Shortness of breath)", "englishLabel": "Exertional dyspnea", "value": "Exertional dyspnea"},
                {"label": "ਬੁਖ਼ਾਰ ਅਤੇ ਸਰੀਰ ਦਰਦ (Fever)", "englishLabel": "Fever with body pain", "value": "Fever with chills for 3 days"},
                {"label": "ਪੇਟ ਵਿੱਚ ਦਰਦ (Stomach pain)", "englishLabel": "Severe stomach pain", "value": "Severe epigastric pain"}
            ]
        },
        "English": {
            "question": "Hello {name}, what is your chief symptom or reason for consulting the doctor today?",
            "english": "Hello {name}, what is your chief symptom or reason for consulting the doctor today?",
            "audio": "Hello {name}, what is your chief symptom today?",
            "options": [
                {"label": "Retrosternal chest heaviness on walking", "englishLabel": "Chest heaviness", "value": "Chest heaviness on walking since 3 weeks"},
                {"label": "Shortness of breath on climbing stairs", "englishLabel": "Exertional dyspnea", "value": "Exertional dyspnea"},
                {"label": "High fever and chills for 3 days", "englishLabel": "Fever & chills", "value": "Fever with chills for 3 days"},
                {"label": "Severe epigastric abdominal pain", "englishLabel": "Abdominal pain", "value": "Severe epigastric pain"}
            ]
        }
    },
    "CHIEF_COMPLAINT_AYUSH": {
        "Hindi": {
            "question": "{honorific}, मैं आपका आयुष क्लिनिकल सहायक हूँ। आज आपको क्या मुख्य शारीरिक या पाचन सम्बन्धी तकलीफ हो {verb}? (जैसे- जोड़ों का दर्द, गैस/अपच, या अनिद्रा)",
            "english": "Welcome {name}! I am your AYUSH assistant. What is your chief health or digestion complaint today?",
            "audio": "{honorific}, आज आपको क्या मुख्य शारीरिक या पाचन तकलीफ हो {verb}?",
            "options": [
                {"label": "जोड़ों में दर्द व अकड़न", "englishLabel": "Joint pain & stiffness", "value": "Bilateral Knee & Joint Pain"},
                {"label": "पेट में गैस, भारीपन व अपच", "englishLabel": "Indigestion & gas", "value": "Gas, Bloating & Constipation"},
                {"label": "अनिद्रा व मानसिक तनाव", "englishLabel": "Insomnia & stress", "value": "Insomnia and high stress"},
                {"label": "त्वचा विकार व खुजली", "englishLabel": "Skin allergy/rash", "value": "Skin allergy & burning sensation"}
            ]
        },
        "Tamil": {
            "question": "வணக்கம் {name}. நான் உங்கள் ஆயுஷ் மருத்துவ உதவியாளர். உங்களுக்கு இன்று என்ன முக்கிய உடல் அல்லது செரிமான பிரச்சனை உள்ளது?",
            "english": "Welcome {name}! I am your AYUSH assistant. What is your chief health or digestion complaint today?",
            "audio": "வணக்கம் {name}. இன்று உங்களுக்கு என்ன உடல் அல்லது செரிமான பிரச்சனை உள்ளது?",
            "options": [
                {"label": "மூட்டு வலி & இறுக்கம்", "englishLabel": "Joint pain & stiffness", "value": "Bilateral Knee & Joint Pain"},
                {"label": "செரிமானமின்மை & வாயு", "englishLabel": "Indigestion & gas", "value": "Gas, Bloating & Constipation"},
                {"label": "தூக்கமின்மை & மன அழுத்தம்", "englishLabel": "Insomnia & stress", "value": "Insomnia and high stress"}
            ]
        },
        "Telugu": {
            "question": "నమస్కారం {name} గారు. నేను మీ ఆయుష్ క్లినికల్ సహాయకుడిని. ఈరోజు మీకు జీర్ణక్రియ లేదా కీళ్ల నొప్పుల సమస్య ఉందా?",
            "english": "Welcome {name}! I am your AYUSH assistant. What is your chief health or digestion complaint today?",
            "audio": "నమస్కారం {name} గారు. జీర్ణక్రియ లేదా కీళ్ల నొప్పుల సమస్య ఉందా?",
            "options": [
                {"label": "కీళ్ల నొప్పులు & బిగుతు", "englishLabel": "Joint pain & stiffness", "value": "Bilateral Knee & Joint Pain"},
                {"label": "గ్యాస్ & అజీర్ణం", "englishLabel": "Indigestion & gas", "value": "Gas, Bloating & Constipation"},
                {"label": "నిద్రలేమి & ఒత్తిడి", "englishLabel": "Insomnia & stress", "value": "Insomnia and high stress"}
            ]
        },
        "Marathi": {
            "question": "नमस्कार {name}. मी तुमचा आयुष सहाय्यक आहे. आज तुम्हाला पोटदुखी, अपचन किंवा सांधेदुखीचा काही त्रास आहे का?",
            "english": "Welcome {name}! I am your AYUSH assistant. What is your chief health or digestion complaint today?",
            "audio": "नमस्कार {name}. अपचन किंवा सांधेदुखीचा काही त्रास आहे का?",
            "options": [
                {"label": "सांधेदुखी व जखडणे", "englishLabel": "Joint pain & stiffness", "value": "Bilateral Knee & Joint Pain"},
                {"label": "गॅस, अपचन व बद्धकोष्ठता", "englishLabel": "Indigestion & gas", "value": "Gas, Bloating & Constipation"},
                {"label": "निद्रानाश व ताण", "englishLabel": "Insomnia & stress", "value": "Insomnia and high stress"}
            ]
        },
        "Bengali": {
            "question": "নমস্কার {name}। আমি আপনার আয়ুষ সহায়ক। আজ আপনার প্রধান শারীরিক বা হজমের কী সমস্যা হচ্ছে?",
            "english": "Welcome {name}! I am your AYUSH assistant. What is your chief health or digestion complaint today?",
            "audio": "নমস্কার {name}। আপনার প্রধান শারীরিক বা হজমের কী সমস্যা হচ্ছে?",
            "options": [
                {"label": "হাঁটু ও জয়েন্টে ব্যথা", "englishLabel": "Joint pain & stiffness", "value": "Bilateral Knee & Joint Pain"},
                {"label": "গ্যাস, বদহজম ও পেট ফাঁপা", "englishLabel": "Indigestion & gas", "value": "Gas, Bloating & Constipation"},
                {"label": "অনিদ্রা ও মানসিক চাপ", "englishLabel": "Insomnia & stress", "value": "Insomnia and high stress"}
            ]
        },
        "Gujarati": {
            "question": "નમસ્તે {name}. હું તમારો આયુષ સહાયક છું. આજે તમને પાચન કે સાંધાના દુખાવાની શું તકલીફ છે?",
            "english": "Welcome {name}! I am your AYUSH assistant. What is your chief health or digestion complaint today?",
            "audio": "નમસ્તે {name}. આજે પાચન કે સાંધાના દુખાવાની શું તકલીફ છે?",
            "options": [
                {"label": "સાંધાનો દુખાવો અને જકડન", "englishLabel": "Joint pain & stiffness", "value": "Bilateral Knee & Joint Pain"},
                {"label": "ગેસ, અપચો અને કબજિયાત", "englishLabel": "Indigestion & gas", "value": "Gas, Bloating & Constipation"},
                {"label": "ઊંઘ ન આવવી અને તણાવ", "englishLabel": "Insomnia & stress", "value": "Insomnia and high stress"}
            ]
        },
        "Kannada": {
            "question": "ನಮಸ್ಕಾರ {name} ಅವರೇ. ನಾನು ನಿಮ್ಮ ಆಯುಷ್ ಸಹಾಯಕ. ಇಂದು ನಿಮಗೆ ಜೀರ್ಣಕ್ರಿಯೆ ಅಥವಾ ಕೀಲು ನೋವಿನ ಸಮಸ್ಯೆ ಇದೆಯೇ?",
            "english": "Welcome {name}! I am your AYUSH assistant. What is your chief health or digestion complaint today?",
            "audio": "ನಮಸ್ಕಾರ {name} ಅವರೇ. ಜೀರ್ಣಕ್ರಿಯೆ ಅಥವಾ ಕೀಲು ನೋವಿನ ಸಮಸ್ಯೆ ಇದೆಯೇ?",
            "options": [
                {"label": "ಕೀಲು ನೋವು ಮತ್ತು ಬಿಗಿತ", "englishLabel": "Joint pain & stiffness", "value": "Bilateral Knee & Joint Pain"},
                {"label": "ಅಜೀರ್ಣ ಮತ್ತು ಗ್ಯಾಸ್", "englishLabel": "Indigestion & gas", "value": "Gas, Bloating & Constipation"},
                {"label": "ನಿದ್ರಾಹೀನತೆ ಮತ್ತು ಒತ್ತಡ", "englishLabel": "Insomnia & stress", "value": "Insomnia and high stress"}
            ]
        },
        "Punjabi": {
            "question": "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ {name} ਜੀ। ਮੈਂ ਤੁਹਾਡਾ ਆਯੁਸ਼ ਸਹਾਇਕ ਹਾਂ। ਅੱਜ ਤੁਹਾਨੂੰ ਜੋੜਾਂ ਦੇ ਦਰਦ ਜਾਂ ਪਾਚਨ ਦੀ ਕੀ ਤਕਲੀਫ਼ ਹੈ?",
            "english": "Welcome {name}! I am your AYUSH assistant. What is your chief health or digestion complaint today?",
            "audio": "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ {name} ਜੀ। ਜੋੜਾਂ ਦੇ ਦਰਦ ਜਾਂ ਪਾਚਨ ਦੀ ਕੀ ਤਕਲੀਫ਼ ਹੈ?",
            "options": [
                {"label": "ਜੋੜਾਂ ਵਿੱਚ ਦਰਦ ਅਤੇ ਅਕੜਾਅ", "englishLabel": "Joint pain & stiffness", "value": "Bilateral Knee & Joint Pain"},
                {"label": "ਗੈਸ, ਬਦਹਜ਼ਮੀ ਅਤੇ ਕਬਜ਼", "englishLabel": "Indigestion & gas", "value": "Gas, Bloating & Constipation"},
                {"label": "ਨੀਂਦ ਨਾ ਆਉਣਾ ਅਤੇ ਤਣਾਅ", "englishLabel": "Insomnia & stress", "value": "Insomnia and high stress"}
            ]
        },
        "English": {
            "question": "Hello {name}, I am your AYUSH clinical intake assistant. What is your chief symptom or digestion complaint today?",
            "english": "Hello {name}, I am your AYUSH clinical intake assistant. What is your chief symptom or digestion complaint today?",
            "audio": "What is your chief symptom or digestion complaint today?",
            "options": [
                {"label": "Joint pain & morning stiffness", "englishLabel": "Joint pain", "value": "Bilateral Knee & Joint Pain"},
                {"label": "Gas, indigestion & constipation", "englishLabel": "Indigestion", "value": "Gas, Bloating & Constipation"},
                {"label": "Insomnia & chronic stress", "englishLabel": "Insomnia", "value": "Insomnia and high stress"}
            ]
        }
    },
    "DURATION": {
        "Hindi": {
            "question": "यह तकलीफ आपको कितने दिनों से हो {verb}? क्या यह अचानक शुरू हुई थी या धीरे-धीरे बढ़ी?",
            "english": "For how many days have you had this issue, and did it start suddenly or gradually?",
            "audio": "यह तकलीफ कितने दिनों से हो {verb}?",
            "options": [
                {"label": "1-2 दिनों से (अचानक शुरू हुआ)", "englishLabel": "1-2 days (Acute)", "value": "1-2 days acute onset"},
                {"label": "3-5 दिनों से बढ़ रहा है", "englishLabel": "3-5 days progressive", "value": "3-5 days progressive"},
                {"label": "1 हफ्ते से अधिक समय से", "englishLabel": "> 1 week (Chronic)", "value": "More than 1 week"}
            ]
        },
        "Tamil": {
            "question": "இந்த பிரச்சனை எத்தனை நாட்களாக உள்ளது? இது திடீரென தொடங்கியதா அல்லது படிப்படியாகவா?",
            "english": "For how many days have you had this issue, and did it start suddenly or gradually?",
            "audio": "இந்த பிரச்சனை எத்தனை நாட்களாக உள்ளது?",
            "options": [
                {"label": "1-2 நாட்களாக (திடீரென)", "englishLabel": "1-2 days (Acute)", "value": "1-2 days acute onset"},
                {"label": "3-5 நாட்களாக உள்ளது", "englishLabel": "3-5 days progressive", "value": "3-5 days progressive"},
                {"label": "1 வாரத்திற்கும் மேலாக", "englishLabel": "> 1 week (Chronic)", "value": "More than 1 week"}
            ]
        },
        "Telugu": {
            "question": "ఈ సమస్య మీకు ఎన్ని రోజులుగా ఉంది? ఇది హఠాత్తుగా మొదలైందా లేదా క్రమంగా పెరిగిందా?",
            "english": "For how many days have you had this issue, and did it start suddenly or gradually?",
            "audio": "ఈ సమస్య ఎన్ని రోజులుగా ఉంది?",
            "options": [
                {"label": "1-2 రోజులుగా (హఠాత్తుగా)", "englishLabel": "1-2 days (Acute)", "value": "1-2 days acute onset"},
                {"label": "3-5 రోజులుగా ఉంది", "englishLabel": "3-5 days progressive", "value": "3-5 days progressive"},
                {"label": "ఒక వారానికి పైగా", "englishLabel": "> 1 week (Chronic)", "value": "More than 1 week"}
            ]
        },
        "Marathi": {
            "question": "हा त्रास तुम्हाला किती दिवसांपासून होत आहे? हा अचानक सुरू झाला की हळूहळू वाढला?",
            "english": "For how many days have you had this issue, and did it start suddenly or gradually?",
            "audio": "हा त्रास किती दिवसांपासून होत आहे?",
            "options": [
                {"label": "१-२ दिवसांपासून (अचानक)", "englishLabel": "1-2 days (Acute)", "value": "1-2 days acute onset"},
                {"label": "३-५ दिवसांपासून", "englishLabel": "3-5 days progressive", "value": "3-5 days progressive"},
                {"label": "१ आठवड्यापेक्षा जास्त", "englishLabel": "> 1 week (Chronic)", "value": "More than 1 week"}
            ]
        },
        "Bengali": {
            "question": "এই কষ্টটি আপনার কতদিন ধরে হচ্ছে? এটি কি হঠাৎ শুরু হয়েছিল নাকি ধীরে ধীরে বেড়েছে?",
            "english": "For how many days have you had this issue, and did it start suddenly or gradually?",
            "audio": "এই কষ্টটি কতদিন ধরে হচ্ছে?",
            "options": [
                {"label": "১-২ দিন ধরে (হঠাৎ)", "englishLabel": "1-2 days (Acute)", "value": "1-2 days acute onset"},
                {"label": "৩-৫ দিন ধরে হচ্ছে", "englishLabel": "3-5 days progressive", "value": "3-5 days progressive"},
                {"label": "১ সপ্তাহের বেশি সময়", "englishLabel": "> 1 week (Chronic)", "value": "More than 1 week"}
            ]
        },
        "Gujarati": {
            "question": "આ તકલીફ તમને કેટલા દિવસથી થાય છે? શું તે અચાનક શરૂ થઈ હતી કે ધીમે ધીમે વધી?",
            "english": "For how many days have you had this issue, and did it start suddenly or gradually?",
            "audio": "આ તકલીફ કેટલા દિવસથી છે?",
            "options": [
                {"label": "૧-૨ દિવસથી (અચાનક)", "englishLabel": "1-2 days (Acute)", "value": "1-2 days acute onset"},
                {"label": "૩-૫ દિવસથી વધી રહ્યું છે", "englishLabel": "3-5 days progressive", "value": "3-5 days progressive"},
                {"label": "૧ અઠવાડિયાથી વધુ સમય", "englishLabel": "> 1 week (Chronic)", "value": "More than 1 week"}
            ]
        },
        "Kannada": {
            "question": "ಈ ಸಮಸ್ಯೆ ನಿಮಗೆ ಎಷ್ಟು ದಿನಗಳಿಂದ ಇದೆ? ಇದು ಇದ್ದಕ್ಕಿದ್ದಂತೆ ಪ್ರಾರಂಭವಾಯಿತೇ ಅಥವಾ ಕ್ರಮೇಣ ಹೆಚ್ಚಾಯಿತೇ?",
            "english": "For how many days have you had this issue, and did it start suddenly or gradually?",
            "audio": "ಈ ಸಮಸ್ಯೆ ಎಷ್ಟು ದಿನಗಳಿಂದ ಇದೆ?",
            "options": [
                {"label": "೧-೨ ದಿನಗಳಿಂದ (ತಕ್ಷಣ)", "englishLabel": "1-2 days (Acute)", "value": "1-2 days acute onset"},
                {"label": "೩-೫ ದಿನಗಳಿಂದ ಹೆಚ್ಚುತ್ತಿದೆ", "englishLabel": "3-5 days progressive", "value": "3-5 days progressive"},
                {"label": "೧ ವಾರಕ್ಕಿಂತ ಹೆಚ್ಚು ಸಮಯ", "englishLabel": "> 1 week (Chronic)", "value": "More than 1 week"}
            ]
        },
        "Punjabi": {
            "question": "ਇਹ ਤਕਲੀਫ਼ ਤੁਹਾਨੂੰ ਕਿੰਨੇ ਦਿਨਾਂ ਤੋਂ ਹੋ {verb} ਹੈ? ਕੀ ਇਹ ਅਚਾਨਕ ਸ਼ੁਰੂ ਹੋਈ ਸੀ ਜਾਂ ਹੌਲੀ-ਹੌਲੀ ਵਧੀ?",
            "english": "For how many days have you had this issue, and did it start suddenly or gradually?",
            "audio": "ਇਹ ਤਕਲੀਫ਼ ਕਿੰਨੇ ਦਿਨਾਂ ਤੋਂ ਹੈ?",
            "options": [
                {"label": "੧-੨ ਦਿਨਾਂ ਤੋਂ (ਅਚਾਨਕ)", "englishLabel": "1-2 days (Acute)", "value": "1-2 days acute onset"},
                {"label": "੩-੫ ਦਿਨਾਂ ਤੋਂ", "englishLabel": "3-5 days progressive", "value": "3-5 days progressive"},
                {"label": "੧ ਹਫ਼ਤੇ ਤੋਂ ਵੱਧ ਸਮੇਂ ਤੋਂ", "englishLabel": "> 1 week (Chronic)", "value": "More than 1 week"}
            ]
        },
        "English": {
            "question": "For how many days have you been experiencing this symptom, and did it start suddenly or gradually?",
            "english": "For how many days have you been experiencing this symptom, and did it start suddenly or gradually?",
            "audio": "How long have you had this symptom?",
            "options": [
                {"label": "1-2 Days (Sudden onset)", "englishLabel": "1-2 Days", "value": "1-2 days acute onset"},
                {"label": "3-5 Days (Progressive)", "englishLabel": "3-5 Days", "value": "3-5 days progressive"},
                {"label": "More than a week", "englishLabel": "More than a week", "value": "More than 1 week"}
            ]
        }
    },
    "LOCATION": {
        "Hindi": {
            "question": "दर्द शरीर में किस तरफ महसूस होता है? क्या यह बाईं तरफ, बीच में, या किसी अन्य जगह पर है?",
            "english": "Where exactly is the discomfort located? Left side, center, or right side?",
            "audio": "दर्द किस तरफ महसूस होता है?",
            "options": [
                {"label": "बाईं तरफ (Left side)", "englishLabel": "Left side", "value": "Left side"},
                {"label": "बीच में (Center)", "englishLabel": "Center", "value": "Central"},
                {"label": "दाहिनी तरफ (Right side)", "englishLabel": "Right side", "value": "Right side"}
            ]
        },
        "Tamil": {
            "question": "வலி உடலின் எந்தப் பகுதியில் உள்ளது? இடது பக்கம், நடுவில் அல்லது வலது பக்கமா?",
            "english": "Where exactly is the discomfort located? Left side, center, or right side?",
            "audio": "வலி எந்தப் பகுதியில் உள்ளது?",
            "options": [
                {"label": "இடது பக்கம் (Left side)", "englishLabel": "Left side", "value": "Left side"},
                {"label": "நடுப்பகுதி (Center)", "englishLabel": "Center", "value": "Central"},
                {"label": "வலது பக்கம் (Right side)", "englishLabel": "Right side", "value": "Right side"}
            ]
        },
        "Telugu": {
            "question": "నొప్పి శరీరంలో ఏ భాగంలో ఉంది? ఎడమ వైపు, మధ్యలో లేదా కుడి వైపా?",
            "english": "Where exactly is the discomfort located? Left side, center, or right side?",
            "audio": "నొప్పి ఏ భాగంలో ఉంది?",
            "options": [
                {"label": "ఎడమ వైపు (Left side)", "englishLabel": "Left side", "value": "Left side"},
                {"label": "మధ్యలో (Center)", "englishLabel": "Center", "value": "Central"},
                {"label": "కుడి వైపు (Right side)", "englishLabel": "Right side", "value": "Right side"}
            ]
        },
        "Marathi": {
            "question": "त्रास शरीराच्या कोणत्या भागात आहे? डाव्या बाजूला, मध्यभागी, की उजव्या बाजूला?",
            "english": "Where exactly is the discomfort located? Left side, center, or right side?",
            "audio": "त्रास कोणत्या भागात आहे?",
            "options": [
                {"label": "डाव्या बाजूला (Left side)", "englishLabel": "Left side", "value": "Left side"},
                {"label": "मध्यभागी (Center)", "englishLabel": "Center", "value": "Central"},
                {"label": "उजव्या बाजूला (Right side)", "englishLabel": "Right side", "value": "Right side"}
            ]
        },
        "Bengali": {
            "question": "ব্যথা শরীরের কোন অংশে হচ্ছে? বাঁ দিকে, মাঝখানে, নাকি ডান দিকে?",
            "english": "Where exactly is the discomfort located? Left side, center, or right side?",
            "audio": "ব্যথা কোন অংশে হচ্ছে?",
            "options": [
                {"label": "বাঁ দিকে (Left side)", "englishLabel": "Left side", "value": "Left side"},
                {"label": "মাঝখানে (Center)", "englishLabel": "Center", "value": "Central"},
                {"label": "ডান দিকে (Right side)", "englishLabel": "Right side", "value": "Right side"}
            ]
        },
        "Gujarati": {
            "question": "દુખાવો કઈ બાજુ થાય છે? ડાબી બાજુ, વચ્ચે, કે જમણી બાજુ?",
            "english": "Where exactly is the discomfort located? Left side, center, or right side?",
            "audio": "દુખાવો કઈ બાજુ થાય છે?",
            "options": [
                {"label": "ડાબી બાજુ (Left side)", "englishLabel": "Left side", "value": "Left side"},
                {"label": "વચ્ચે (Center)", "englishLabel": "Center", "value": "Central"},
                {"label": "જમણી બાજુ (Right side)", "englishLabel": "Right side", "value": "Right side"}
            ]
        },
        "Kannada": {
            "question": "ನೋವು ಯಾವ ಭಾಗದಲ್ಲಿದೆ? ಎಡಭಾಗದಲ್ಲಿ, ಮಧ್ಯದಲ್ಲಿ ಅಥವಾ ಬಲಭಾಗದಲ್ಲಿದೆಯೇ?",
            "english": "Where exactly is the discomfort located? Left side, center, or right side?",
            "audio": "ನೋವು ಯಾವ ಭಾಗದಲ್ಲಿದೆ?",
            "options": [
                {"label": "ಎಡಭಾಗ (Left side)", "englishLabel": "Left side", "value": "Left side"},
                {"label": "ಮಧ್ಯಭಾಗ (Center)", "englishLabel": "Center", "value": "Central"},
                {"label": "ಬಲಭಾಗ (Right side)", "englishLabel": "Right side", "value": "Right side"}
            ]
        },
        "Punjabi": {
            "question": "ਦਰਦ ਕਿਹੜੇ ਪਾਸੇ ਹੈ? ਖੱਬੇ ਪਾਸੇ, ਵਿਚਕਾਰ, ਜਾਂ ਸੱਜੇ ਪਾਸੇ?",
            "english": "Where exactly is the discomfort located? Left side, center, or right side?",
            "audio": "ਦਰਦ ਕਿਹੜੇ ਪਾਸੇ ਹੈ?",
            "options": [
                {"label": "ਖੱਬੇ ਪਾਸੇ (Left side)", "englishLabel": "Left side", "value": "Left side"},
                {"label": "ਵਿਚਕਾਰ (Center)", "englishLabel": "Center", "value": "Central"},
                {"label": "ਸੱਜੇ ਪਾਸੇ (Right side)", "englishLabel": "Right side", "value": "Right side"}
            ]
        },
        "English": {
            "question": "Where exactly is the discomfort located? Left side, center, or right side?",
            "english": "Where exactly is the discomfort located? Left side, center, or right side?",
            "audio": "Where is the pain located?",
            "options": [
                {"label": "Left side", "englishLabel": "Left side", "value": "Left side"},
                {"label": "Center", "englishLabel": "Center", "value": "Central"},
                {"label": "Right side", "englishLabel": "Right side", "value": "Right side"}
            ]
        }
    },
    "CHARACTER": {
        "Hindi": {
            "question": "यह दर्द किस तरह का महसूस होता है? जैसे भारीपन, चुभन जैसा, जलन जैसा, या तेज़ खिंचाव?",
            "english": "How would you describe the pain? Heavy tightness, sharp stabbing, burning, or squeezing?",
            "audio": "यह दर्द किस तरह का महसूस होता है?",
            "options": [
                {"label": "भारीपन व दबाव", "englishLabel": "Heavy tightness", "value": "Heavy tightness"},
                {"label": "सुई जैसी चुभन", "englishLabel": "Sharp/Pricking", "value": "Sharp pricking"},
                {"label": "जलन जैसा दर्द", "englishLabel": "Burning sensation", "value": "Burning"}
            ]
        },
        "Tamil": {
            "question": "இந்த வலி எவ்வாறு உணரப்படுகிறது? பாரமாக, குத்துவது போல் அல்லது எரிச்சலாக உள்ளதா?",
            "english": "How would you describe the pain? Heavy tightness, sharp stabbing, burning, or squeezing?",
            "audio": "இந்த வலி எவ்வாறு உணரப்படுகிறது?",
            "options": [
                {"label": "பாரம் மற்றும் அழுத்தம்", "englishLabel": "Heavy tightness", "value": "Heavy tightness"},
                {"label": "குத்துவது போன்ற வலி", "englishLabel": "Sharp pricking", "value": "Sharp pricking"},
                {"label": "நெஞ்செரிச்சல் / எரிச்சல்", "englishLabel": "Burning sensation", "value": "Burning"}
            ]
        },
        "Telugu": {
            "question": "ఈ నొప్పి ఎలా ఉంది? బరువుగా, గుచ్చుకున్నట్లు, మంటగా లేదా పోటుగా ఉందా?",
            "english": "How would you describe the pain? Heavy tightness, sharp stabbing, burning, or squeezing?",
            "audio": "ఈ నొప్పి ఎలా ఉంది?",
            "options": [
                {"label": "బరువు మరియు ఒత్తిడి", "englishLabel": "Heavy tightness", "value": "Heavy tightness"},
                {"label": "సూదిలా గుచ్చుకోవడం", "englishLabel": "Sharp pricking", "value": "Sharp pricking"},
                {"label": "మంటగా ఉండటం", "englishLabel": "Burning sensation", "value": "Burning"}
            ]
        },
        "Marathi": {
            "question": "हा त्रास कसा जाणवतो? जडपणा, सुईसारखे टोचणे, की जळजळ झाल्यासारखा?",
            "english": "How would you describe the pain? Heavy tightness, sharp stabbing, burning, or squeezing?",
            "audio": "हा त्रास कसा जाणवतो?",
            "options": [
                {"label": "जडपणा व दाब", "englishLabel": "Heavy tightness", "value": "Heavy tightness"},
                {"label": "सुईसारखे टोचणे", "englishLabel": "Sharp pricking", "value": "Sharp pricking"},
                {"label": "छातीत जळजळ", "englishLabel": "Burning sensation", "value": "Burning"}
            ]
        },
        "Bengali": {
            "question": "ব্যথাটা কেমন লাগছে? ভারী চাপ, ছুঁচ ফোটার মতো, নাকি জ্বালাপোড়া করছে?",
            "english": "How would you describe the pain? Heavy tightness, sharp stabbing, burning, or squeezing?",
            "audio": "ব্যথাটা কেমন লাগছে?",
            "options": [
                {"label": "ভারী ভাব ও চাপ", "englishLabel": "Heavy tightness", "value": "Heavy tightness"},
                {"label": "ছুঁচ ফোটার মতো ব্যথা", "englishLabel": "Sharp pricking", "value": "Sharp pricking"},
                {"label": "জ্বালাপোড়া ভাব", "englishLabel": "Burning sensation", "value": "Burning"}
            ]
        },
        "Gujarati": {
            "question": "આ દુખાવો કેવો લાગે છે? ભારેપણું, સોય ભોંકાતી હોય તેવું, કે બળતરા જેવું?",
            "english": "How would you describe the pain? Heavy tightness, sharp stabbing, burning, or squeezing?",
            "audio": "આ દુખાવો કેવો લાગે છે?",
            "options": [
                {"label": "ભારેપણું અને દબાણ", "englishLabel": "Heavy tightness", "value": "Heavy tightness"},
                {"label": "સોય જેવું ખૂંચવું", "englishLabel": "Sharp pricking", "value": "Sharp pricking"},
                {"label": "બળતરા થવી", "englishLabel": "Burning sensation", "value": "Burning"}
            ]
        },
        "Kannada": {
            "question": "ಈ ನೋವು ಹೇಗೆ ಅನಿಸುತ್ತದೆ? ಭಾರವಾದ ಒತ್ತಡ, ಚುಚ್ಚುವಿಕೆ ಅಥವಾ ಉರಿಯ ರೀತಿಯಲ್ಲಿದೆಯೇ?",
            "english": "How would you describe the pain? Heavy tightness, sharp stabbing, burning, or squeezing?",
            "audio": "ಈ ನೋವು ಹೇಗೆ ಅನಿಸುತ್ತದೆ?",
            "options": [
                {"label": "ಭಾರ ಮತ್ತು ಒತ್ತಡ", "englishLabel": "Heavy tightness", "value": "Heavy tightness"},
                {"label": "ಚುಚ್ಚುವಂತಹ ನೋವು", "englishLabel": "Sharp pricking", "value": "Sharp pricking"},
                {"label": "ಉರಿ ಮತ್ತು ಎದೆಯುರಿ", "englishLabel": "Burning sensation", "value": "Burning"}
            ]
        },
        "Punjabi": {
            "question": "ਇਹ ਦਰਦ ਕਿਹੋ ਜਿਹਾ ਮਹਿਸੂਸ ਹੁੰਦਾ ਹੈ? ਭਾਰਾਪਣ, ਸੂਈ ਵਰਗਾ ਚੁੱਭਣਾ, ਜਾਂ ਸੜਨ ਵਰਗਾ?",
            "english": "How would you describe the pain? Heavy tightness, sharp stabbing, burning, or squeezing?",
            "audio": "ਇਹ ਦਰਦ ਕਿਹੋ ਜਿਹਾ ਮਹਿਸੂਸ ਹੁੰਦਾ ਹੈ?",
            "options": [
                {"label": "ਭਾਰਾਪਣ ਅਤੇ ਦਬਾਅ", "englishLabel": "Heavy tightness", "value": "Heavy tightness"},
                {"label": "ਸੂਈ ਵਰਗਾ ਚੁੱਭਣਾ", "englishLabel": "Sharp pricking", "value": "Sharp pricking"},
                {"label": "ਸੜਨ ਅਤੇ ਜਲਣ", "englishLabel": "Burning sensation", "value": "Burning"}
            ]
        },
        "English": {
            "question": "How would you describe the pain? Heavy tightness, sharp stabbing, burning, or squeezing?",
            "english": "How would you describe the pain? Heavy tightness, sharp stabbing, burning, or squeezing?",
            "audio": "How would you describe the pain?",
            "options": [
                {"label": "Heavy tightness", "englishLabel": "Heavy tightness", "value": "Heavy tightness"},
                {"label": "Sharp stabbing", "englishLabel": "Sharp stabbing", "value": "Sharp pricking"},
                {"label": "Burning sensation", "englishLabel": "Burning sensation", "value": "Burning"}
            ]
        }
    },
    "SEVERITY": {
        "Hindi": {
            "question": "1 से 10 के पैमाने पर आप दर्द को कितना गंभीर मानेंगे? (जहां 1 बहुत हल्का है और 10 असहनीय दर्द है)",
            "english": "On a scale of 1 to 10, how severe is the pain? (1 is very mild, 10 is unbearable)",
            "audio": "1 से 10 के पैमाने पर दर्द कितना गंभीर है?",
            "options": [
                {"label": "हल्का दर्द (1-3)", "englishLabel": "Mild (1-3)", "value": "Mild"},
                {"label": "मध्यम दर्द (4-6)", "englishLabel": "Moderate (4-6)", "value": "Moderate"},
                {"label": "असहनीय दर्द (7-10)", "englishLabel": "Severe (7-10)", "value": "Severe"}
            ]
        },
        "Tamil": {
            "question": "1 முதல் 10 வரையிலான அளவில் வலி எவ்வளவு தீவிரமாக உள்ளது? (1 லேசானது, 10 தாங்க முடியாதது)",
            "english": "On a scale of 1 to 10, how severe is the pain? (1 is very mild, 10 is unbearable)",
            "audio": "வலி எவ்வளவு தீவிரமாக உள்ளது?",
            "options": [
                {"label": "லேசான வலி (1-3)", "englishLabel": "Mild (1-3)", "value": "Mild"},
                {"label": "நடுத்தர வலி (4-6)", "englishLabel": "Moderate (4-6)", "value": "Moderate"},
                {"label": "கடுமையான வலி (7-10)", "englishLabel": "Severe (7-10)", "value": "Severe"}
            ]
        },
        "Telugu": {
            "question": "1 నుండి 10 స్కేలుపై నొప్పి తీవ్రత ఎంత ఉంది? (1 చాలా తక్కువ, 10 భరించలేని నొప్పి)",
            "english": "On a scale of 1 to 10, how severe is the pain? (1 is very mild, 10 is unbearable)",
            "audio": "నొప్పి తీవ్రత ఎంత ఉంది?",
            "options": [
                {"label": "తక్కువ నొప్పి (1-3)", "englishLabel": "Mild (1-3)", "value": "Mild"},
                {"label": "మధ్యస్థ నొప్పి (4-6)", "englishLabel": "Moderate (4-6)", "value": "Moderate"},
                {"label": "తీవ్రమైన నొప్పి (7-10)", "englishLabel": "Severe (7-10)", "value": "Severe"}
            ]
        },
        "Marathi": {
            "question": "१ ते १० च्या प्रमाणात दुखणे किती तीव्र आहे? (१ खूप कमी, १० असह्य दुखणे)",
            "english": "On a scale of 1 to 10, how severe is the pain? (1 is very mild, 10 is unbearable)",
            "audio": "दुखणे किती तीव्र आहे?",
            "options": [
                {"label": "कमी दुखणे (१-३)", "englishLabel": "Mild (1-3)", "value": "Mild"},
                {"label": "मध्यम दुखणे (४-६)", "englishLabel": "Moderate (4-6)", "value": "Moderate"},
                {"label": "तीव्र / असह्य (७-१०)", "englishLabel": "Severe (7-10)", "value": "Severe"}
            ]
        },
        "Bengali": {
            "question": "১ থেকে ১০ এর স্কেলে ব্যথা কতটা তীব্র? (১ খুব মৃদু, ১০ অসহ্য ব্যথা)",
            "english": "On a scale of 1 to 10, how severe is the pain? (1 is very mild, 10 is unbearable)",
            "audio": "ব্যথা কতটা তীব্র?",
            "options": [
                {"label": "মৃদু ব্যথা (১-৩)", "englishLabel": "Mild (1-3)", "value": "Mild"},
                {"label": "মাঝারি ব্যথা (৪-৬)", "englishLabel": "Moderate (4-6)", "value": "Moderate"},
                {"label": "তীব্র/অসহ্য ব্যথা (৭-১০)", "englishLabel": "Severe (7-10)", "value": "Severe"}
            ]
        },
        "Gujarati": {
            "question": "૧ થી ૧૦ ના સ્કેલ પર દુખાવાની તીવ્રતા કેટલી છે? (૧ હળવો, ૧૦ અસહ્ય દુખાવો)",
            "english": "On a scale of 1 to 10, how severe is the pain? (1 is very mild, 10 is unbearable)",
            "audio": "દુખાવાની તીવ્રતા કેટલી છે?",
            "options": [
                {"label": "હળવો દુખાવો (૧-૩)", "englishLabel": "Mild (1-3)", "value": "Mild"},
                {"label": "સાધારણ દુખાવો (૪-૬)", "englishLabel": "Moderate (4-6)", "value": "Moderate"},
                {"label": "અસહ્ય દુખાવો (૭-૧૦)", "englishLabel": "Severe (7-10)", "value": "Severe"}
            ]
        },
        "Kannada": {
            "question": "೧ ರಿಂದ ೧೦ ರ ಅಳತೆಯಲ್ಲಿ ನೋವಿನ ತೀವ್ರತೆ ಎಷ್ಟಿದೆ? (೧ ಕಡಿಮೆ, ೧೦ ತಡೆಯಲಾರದಷ್ಟು ನೋವು)",
            "english": "On a scale of 1 to 10, how severe is the pain? (1 is very mild, 10 is unbearable)",
            "audio": "ನೋವಿನ ತೀವ್ರತೆ ಎಷ್ಟಿದೆ?",
            "options": [
                {"label": "ಕಡಿಮೆ ನೋವು (೧-೩)", "englishLabel": "Mild (1-3)", "value": "Mild"},
                {"label": "ಮಧ್ಯಮ ನೋವು (೪-೬)", "englishLabel": "Moderate (4-6)", "value": "Moderate"},
                {"label": "ತೀವ್ರ ನೋವು (೭-೧೦)", "englishLabel": "Severe (7-10)", "value": "Severe"}
            ]
        },
        "Punjabi": {
            "question": "੧ ਤੋਂ ੧੦ ਦੇ ਪੈਮਾਨੇ 'ਤੇ ਦਰਦ ਕਿੰਨਾ ਤੇਜ਼ ਹੈ? (੧ ਬਹੁਤ ਘੱਟ, ੧੦ ਅਸਹਿਣਯੋਗ ਦਰਦ)",
            "english": "On a scale of 1 to 10, how severe is the pain? (1 is very mild, 10 is unbearable)",
            "audio": "ਦਰਦ ਕਿੰਨਾ ਤੇਜ਼ ਹੈ?",
            "options": [
                {"label": "ਹਲਕਾ ਦਰਦ (੧-੩)", "englishLabel": "Mild (1-3)", "value": "Mild"},
                {"label": "ਦਰਮਿਆਨਾ ਦਰਦ (੪-੬)", "englishLabel": "Moderate (4-6)", "value": "Moderate"},
                {"label": "ਬਹੁਤ ਤੇਜ਼ ਦਰਦ (੭-੧੦)", "englishLabel": "Severe (7-10)", "value": "Severe"}
            ]
        },
        "English": {
            "question": "On a scale of 1 to 10, how severe is the pain? (1 is very mild, 10 is unbearable)",
            "english": "On a scale of 1 to 10, how severe is the pain? (1 is very mild, 10 is unbearable)",
            "audio": "How severe is the pain on scale 1 to 10?",
            "options": [
                {"label": "Mild (1-3)", "englishLabel": "Mild (1-3)", "value": "Mild"},
                {"label": "Moderate (4-6)", "englishLabel": "Moderate (4-6)", "value": "Moderate"},
                {"label": "Severe (7-10)", "englishLabel": "Severe (7-10)", "value": "Severe"}
            ]
        }
    },
    "RADIATION": {
        "Hindi": {
            "question": "क्या यह दर्द आपके बाएं हाथ, जबड़े, कंधे या पीठ की तरफ भी फैलता है?",
            "english": "Does the pain spread to your left arm, jaw, shoulder, or back?",
            "audio": "क्या यह दर्द हाथ या जबड़े की तरफ फैलता है?",
            "options": [
                {"label": "नहीं, फैलता नहीं है", "englishLabel": "No spread", "value": "None"},
                {"label": "हाँ, बाएं हाथ की तरफ", "englishLabel": "Yes, to left arm", "value": "Left arm"},
                {"label": "हाँ, पीठ और जबड़े की तरफ", "englishLabel": "Yes, to back/jaw", "value": "Back and jaw"}
            ]
        },
        "Tamil": {
            "question": "இந்த வலி உங்கள் இடது கை, தாடை, தோள்பட்டை அல்லது முதுகுக்கு பரவுகிறதா?",
            "english": "Does the pain spread to your left arm, jaw, shoulder, or back?",
            "audio": "இந்த வலி கை அல்லது முதுகுக்கு பரவுகிறதா?",
            "options": [
                {"label": "இல்லை, பரவவில்லை", "englishLabel": "No spread", "value": "None"},
                {"label": "ஆம், இடது கைக்கு பரவுகிறது", "englishLabel": "Yes, to left arm", "value": "Left arm"},
                {"label": "ஆம், முதுகு அல்லது தாடைக்கு", "englishLabel": "Yes, to back/jaw", "value": "Back and jaw"}
            ]
        },
        "Telugu": {
            "question": "ఈ నొప్పి మీ ఎడమ చేయి, దవడ, భుజం లేదా వెనుక భాగానికి పాకుతుందా?",
            "english": "Does the pain spread to your left arm, jaw, shoulder, or back?",
            "audio": "ఈ నొప్పి చేయి లేదా దవడకు పాకుతుందా?",
            "options": [
                {"label": "లేదు, పాకడం లేదు", "englishLabel": "No spread", "value": "None"},
                {"label": "అవును, ఎడమ చేతికి", "englishLabel": "Yes, to left arm", "value": "Left arm"},
                {"label": "అవును, వెన్ను లేదా దవడకు", "englishLabel": "Yes, to back/jaw", "value": "Back and jaw"}
            ]
        },
        "Marathi": {
            "question": "हा त्रास तुमच्या डाव्या हाताकडे, जबड्याकडे, खांद्याकडे किंवा पाठीत पसरतो का?",
            "english": "Does the pain spread to your left arm, jaw, shoulder, or back?",
            "audio": "हा त्रास डाव्या हाताकडे किंवा पाठीत पसरतो का?",
            "options": [
                {"label": "नाही, पसरत नाही", "englishLabel": "No spread", "value": "None"},
                {"label": "होय, डाव्या हाताकडे", "englishLabel": "Yes, to left arm", "value": "Left arm"},
                {"label": "होय, पाठ किंवा जबड्याकडे", "englishLabel": "Yes, to back/jaw", "value": "Back and jaw"}
            ]
        },
        "Bengali": {
            "question": "এই ব্যথা কি আপনার বাঁ হাত, চোয়াল, কাঁধ বা পিঠের দিকে ছড়ায়?",
            "english": "Does the pain spread to your left arm, jaw, shoulder, or back?",
            "audio": "এই ব্যথা কি হাত বা পিঠের দিকে ছড়ায়?",
            "options": [
                {"label": "না, ছড়ায় না", "englishLabel": "No spread", "value": "None"},
                {"label": "হ্যাঁ, বাঁ হাতের দিকে", "englishLabel": "Yes, to left arm", "value": "Left arm"},
                {"label": "হ্যাঁ, পিঠ বা চোয়ালের দিকে", "englishLabel": "Yes, to back/jaw", "value": "Back and jaw"}
            ]
        },
        "Gujarati": {
            "question": "શું આ દુખાવો તમારા ડાબા હાથ, જડબા, ખભા કે પીઠ તરફ ફેલાય છે?",
            "english": "Does the pain spread to your left arm, jaw, shoulder, or back?",
            "audio": "શું આ દુખાવો હાથ કે જડબા તરફ ફેલાય છે?",
            "options": [
                {"label": "ના, ફેલાતો નથી", "englishLabel": "No spread", "value": "None"},
                {"label": "હા, ડાબા હાથ તરફ", "englishLabel": "Yes, to left arm", "value": "Left arm"},
                {"label": "હા, પીઠ અથવા જડબા તરફ", "englishLabel": "Yes, to back/jaw", "value": "Back and jaw"}
            ]
        },
        "Kannada": {
            "question": "ಈ ನೋವು ನಿಮ್ಮ ಎಡಗೈ, ದವಡೆ, ಹೆಗಲು ಅಥವಾ ಬೆನ್ನಿಗೆ ಹರಡುತ್ತದೆಯೇ?",
            "english": "Does the pain spread to your left arm, jaw, shoulder, or back?",
            "audio": "ಈ ನೋವು ಕೈ ಅಥವಾ ಬೆನ್ನಿಗೆ ಹರಡುತ್ತದೆಯೇ?",
            "options": [
                {"label": "ಇಲ್ಲ, ಹರಡುವುದಿಲ್ಲ", "englishLabel": "No spread", "value": "None"},
                {"label": "ಹೌದು, ಎಡಗೈಗೆ ಹರಡುತ್ತದೆ", "englishLabel": "Yes, to left arm", "value": "Left arm"},
                {"label": "ಹೌದು, ಬೆನ್ನು ಅಥವಾ ದವಡೆಗೆ", "englishLabel": "Yes, to back/jaw", "value": "Back and jaw"}
            ]
        },
        "Punjabi": {
            "question": "ਕੀ ਇਹ ਦਰਦ ਤੁਹਾਡੀ ਖੱਬੀ ਬਾਂਹ, ਜਬਾੜੇ, ਮੋਢੇ ਜਾਂ ਪਿੱਠ ਵੱਲ ਫੈਲਦਾ ਹੈ?",
            "english": "Does the pain spread to your left arm, jaw, shoulder, or back?",
            "audio": "ਕੀ ਇਹ ਦਰਦ ਬਾਂਹ ਜਾਂ ਜਬਾੜੇ ਵੱਲ ਫੈਲਦਾ ਹੈ?",
            "options": [
                {"label": "ਨਹੀਂ, ਨਹੀਂ ਫੈਲਦਾ", "englishLabel": "No spread", "value": "None"},
                {"label": "ਹਾਂ, ਖੱਬੀ ਬਾਂਹ ਵੱਲ", "englishLabel": "Yes, to left arm", "value": "Left arm"},
                {"label": "ਹਾਂ, ਪਿੱਠ ਜਾਂ ਜਬਾੜੇ ਵੱਲ", "englishLabel": "Yes, to back/jaw", "value": "Back and jaw"}
            ]
        },
        "English": {
            "question": "Does the pain spread to your left arm, jaw, shoulder, or back?",
            "english": "Does the pain spread to your left arm, jaw, shoulder, or back?",
            "audio": "Does the pain spread to arm, jaw, or back?",
            "options": [
                {"label": "No, does not spread", "englishLabel": "No spread", "value": "None"},
                {"label": "Yes, to left arm", "englishLabel": "Yes, to left arm", "value": "Left arm"},
                {"label": "Yes, to back or jaw", "englishLabel": "Yes, to back/jaw", "value": "Back and jaw"}
            ]
        }
    },
    "ASSOCIATED_SYMPTOMS": {
        "Hindi": {
            "question": "क्या आपको दर्द के साथ अत्यधिक पसीना, उल्टी, घबराहट या सांस फूलने जैसी तकलीफ हो रही है?",
            "english": "Are you experiencing other symptoms like sweating, nausea, palpitations, or shortness of breath?",
            "audio": "क्या आपको पसीना, घबराहट या उल्टी जैसी तकलीफ है?",
            "options": [
                {"label": "नहीं, और कोई लक्षण नहीं है", "englishLabel": "No other symptoms", "value": "None"},
                {"label": "हाँ, पसीना और घबराहट है", "englishLabel": "Sweating & anxiety", "value": "Sweating and palpitations"},
                {"label": "हाँ, सांस फूल रही है", "englishLabel": "Shortness of breath", "value": "Shortness of breath"}
            ]
        },
        "Tamil": {
            "question": "வலியுடன் அதிக வியர்வை, குமட்டல், வாந்தி, படபடப்பு அல்லது மயக்கம் உள்ளதா?",
            "english": "Are you experiencing other symptoms like sweating, nausea, palpitations, or shortness of breath?",
            "audio": "வலியுடன் அதிக வியர்வை அல்லது படபடப்பு உள்ளதா?",
            "options": [
                {"label": "வேறு அறிகுறிகள் இல்லை", "englishLabel": "No other symptoms", "value": "None"},
                {"label": "ஆம், வியர்வை மற்றும் படபடப்பு", "englishLabel": "Sweating & anxiety", "value": "Sweating and palpitations"},
                {"label": "ஆம், மூச்சுத் திணறல் உள்ளது", "englishLabel": "Shortness of breath", "value": "Shortness of breath"}
            ]
        },
        "Telugu": {
            "question": "నొప్పితో పాటు విపరీతమైన చెమట, వాంతి, గుండెదడ లేదా ఆయాసం ఉందా?",
            "english": "Are you experiencing other symptoms like sweating, nausea, palpitations, or shortness of breath?",
            "audio": "నొప్పితో పాటు చెమట లేదా గుండెదడ ఉందా?",
            "options": [
                {"label": "ఇతర లక్షణాలు లేవు", "englishLabel": "No other symptoms", "value": "None"},
                {"label": "అవును, చెమట మరియు దడ", "englishLabel": "Sweating & anxiety", "value": "Sweating and palpitations"},
                {"label": "అవును, ఆయాసం ఉంది", "englishLabel": "Shortness of breath", "value": "Shortness of breath"}
            ]
        },
        "Marathi": {
            "question": "त्रासासोबत खूप घाम येणे, मळमळ, उलटी, छातीत धडधडणे किंवा धाप लागते का?",
            "english": "Are you experiencing other symptoms like sweating, nausea, palpitations, or shortness of breath?",
            "audio": "त्रासासोबत खूप घाम किंवा धाप लागते का?",
            "options": [
                {"label": "इतर कोणतीही लक्षणे नाहीत", "englishLabel": "No other symptoms", "value": "None"},
                {"label": "होय, घाम व धडधड", "englishLabel": "Sweating & anxiety", "value": "Sweating and palpitations"},
                {"label": "होय, धाप लागत आहे", "englishLabel": "Shortness of breath", "value": "Shortness of breath"}
            ]
        },
        "Bengali": {
            "question": "ব্যথার সাথে কি অতিরিক্ত ঘাম, বমি ভাব, বুক ধড়ফড় বা শ্বাসকষ্ট হচ্ছে?",
            "english": "Are you experiencing other symptoms like sweating, nausea, palpitations, or shortness of breath?",
            "audio": "ব্যথার সাথে কি ঘাম বা শ্বাসকষ্ট হচ্ছে?",
            "options": [
                {"label": "অন্য কোনো উপসর্গ নেই", "englishLabel": "No other symptoms", "value": "None"},
                {"label": "হ্যাঁ, ঘাম ও বুক ধড়ফড়", "englishLabel": "Sweating & anxiety", "value": "Sweating and palpitations"},
                {"label": "হ্যাঁ, শ্বাসকষ্ট হচ্ছে", "englishLabel": "Shortness of breath", "value": "Shortness of breath"}
            ]
        },
        "Gujarati": {
            "question": "દુખાવા સાથે પુષ્કળ પરસેવો, ઉલ્ટી, ગભરામણ કે શ્વાસ ચડે છે?",
            "english": "Are you experiencing other symptoms like sweating, nausea, palpitations, or shortness of breath?",
            "audio": "દુખાવા સાથે પરસેવો કે ગભરામણ થાય છે?",
            "options": [
                {"label": "અન્ય કોઈ લક્ષણ નથી", "englishLabel": "No other symptoms", "value": "None"},
                {"label": "હા, પરસેવો અને ગભરામણ", "englishLabel": "Sweating & anxiety", "value": "Sweating and palpitations"},
                {"label": "હા, શ્વાસ ચડે છે", "englishLabel": "Shortness of breath", "value": "Shortness of breath"}
            ]
        },
        "Kannada": {
            "question": "ನೋವಿನೊಂದಿಗೆ ಅತಿಯಾದ ಬೆವರು, ವಾಂತಿ, ಎದೆಬಡಿತ ಅಥವಾ ಉಸಿರಾಟದ ತೊಂದರೆ ಇದೆಯೇ?",
            "english": "Are you experiencing other symptoms like sweating, nausea, palpitations, or shortness of breath?",
            "audio": "ನೋವಿನೊಂದಿಗೆ ಬೆವರು ಅಥವಾ ಉಸಿರಾಟದ ತೊಂದರೆ ಇದೆಯೇ?",
            "options": [
                {"label": "ಬೇರೆ ಲಕ್ಷಣಗಳಿಲ್ಲ", "englishLabel": "No other symptoms", "value": "None"},
                {"label": "ಹೌದು, ಬೆವರು ಮತ್ತು ಎದೆಬಡಿತ", "englishLabel": "Sweating & anxiety", "value": "Sweating and palpitations"},
                {"label": "ಹೌದು, ಉಸಿರಾಟದ ತೊಂದರೆ", "englishLabel": "Shortness of breath", "value": "Shortness of breath"}
            ]
        },
        "Punjabi": {
            "question": "ਦਰਦ ਦੇ ਨਾਲ ਬਹੁਤ ਮੁੜ੍ਹਕਾ, ਉਲਟੀ, ਘਬਰਾਹਟ ਜਾਂ ਸਾਹ ਚੜ੍ਹ ਰਿਹਾ ਹੈ?",
            "english": "Are you experiencing other symptoms like sweating, nausea, palpitations, or shortness of breath?",
            "audio": "ਦਰਦ ਦੇ ਨਾਲ ਮੁੜ੍ਹਕਾ ਜਾਂ ਘਬਰਾਹਟ ਹੈ?",
            "options": [
                {"label": "ਹੋਰ ਕੋਈ ਲੱਛਣ ਨਹੀਂ", "englishLabel": "No other symptoms", "value": "None"},
                {"label": "ਹਾਂ, ਮੁੜ੍ਹਕਾ ਅਤੇ ਘਬਰਾਹਟ", "englishLabel": "Sweating & anxiety", "value": "Sweating and palpitations"},
                {"label": "ਹਾਂ, ਸਾਹ ਚੜ੍ਹ ਰਿਹਾ ਹੈ", "englishLabel": "Shortness of breath", "value": "Shortness of breath"}
            ]
        },
        "English": {
            "question": "Are you experiencing other symptoms like sweating, nausea, vomiting, palpitations, or shortness of breath?",
            "english": "Are you experiencing other symptoms like sweating, nausea, vomiting, palpitations, or shortness of breath?",
            "audio": "Are you experiencing other symptoms?",
            "options": [
                {"label": "No other symptoms", "englishLabel": "No other symptoms", "value": "None"},
                {"label": "Yes, sweating and anxiety", "englishLabel": "Sweating & anxiety", "value": "Sweating and palpitations"},
                {"label": "Yes, shortness of breath", "englishLabel": "Shortness of breath", "value": "Shortness of breath"}
            ]
        }
    },
    "PAST_HISTORY": {
        "Hindi": {
            "question": "क्या आपको पहले से ब्लड प्रेशर (BP), शुगर (डायबिटीज), दमा या थायरॉइड की बीमारी है? और क्या आप कोई नियमित दवा लेते हैं?",
            "english": "Do you have a history of Hypertension (BP), Diabetes (Sugar), Asthma, or Thyroid? What daily medications do you take?",
            "audio": "क्या आपको पहले से ब्लड प्रेशर, शुगर या दमा की बीमारी है?",
            "options": [
                {"label": "कोई पुरानी बीमारी नहीं है", "englishLabel": "No prior conditions", "value": "None"},
                {"label": "हाई ब्लड प्रेशर (BP) है", "englishLabel": "Hypertension", "value": "Hypertension"},
                {"label": "शुगर (डायबिटीज) है", "englishLabel": "Diabetes/Sugar", "value": "Diabetes"},
                {"label": "BP और शुगर दोनों हैं", "englishLabel": "Both BP & Sugar", "value": "Hypertension and Diabetes"}
            ]
        },
        "Tamil": {
            "question": "உங்களுக்கு இதற்கு முன் சர்க்கரை நோய் (Sugar), ரத்த அழுத்தம் (BP), ஆஸ்துமா உள்ளதா? வழக்கமாக எடுக்கும் மருந்துகள் எவை?",
            "english": "Do you have a history of Hypertension (BP), Diabetes (Sugar), Asthma, or Thyroid? What daily medications do you take?",
            "audio": "உங்களுக்கு சர்க்கரை நோய் அல்லது ரத்த அழுத்தம் உள்ளதா?",
            "options": [
                {"label": "பழைய நோய் எதுவும் இல்லை", "englishLabel": "No prior conditions", "value": "None"},
                {"label": "ரத்த அழுத்தம் (BP) உள்ளது", "englishLabel": "Hypertension", "value": "Hypertension"},
                {"label": "சர்க்கரை நோய் (Sugar) உள்ளது", "englishLabel": "Diabetes/Sugar", "value": "Diabetes"},
                {"label": "BP மற்றும் சுகர் இரண்டும் உள்ளது", "englishLabel": "Both BP & Sugar", "value": "Hypertension and Diabetes"}
            ]
        },
        "Telugu": {
            "question": "మీకు గతంలో బీపీ (BP), షుగర్ (Diabetes), ఆస్తమా లేదా థైరాయిడ్ సమస్యలు ఉన్నాయా? ఏవైనా మందులు వాడుతున్నారా?",
            "english": "Do you have a history of Hypertension (BP), Diabetes (Sugar), Asthma, or Thyroid? What daily medications do you take?",
            "audio": "మీకు బీపీ లేదా షుగర్ సమస్యలు ఉన్నాయా?",
            "options": [
                {"label": "పాత జబ్బులు ఏవీ లేవు", "englishLabel": "No prior conditions", "value": "None"},
                {"label": "బీపీ (BP) ఉంది", "englishLabel": "Hypertension", "value": "Hypertension"},
                {"label": "షుగర్ (Diabetes) ఉంది", "englishLabel": "Diabetes/Sugar", "value": "Diabetes"},
                {"label": "బీపీ మరియు షుగర్ రెండూ ఉన్నాయి", "englishLabel": "Both BP & Sugar", "value": "Hypertension and Diabetes"}
            ]
        },
        "Marathi": {
            "question": "तुम्हाला आधीपासून बीपी (BP), शुगर (Diabetes), दमा किंवा थायरॉईडचा त्रास आहे का? नियमित औषधे घेता का?",
            "english": "Do you have a history of Hypertension (BP), Diabetes (Sugar), Asthma, or Thyroid? What daily medications do you take?",
            "audio": "तुम्हाला बीपी किंवा शुगरचा त्रास आहे का?",
            "options": [
                {"label": "कोणताही जुना आजार नाही", "englishLabel": "No prior conditions", "value": "None"},
                {"label": "हाय ब्लड प्रेशर (BP) आहे", "englishLabel": "Hypertension", "value": "Hypertension"},
                {"label": "शुगर / मधुमेह आहे", "englishLabel": "Diabetes/Sugar", "value": "Diabetes"},
                {"label": "BP आणि शुगर दोन्ही आहेत", "englishLabel": "Both BP & Sugar", "value": "Hypertension and Diabetes"}
            ]
        },
        "Bengali": {
            "question": "আপনার কি আগে থেকেই সুগার (Diabetes), উচ্চ রক্তচাপ (BP), হাঁপানি বা থাইরয়েড আছে? নিয়মিত কোনো ওষুধ খান?",
            "english": "Do you have a history of Hypertension (BP), Diabetes (Sugar), Asthma, or Thyroid? What daily medications do you take?",
            "audio": "আপনার কি সুগার বা উচ্চ রক্তচাপ আছে?",
            "options": [
                {"label": "আগের কোনো রোগ নেই", "englishLabel": "No prior conditions", "value": "None"},
                {"label": "উচ্চ রক্তচাপ (BP) আছে", "englishLabel": "Hypertension", "value": "Hypertension"},
                {"label": "সুগার / ডায়াবেটিস আছে", "englishLabel": "Diabetes/Sugar", "value": "Diabetes"},
                {"label": "BP ও সুগার দুটোই আছে", "englishLabel": "Both BP & Sugar", "value": "Hypertension and Diabetes"}
            ]
        },
        "Gujarati": {
            "question": "શું તમને પહેલાથી બ્લડ પ્રેશર (BP), ડાયાબિટીસ, દમ કે થાયરોઇડ છે? નિયમિત કઈ દવાઓ લો છો?",
            "english": "Do you have a history of Hypertension (BP), Diabetes (Sugar), Asthma, or Thyroid? What daily medications do you take?",
            "audio": "શું તમને બ્લડ પ્રેશર કે ડાયાબિટીસ છે?",
            "options": [
                {"label": "કોઈ જૂની બીમારી નથી", "englishLabel": "No prior conditions", "value": "None"},
                {"label": "હાઈ બ્લડ પ્રેશર (BP) છે", "englishLabel": "Hypertension", "value": "Hypertension"},
                {"label": "ડાયાબિટીસ / સુગર છે", "englishLabel": "Diabetes/Sugar", "value": "Diabetes"},
                {"label": "BP અને સુગર બંને છે", "englishLabel": "Both BP & Sugar", "value": "Hypertension and Diabetes"}
            ]
        },
        "Kannada": {
            "question": "ನಿಮಗೆ ಮೊದಲಿನಿಂದಲೂ ರಕ್ತದೊತ್ತಡ (BP), ಮಧುಮೇಹ (Sugar), ಉಬ್ಬಸ ಇದೆಯೇ? ನಿಯಮಿತವಾಗಿ ಯಾವ ಔಷಧಿ ತೆಗೆದುಕೊಳ್ಳುತ್ತೀರಿ?",
            "english": "Do you have a history of Hypertension (BP), Diabetes (Sugar), Asthma, or Thyroid? What daily medications do you take?",
            "audio": "ನಿಮಗೆ ರಕ್ತದೊತ್ತಡ ಅಥವಾ ಮಧುಮೇಹದ ಸಮಸ್ಯೆ ಇದೆಯೇ?",
            "options": [
                {"label": "ಹಳೆಯ ಕಾಯಿಲೆಗಳಿಲ್ಲ", "englishLabel": "No prior conditions", "value": "None"},
                {"label": "ರಕ್ತದೊತ್ತಡ (BP) ಇದೆ", "englishLabel": "Hypertension", "value": "Hypertension"},
                {"label": "ಮಧುಮೇಹ (Sugar) ಇದೆ", "englishLabel": "Diabetes/Sugar", "value": "Diabetes"},
                {"label": "BP ಮತ್ತು ಶುಗರ್ ಎರಡೂ ಇವೆ", "englishLabel": "Both BP & Sugar", "value": "Hypertension and Diabetes"}
            ]
        },
        "Punjabi": {
            "question": "ਕੀ ਤੁਹਾਨੂੰ ਪਹਿਲਾਂ ਤੋਂ ਬੀਪੀ (BP), ਸ਼ੂਗਰ, ਦਮਾ ਜਾਂ ਥਾਇਰਾਇਡ ਹੈ? ਕੀ ਕੋਈ ਦਵਾਈ ਲੈਂਦੇ ਹੋ?",
            "english": "Do you have a history of Hypertension (BP), Diabetes (Sugar), Asthma, or Thyroid? What daily medications do you take?",
            "audio": "ਕੀ ਤੁਹਾਨੂੰ ਪਹਿਲਾਂ ਤੋਂ ਬੀਪੀ ਜਾਂ ਸ਼ੂਗਰ ਹੈ?",
            "options": [
                {"label": "ਕੋਈ ਪੁਰਾਣੀ ਬਿਮਾਰੀ ਨਹੀਂ", "englishLabel": "No prior conditions", "value": "None"},
                {"label": "ਹਾਈ ਬੀਪੀ (BP) ਹੈ", "englishLabel": "Hypertension", "value": "Hypertension"},
                {"label": "ਸ਼ੂਗਰ (Diabetes) ਹੈ", "englishLabel": "Diabetes/Sugar", "value": "Diabetes"},
                {"label": "BP ਅਤੇ ਸ਼ੂਗਰ ਦੋਵੇਂ ਹਨ", "englishLabel": "Both BP & Sugar", "value": "Hypertension and Diabetes"}
            ]
        },
        "English": {
            "question": "Do you have a history of Hypertension (BP), Diabetes (Sugar), Asthma, or Heart disease? What daily medications are you currently taking?",
            "english": "Do you have a history of Hypertension (BP), Diabetes (Sugar), Asthma, or Heart disease? What daily medications are you currently taking?",
            "audio": "Do you have past medical conditions like BP or Diabetes?",
            "options": [
                {"label": "No prior chronic illnesses", "englishLabel": "No prior conditions", "value": "None"},
                {"label": "Hypertension (High BP)", "englishLabel": "Hypertension", "value": "Hypertension"},
                {"label": "Type 2 Diabetes", "englishLabel": "Diabetes", "value": "Diabetes"},
                {"label": "Both BP and Diabetes", "englishLabel": "Both BP & Sugar", "value": "Hypertension and Diabetes"}
            ]
        }
    },
    "ALLERGIES": {
        "Hindi": {
            "question": "क्या आपको किसी विशेष दवा, पेनिसिलिन, इंजेक्शन या खाद्य पदार्थ से कोई एलर्जी है?",
            "english": "Do you have any drug, injection, or food allergies?",
            "audio": "क्या आपको किसी दवा या इंजेक्शन से एलर्जी है?",
            "options": [
                {"label": "कोई एलर्जी नहीं है", "englishLabel": "No allergies", "value": "None"},
                {"label": "हाँ, पेनिसिलिन से", "englishLabel": "Yes, Penicillin", "value": "Penicillin"},
                {"label": "हाँ, सल्फा दवाओं से", "englishLabel": "Yes, Sulfa drugs", "value": "Sulfa"}
            ]
        },
        "Tamil": {
            "question": "உங்களுக்கு பென்சிலின், ஊசி மருந்துகள் அல்லது உணவுகளால் ஏதேனும் அலர்ஜி (ஒவ்வாமை) உள்ளதா?",
            "english": "Do you have any drug, injection, or food allergies?",
            "audio": "உங்களுக்கு ஏதேனும் அலர்ஜி உள்ளதா?",
            "options": [
                {"label": "எந்த அலர்ஜியும் இல்லை", "englishLabel": "No allergies", "value": "None"},
                {"label": "ஆம், பென்சிலின் அலர்ஜி", "englishLabel": "Yes, Penicillin", "value": "Penicillin"},
                {"label": "ஆம், சல்ஃபா மருந்துகள்", "englishLabel": "Yes, Sulfa drugs", "value": "Sulfa"}
            ]
        },
        "Telugu": {
            "question": "మీకు పెన్సిలిన్, ఇంజెక్షన్లు లేదా ఆహార పదార్థాల వల్ల ఏదైనా అలర్జీ ఉందా?",
            "english": "Do you have any drug, injection, or food allergies?",
            "audio": "మీకు ఏదైనా మందు అలర్జీ ఉందా?",
            "options": [
                {"label": "ఎలాంటి అలర్జీ లేదు", "englishLabel": "No allergies", "value": "None"},
                {"label": "అవును, పెన్సిలిన్ అలర్జీ", "englishLabel": "Yes, Penicillin", "value": "Penicillin"},
                {"label": "అవును, సల్ఫా మందులు", "englishLabel": "Yes, Sulfa drugs", "value": "Sulfa"}
            ]
        },
        "Marathi": {
            "question": "तुम्हाला पेनिसिलिन, इंजेक्शन किंवा एखाद्या पदार्थाची काही ऍलर्जी आहे का?",
            "english": "Do you have any drug, injection, or food allergies?",
            "audio": "तुम्हाला औषधांची काही ऍलर्जी आहे का?",
            "options": [
                {"label": "कोणतीही ऍलर्जी नाही", "englishLabel": "No allergies", "value": "None"},
                {"label": "होय, पेनिसिलिनची ऍलर्जी", "englishLabel": "Yes, Penicillin", "value": "Penicillin"},
                {"label": "होय, सल्फा औषधे", "englishLabel": "Yes, Sulfa drugs", "value": "Sulfa"}
            ]
        },
        "Bengali": {
            "question": "আপনার কি পেনিসিলিন, ইনজেকশন বা কোনো খাবারে অ্যালার্জি আছে?",
            "english": "Do you have any drug, injection, or food allergies?",
            "audio": "আপনার কি কোনো অ্যালার্জি আছে?",
            "options": [
                {"label": "কোনো অ্যালার্জি নেই", "englishLabel": "No allergies", "value": "None"},
                {"label": "হ্যাঁ, পেনিসিলিন অ্যালার্জি", "englishLabel": "Yes, Penicillin", "value": "Penicillin"},
                {"label": "হ্যাঁ, সালফা ওষুধে", "englishLabel": "Yes, Sulfa drugs", "value": "Sulfa"}
            ]
        },
        "Gujarati": {
            "question": "શું તમને પેનિસિલિન, ઇન્જેક્શન કે કોઈ ખોરાકથી કોઈ એલર્જી છે?",
            "english": "Do you have any drug, injection, or food allergies?",
            "audio": "શું તમને કોઈ એલર્જી છે?",
            "options": [
                {"label": "કોઈ એલર્જી નથી", "englishLabel": "No allergies", "value": "None"},
                {"label": "હા, પેનિસિલિન એલર્જી", "englishLabel": "Yes, Penicillin", "value": "Penicillin"},
                {"label": "હા, સલ્ફા દવાઓ", "englishLabel": "Yes, Sulfa drugs", "value": "Sulfa"}
            ]
        },
        "Kannada": {
            "question": "ನಿಮಗೆ ಪೆನ್ಸಿಲಿನ್, ಇಂಜೆಕ್ಷನ್ ಅಥವಾ ಯಾವುದೇ ಆಹಾರದಿಂದ ಅಲರ್ಜಿ ಇದೆಯೇ?",
            "english": "Do you have any drug, injection, or food allergies?",
            "audio": "ನಿಮಗೆ ಯಾವುದಾದರೂ ಅಲರ್ಜಿ ಇದೆಯೇ?",
            "options": [
                {"label": "ಯಾವುದೇ ಅಲರ್ಜಿ ಇಲ್ಲ", "englishLabel": "No allergies", "value": "None"},
                {"label": "ಹೌದು, ಪೆನ್ಸಿಲಿನ್ ಅಲರ್ಜಿ", "englishLabel": "Yes, Penicillin", "value": "Penicillin"},
                {"label": "ಹೌದು, ಸಲ್ಫಾ ಔಷಧಿಗಳು", "englishLabel": "Yes, Sulfa drugs", "value": "Sulfa"}
            ]
        },
        "Punjabi": {
            "question": "ਕੀ ਤੁਹਾਨੂੰ ਪੈਨਿਸਿਲਿਨ, ਟੀਕੇ ਜਾਂ ਕਿਸੇ ਖਾਣ-ਪੀਣ ਵਾਲੀ ਚੀਜ਼ ਤੋਂ ਐਲਰਜੀ ਹੈ?",
            "english": "Do you have any drug, injection, or food allergies?",
            "audio": "ਕੀ ਤੁਹਾਨੂੰ ਕਿਸੇ ਦਵਾਈ ਤੋਂ ਐਲਰਜੀ ਹੈ?",
            "options": [
                {"label": "ਕੋਈ ਐਲਰਜੀ ਨਹੀਂ", "englishLabel": "No allergies", "value": "None"},
                {"label": "ਹਾਂ, ਪੈਨਿਸਿਲਿਨ ਤੋਂ", "englishLabel": "Yes, Penicillin", "value": "Penicillin"},
                {"label": "ਹਾਂ, ਸਲਫਾ ਦਵਾਈਆਂ ਤੋਂ", "englishLabel": "Yes, Sulfa drugs", "value": "Sulfa"}
            ]
        },
        "English": {
            "question": "Do you have any known allergies to medicines (like Penicillin/Sulfa), injections, or foods?",
            "english": "Do you have any known allergies to medicines (like Penicillin/Sulfa), injections, or foods?",
            "audio": "Do you have any known allergies?",
            "options": [
                {"label": "No known allergies", "englishLabel": "No allergies", "value": "None"},
                {"label": "Yes, Penicillin allergy", "englishLabel": "Penicillin", "value": "Penicillin"},
                {"label": "Yes, Sulfa drugs", "englishLabel": "Sulfa", "value": "Sulfa"}
            ]
        }
    },
    "CONCLUDING_SUMMARY": {
        "Hindi": {
            "question": "धन्यवाद, आपकी जानकारी दर्ज कर ली गई है। कृपया आगे बढ़ने के लिए अगला बटन दबाएं।",
            "english": "Thank you, your clinical details have been recorded. Please press the proceed button.",
            "audio": "धन्यवाद, कृपया आगे बढ़ने के लिए अगला बटन दबाएं।"
        },
        "Tamil": {
            "question": "நன்றி, உங்கள் மருத்துவ விவரங்கள் பதிவு செய்யப்பட்டன. தொடர அடுத்த பொத்தானை அழுத்தவும்.",
            "english": "Thank you, your clinical details have been recorded. Please press the proceed button.",
            "audio": "நன்றி, தொடர அடுத்த பொத்தானை அழுத்தவும்."
        },
        "Telugu": {
            "question": "ధన్యవాదాలు, మీ వివరాలు నమోదయ్యాయి. దయచేసి ముందుకు సాగడానికి బటన్‌పై నొక్కండి.",
            "english": "Thank you, your clinical details have been recorded. Please press the proceed button.",
            "audio": "ధన్యవాదాలు, ముందుకు సాగడానికి బటన్‌పై నొక్కండి."
        },
        "Marathi": {
            "question": "धन्यवाद, तुमची वैद्यकीय माहिती नोंदवली गेली आहे. कृपया पुढे जाण्यासाठी बटण दाबा.",
            "english": "Thank you, your clinical details have been recorded. Please press the proceed button.",
            "audio": "धन्यवाद, कृपया पुढे जाण्यासाठी बटण दाबा."
        },
        "Bengali": {
            "question": "ধন্যবাদ, আপনার চিকিৎসার বিবরণ নথিভুক্ত হয়েছে। এগিয়ে যেতে অনুগ্রহ করে বোতামটি চাপুন।",
            "english": "Thank you, your clinical details have been recorded. Please press the proceed button.",
            "audio": "ধন্যবাদ, এগিয়ে যেতে বোতামটি চাপুন।"
        },
        "Gujarati": {
            "question": "આભાર, તમારી વિગતો નોંધાઈ ગઈ છે. આગળ વધવા માટે કૃપા કરીને બટન દબાવો.",
            "english": "Thank you, your clinical details have been recorded. Please press the proceed button.",
            "audio": "આભાર, આગળ વધવા માટે બટન દબાવો."
        },
        "Kannada": {
            "question": "ಧನ್ಯವಾದಗಳು, ನಿಮ್ಮ ವಿವರಗಳನ್ನು ದಾಖಲಿಸಲಾಗಿದೆ. ಮುಂದುವರಿಯಲು ದಯವಿಟ್ಟು ಬಟನ್ ಒತ್ತಿರಿ.",
            "english": "Thank you, your clinical details have been recorded. Please press the proceed button.",
            "audio": "ಧನ್ಯವಾದಗಳು, ಮುಂದುವರಿಯಲು ಬಟನ್ ಒತ್ತಿರಿ."
        },
        "Punjabi": {
            "question": "ਧੰਨਵਾਦ, ਤੁਹਾਡੇ ਵੇਰਵੇ ਦਰਜ ਕਰ ਲਏ ਗਏ ਹਨ। ਕਿਰਪਾ ਕਰਕੇ ਅੱਗੇ ਵਧਣ ਲਈ ਬਟਨ ਦਬਾਓ।",
            "english": "Thank you, your clinical details have been recorded. Please press the proceed button.",
            "audio": "ਧੰਨਵਾਦ, ਅੱਗੇ ਵਧਣ ਲਈ ਬਟਨ ਦਬਾਓ।"
        },
        "English": {
            "question": "Thank you, your details have been recorded. Please click the next button to proceed.",
            "english": "Thank you, your details have been recorded. Please click the next button to proceed.",
            "audio": "Thank you, please proceed."
        }
    },
    "PRAKRITI": {
        "Hindi": {
            "question": "आपको किस तरह का मौसम सबसे ज्यादा पसंद है? और आपकी नींद कैसी रहती है (गहरी या कच्ची)?",
            "english": "Which weather do you prefer? How is your sleep (deep or light)?",
            "audio": "आपकी नींद कैसी रहती है और मौसम पसंद?",
            "options": [
                {"label": "गहरी नींद, गर्म मौसम पसंद", "englishLabel": "Deep sleep / Warm weather", "value": "Kapha tendency"},
                {"label": "कच्ची नींद, ठंडा मौसम नापसंद", "englishLabel": "Light sleep / Cold dislike", "value": "Vata tendency"},
                {"label": "मध्यम नींद, गर्मी नापसंद", "englishLabel": "Medium sleep / Heat dislike", "value": "Pitta tendency"}
            ]
        },
        "Tamil": {
            "question": "உங்களுக்கு எந்த வகையான வானிலை பிடிக்கும்? உங்கள் தூக்கம் எவ்வாறு உள்ளது (ஆழ்ந்த அல்லது லேசான தூக்கம்)?",
            "english": "Which weather do you prefer? How is your sleep (deep or light)?",
            "audio": "உங்கள் தூக்கம் மற்றும் வானிலை விருப்பம்?",
            "options": [
                {"label": "ஆழ்ந்த தூக்கம், வெதுவெதுப்பான வானிலை", "englishLabel": "Deep sleep / Warm weather", "value": "Kapha tendency"},
                {"label": "லேசான தூக்கம், குளிர் ஒத்துக்கொள்ளாது", "englishLabel": "Light sleep / Cold dislike", "value": "Vata tendency"},
                {"label": "மிதமான தூக்கம், அதிக வெப்பம் பிடிக்காது", "englishLabel": "Medium sleep / Heat dislike", "value": "Pitta tendency"}
            ]
        },
        "Telugu": {
            "question": "మీకు ఎలాంటి వాతావరణం ఇష్టం? మీ నిద్ర ఎలా ఉంటుంది (గాఢ నిద్ర లేదా తేలికపాటి నిద్ర)?",
            "english": "Which weather do you prefer? How is your sleep (deep or light)?",
            "audio": "మీ నిద్ర మరియు వాతావరణ ప్రాధాన్యత?",
            "options": [
                {"label": "గాఢ నిద్ర, వెచ్చని వాతావరణం ఇష్టం", "englishLabel": "Deep sleep / Warm weather", "value": "Kapha tendency"},
                {"label": "తేలికపాటి నిద్ర, చల్లని వాతావరణం పడదు", "englishLabel": "Light sleep / Cold dislike", "value": "Vata tendency"},
                {"label": "మధ్యస్థ నిద్ర, వేడి పడదు", "englishLabel": "Medium sleep / Heat dislike", "value": "Pitta tendency"}
            ]
        },
        "Marathi": {
            "question": "तुम्हाला कोणते हवामान जास्त आवडते? तुमची झोप कशी असते (गाढ की हलकी)?",
            "english": "Which weather do you prefer? How is your sleep (deep or light)?",
            "audio": "तुमची झोप आणि हवामान आवड?",
            "options": [
                {"label": "गाढ झोप, उष्ण हवामान आवडते", "englishLabel": "Deep sleep / Warm weather", "value": "Kapha tendency"},
                {"label": "हलकी झोप, थंड हवामान सहन होत नाही", "englishLabel": "Light sleep / Cold dislike", "value": "Vata tendency"},
                {"label": "मध्यम झोप, उष्णता सहन होत नाही", "englishLabel": "Medium sleep / Heat dislike", "value": "Pitta tendency"}
            ]
        },
        "Bengali": {
            "question": "আপনার কোন ধরনের আবহাওয়া বেশি পছন্দ? আপনার ঘুম কেমন হয় (গভীর নাকি পাতলা)?",
            "english": "Which weather do you prefer? How is your sleep (deep or light)?",
            "audio": "আপনার ঘুম ও আবহাওয়া পছন্দ?",
            "options": [
                {"label": "গভীর ঘুম, উষ্ণ আবহাওয়া পছন্দ", "englishLabel": "Deep sleep / Warm weather", "value": "Kapha tendency"},
                {"label": "পাতলা ঘুম, ঠান্ডা আবহাওয়া অপছন্দ", "englishLabel": "Light sleep / Cold dislike", "value": "Vata tendency"},
                {"label": "মাঝারি ঘুম, গরম সহ্য হয় না", "englishLabel": "Medium sleep / Heat dislike", "value": "Pitta tendency"}
            ]
        },
        "Gujarati": {
            "question": "તમને કેવું હવામાન વધુ અનુકૂળ આવે છે? તમારી ઊંઘ કેવી રહે છે (ગાઢ કે કાચી)?",
            "english": "Which weather do you prefer? How is your sleep (deep or light)?",
            "audio": "તમારી ઊંઘ અને હવામાન પસંદગી?",
            "options": [
                {"label": "ગાઢ ઊંઘ, ગરમ હવામાન પસંદ", "englishLabel": "Deep sleep / Warm weather", "value": "Kapha tendency"},
                {"label": "કાચી ઊંઘ, ઠંડું હવામાન નાપસંદ", "englishLabel": "Light sleep / Cold dislike", "value": "Vata tendency"},
                {"label": "મધ્યમ ઊંઘ, ગરમી સહન ન થાય", "englishLabel": "Medium sleep / Heat dislike", "value": "Pitta tendency"}
            ]
        },
        "Kannada": {
            "question": "ನಿಮಗೆ ಯಾವ ರೀತಿಯ ಹವಾಮಾನ ಹೆಚ್ಚು ಇಷ್ಟ? ನಿಮ್ಮ ನಿದ್ರೆ ಹೇಗಿರುತ್ತದೆ (ಗಾಢ ನಿದ್ರೆ ಅಥವಾ ಎಚ್ಚರದ ನಿದ್ರೆ)?",
            "english": "Which weather do you prefer? How is your sleep (deep or light)?",
            "audio": "ನಿಮ್ಮ ನಿದ್ರೆ ಮತ್ತು ಹವಾಮಾನ ಆಯ್ಕೆ?",
            "options": [
                {"label": "ಗಾಢ ನಿದ್ರೆ, ಬೆಚ್ಚನೆಯ ವಾತಾವರಣ ಇಷ್ಟ", "englishLabel": "Deep sleep / Warm weather", "value": "Kapha tendency"},
                {"label": "ಎಚ್ಚರದ ನಿದ್ರೆ, ಚಳಿ ತಡೆಯಲಾರಿರಿ", "englishLabel": "Light sleep / Cold dislike", "value": "Vata tendency"},
                {"label": "ಮಧ್ಯಮ ನಿದ್ರೆ, ಸೆಕೆ ಇಷ್ಟವಿಲ್ಲ", "englishLabel": "Medium sleep / Heat dislike", "value": "Pitta tendency"}
            ]
        },
        "Punjabi": {
            "question": "ਤੁਹਾਨੂੰ ਕਿਹੋ ਜਿਹਾ ਮੌਸਮ ਵੱਧ ਪਸੰਦ ਹੈ? ਤੁਹਾਡੀ ਨੀਂਦ ਕਿਹੋ ਜਿਹੀ ਰਹਿੰਦੀ ਹੈ (ਡੂੰਘੀ ਜਾਂ ਕੱਚੀ)?",
            "english": "Which weather do you prefer? How is your sleep (deep or light)?",
            "audio": "ਤੁਹਾਡੀ ਨੀਂਦ ਅਤੇ ਮੌਸਮ ਪਸੰਦ?",
            "options": [
                {"label": "ਡੂੰਘੀ ਨੀਂਦ, ਨਿੱਘਾ ਮੌਸਮ ਪਸੰਦ", "englishLabel": "Deep sleep / Warm weather", "value": "Kapha tendency"},
                {"label": "ਕੱਚੀ ਨੀਂਦ, ਠੰਢਾ ਮੌਸਮ ਨਾਪਸੰਦ", "englishLabel": "Light sleep / Cold dislike", "value": "Vata tendency"},
                {"label": "ਦਰਮਿਆਨੀ ਨੀਂਦ, ਗਰਮੀ ਨਾਪਸੰਦ", "englishLabel": "Medium sleep / Heat dislike", "value": "Pitta tendency"}
            ]
        },
        "English": {
            "question": "Which weather do you prefer? How is your sleep (deep or light)?",
            "english": "Which weather do you prefer? How is your sleep (deep or light)?",
            "audio": "How is your sleep and weather preference?",
            "options": [
                {"label": "Deep sleep, Warm weather preferred", "englishLabel": "Deep sleep", "value": "Kapha tendency"},
                {"label": "Light sleep, Cold weather disliked", "englishLabel": "Light sleep", "value": "Vata tendency"},
                {"label": "Medium sleep, Heat disliked", "englishLabel": "Medium sleep", "value": "Pitta tendency"}
            ]
        }
    },
    "AGNI_KOSHTHA": {
        "Hindi": {
            "question": "आपकी भूख और पाचन क्रिया कैसी है? क्या आपको पेट साफ होने (कब्ज) की शिकायत रहती है?",
            "english": "How is your appetite and digestion? Do you suffer from constipation?",
            "audio": "आपकी भूख, पाचन और पेट साफ होने की स्थिति?",
            "options": [
                {"label": "भूख अच्छी है, पाचन सामान्य", "englishLabel": "Good appetite, normal digestion", "value": "Sama Agni"},
                {"label": "भूख अनियमित, गैस/कब्ज रहता है", "englishLabel": "Irregular appetite, gas/constipation", "value": "Visham Agni, Krura Koshtha"},
                {"label": "खाते ही पेट भारी होना/धीमा पाचन", "englishLabel": "Slow digestion, bloating after food", "value": "Manda Agni"}
            ]
        },
        "Tamil": {
            "question": "உங்கள் பசி மற்றும் செரிமானம் எப்படி உள்ளது? மலச்சிக்கல் அல்லது வாயு பிரச்சனை உள்ளதா?",
            "english": "How is your appetite and digestion? Do you suffer from constipation?",
            "audio": "உங்கள் பசி மற்றும் செரிமான நிலை?",
            "options": [
                {"label": "நல்ல பசி, வழக்கமான செரிமானம்", "englishLabel": "Good appetite, normal digestion", "value": "Sama Agni"},
                {"label": "முறையற்ற பசி, வாயு/மலச்சிக்கல்", "englishLabel": "Irregular appetite, gas/constipation", "value": "Visham Agni, Krura Koshtha"},
                {"label": "மெதுவான செரிமானம், வயிறு உப்புசம்", "englishLabel": "Slow digestion, bloating after food", "value": "Manda Agni"}
            ]
        },
        "Telugu": {
            "question": "మీ ఆకలి మరియు జీర్ణక్రియ ఎలా ఉంది? మలబద్ధకం లేదా గ్యాస్ సమస్య ఉందా?",
            "english": "How is your appetite and digestion? Do you suffer from constipation?",
            "audio": "మీ ఆకలి మరియు జీర్ణక్రియ పరిస్థితి?",
            "options": [
                {"label": "మంచి ఆకలి, సాధారణ జీర్ణక్రియ", "englishLabel": "Good appetite, normal digestion", "value": "Sama Agni"},
                {"label": "సరిగ్గా ఆకలి వేయకపోవడం, గ్యాస్/మలబద్ధకం", "englishLabel": "Irregular appetite, gas/constipation", "value": "Visham Agni, Krura Koshtha"},
                {"label": "తిన్న వెంటనే కడుపు ఉబ్బరం, నెమ్మదిగా జీర్ణం", "englishLabel": "Slow digestion, bloating after food", "value": "Manda Agni"}
            ]
        },
        "Marathi": {
            "question": "तुमची भूक आणि पचनक्रिया कशी आहे? बद्धकोष्ठता किंवा गॅसचा त्रास होतो का?",
            "english": "How is your appetite and digestion? Do you suffer from constipation?",
            "audio": "तुमची भूक आणि पचनक्रिया कशी आहे?",
            "options": [
                {"label": "भूक चांगली, पचन सामान्य", "englishLabel": "Good appetite, normal digestion", "value": "Sama Agni"},
                {"label": "अनियमित भूक, गॅस/बद्धकोष्ठता", "englishLabel": "Irregular appetite, gas/constipation", "value": "Visham Agni, Krura Koshtha"},
                {"label": "मंद पचन, जेवल्यानंतर पोट जड होणे", "englishLabel": "Slow digestion, bloating after food", "value": "Manda Agni"}
            ]
        },
        "Bengali": {
            "question": "আপনার ক্ষুধা ও হজম কেমন? কোষ্ঠকাঠিন্য বা গ্যাসের সমস্যা আছে কি?",
            "english": "How is your appetite and digestion? Do you suffer from constipation?",
            "audio": "আপনার ক্ষুধা ও হজমের অবস্থা?",
            "options": [
                {"label": "ভালো ক্ষুধা, স্বাভাবিক হজম", "englishLabel": "Good appetite, normal digestion", "value": "Sama Agni"},
                {"label": "অনিয়মিত ক্ষুধা, গ্যাস/কোষ্ঠকাঠিন্য", "englishLabel": "Irregular appetite, gas/constipation", "value": "Visham Agni, Krura Koshtha"},
                {"label": "ধীর হজম, খাওয়ার পর পেট ফাঁপা", "englishLabel": "Slow digestion, bloating after food", "value": "Manda Agni"}
            ]
        },
        "Gujarati": {
            "question": "તમારી ભૂખ અને પાચનક્રિયા કેવી છે? કબજિયાત કે ગેસની તકલીફ રહે છે?",
            "english": "How is your appetite and digestion? Do you suffer from constipation?",
            "audio": "તમારી ભૂખ અને પાચનની સ્થિતિ?",
            "options": [
                {"label": "સારી ભૂખ, સામાન્ય પાચન", "englishLabel": "Good appetite, normal digestion", "value": "Sama Agni"},
                {"label": "અનિયમિત ભૂખ, ગેસ/કબજિયાત", "englishLabel": "Irregular appetite, gas/constipation", "value": "Visham Agni, Krura Koshtha"},
                {"label": "ધીમું પાચન, ખાધા પછી પેટ ભારે થવું", "englishLabel": "Slow digestion, bloating after food", "value": "Manda Agni"}
            ]
        },
        "Kannada": {
            "question": "ನಿಮ್ಮ ಹಸಿವು ಮತ್ತು ಜೀರ್ಣಕ್ರಿಯೆ ಹೇಗಿದೆ? ಮಲಬದ್ಧತೆ ಅಥವಾ ಗ್ಯಾಸ್ ಸಮಸ್ಯೆ ಇದೆಯೇ?",
            "english": "How is your appetite and digestion? Do you suffer from constipation?",
            "audio": "ನಿಮ್ಮ ಹಸಿವು ಮತ್ತು ಜೀರ್ಣಕ್ರಿಯೆಯ ಸ್ಥಿತಿ?",
            "options": [
                {"label": "ಉತ್ತಮ ಹಸಿವು, ಸಾಮಾನ್ಯ ಜೀರ್ಣಕ್ರಿಯೆ", "englishLabel": "Good appetite, normal digestion", "value": "Sama Agni"},
                {"label": "ಅನಿಯಮಿತ ಹಸಿವು, ಗ್ಯಾಸ್/ಮಲಬದ್ಧತೆ", "englishLabel": "Irregular appetite, gas/constipation", "value": "Visham Agni, Krura Koshtha"},
                {"label": "ನಿಧಾನ ಜೀರ್ಣಕ್ರಿಯೆ, ಹೊಟ್ಟೆ ಭಾರ", "englishLabel": "Slow digestion, bloating after food", "value": "Manda Agni"}
            ]
        },
        "Punjabi": {
            "question": "ਤੁਹਾਡੀ ਭੁੱਖ ਅਤੇ ਪਾਚਨ ਕਿਹੋ ਜਿਹਾ ਹੈ? ਕੀ ਕਬਜ਼ ਜਾਂ ਗੈਸ ਰਹਿੰਦੀ ਹੈ?",
            "english": "How is your appetite and digestion? Do you suffer from constipation?",
            "audio": "ਤੁਹਾਡੀ ਭੁੱਖ ਅਤੇ ਪਾਚਨ ਦੀ ਸਥਿਤੀ?",
            "options": [
                {"label": "ਚੰਗੀ ਭੁੱਖ, ਆਮ ਪਾਚਨ", "englishLabel": "Good appetite, normal digestion", "value": "Sama Agni"},
                {"label": "ਅਨਿਯਮਿਤ ਭੁੱਖ, ਗੈਸ/ਕਬਜ਼", "englishLabel": "Irregular appetite, gas/constipation", "value": "Visham Agni, Krura Koshtha"},
                {"label": "ਹੌਲੀ ਪਾਚਨ, ਖਾਣ ਤੋਂ ਬਾਅਦ ਪੇਟ ਭਾਰਾ", "englishLabel": "Slow digestion, bloating after food", "value": "Manda Agni"}
            ]
        },
        "English": {
            "question": "How is your appetite and digestion? Do you suffer from constipation or gas?",
            "english": "How is your appetite and digestion? Do you suffer from constipation or gas?",
            "audio": "How is your appetite and digestion?",
            "options": [
                {"label": "Good digestion, normal appetite", "englishLabel": "Good", "value": "Sama Agni"},
                {"label": "Gas, bloating, constipation", "englishLabel": "Constipation/Gas", "value": "Visham Agni, Krura Koshtha"},
                {"label": "Slow digestion, bloating after meals", "englishLabel": "Slow digestion", "value": "Manda Agni"}
            ]
        }
    },
    "AHARA_VIHARA": {
        "Hindi": {
            "question": "आपका खानपान कैसा है (शाकाहारी/मांसाहारी)? और आपका काम कैसा है (दिनभर बैठना या दौड़धूप)?",
            "english": "What is your diet type (vegetarian/non-vegetarian)? Is your daily routine active or sedentary?",
            "audio": "आपका खानपान और दिनचर्या कैसी है?",
            "options": [
                {"label": "शुद्ध शाकाहारी, मध्यम सक्रिय", "englishLabel": "Veg / Moderately active", "value": "Vegetarian"},
                {"label": "मांसाहारी, दिनभर बैठे रहना", "englishLabel": "Non-Veg / Sedentary", "value": "Non-Vegetarian"}
            ]
        },
        "Tamil": {
            "question": "உங்கள் உணவு முறை என்ன (சைவம்/அசைவம்)? உங்கள் தினசரி வேலை உட்கார்ந்து செய்யும் பணியா அல்லது சுறுசுறுப்பானதா?",
            "english": "What is your diet type (vegetarian/non-vegetarian)? Is your daily routine active or sedentary?",
            "audio": "உங்கள் உணவு முறை மற்றும் தினசரி வேலை?",
            "options": [
                {"label": "முழு சைவம், மிதமான நடைபயிற்சி", "englishLabel": "Veg / Moderately active", "value": "Vegetarian"},
                {"label": "அசைவம், ஒரே இடத்தில் அமர்ந்து பணி", "englishLabel": "Non-Veg / Sedentary", "value": "Non-Vegetarian"}
            ]
        },
        "Telugu": {
            "question": "మీ ఆహారపు అలవాట్లు ఏమిటి (శాకాహారం/మాంసాహారం)? మీ దినచర్య కూర్చుని పనిచేసేదా లేదా శారీరక శ్రమదా?",
            "english": "What is your diet type (vegetarian/non-vegetarian)? Is your daily routine active or sedentary?",
            "audio": "మీ ఆహారం మరియు దినచర్య ఎలా ఉంది?",
            "options": [
                {"label": "శాకాహారం, సాధారణ శ్రమ", "englishLabel": "Veg / Moderately active", "value": "Vegetarian"},
                {"label": "మాంసాహారం, కూర్చుని చేసే పని", "englishLabel": "Non-Veg / Sedentary", "value": "Non-Vegetarian"}
            ]
        },
        "Marathi": {
            "question": "तुमचा आहार कसा आहे (शाकाहारी/मांसाहारी)? आणि तुमची दिनचर्या बसून काम करण्याची आहे की धावपळीची?",
            "english": "What is your diet type (vegetarian/non-vegetarian)? Is your daily routine active or sedentary?",
            "audio": "तुमचा आहार आणि दिनचर्या कशी आहे?",
            "options": [
                {"label": "शुद्ध शाकाहारी, मध्यम सक्रिय", "englishLabel": "Veg / Moderately active", "value": "Vegetarian"},
                {"label": "मांसाहारी, बसून काम करणे", "englishLabel": "Non-Veg / Sedentary", "value": "Non-Vegetarian"}
            ]
        },
        "Bengali": {
            "question": "আপনার খাদ্যাভ্যাস কেমন (নিরামিষ/আমিষ)? আপনার দৈনিক কাজ কি বসে থাকার নাকি পরিশ্রমের?",
            "english": "What is your diet type (vegetarian/non-vegetarian)? Is your daily routine active or sedentary?",
            "audio": "আপনার খাদ্যাভ্যাস ও কাজের ধরন কেমন?",
            "options": [
                {"label": "নিরামিষ, মাঝারি পরিশ্রম", "englishLabel": "Veg / Moderately active", "value": "Vegetarian"},
                {"label": "আমিষ, বসে কাজ করার রুটিন", "englishLabel": "Non-Veg / Sedentary", "value": "Non-Vegetarian"}
            ]
        },
        "Gujarati": {
            "question": "તમારો ખોરાક કેવો છે (શાકાહારી/માંસાહારી)? તમારી દિનચર્યા બેઠાડુ છે કે દોડધામવાળી?",
            "english": "What is your diet type (vegetarian/non-vegetarian)? Is your daily routine active or sedentary?",
            "audio": "તમારો ખોરાક અને દિનચર્યા કેવી છે?",
            "options": [
                {"label": "શાકાહારી, મધ્યમ સક્રિય", "englishLabel": "Veg / Moderately active", "value": "Vegetarian"},
                {"label": "માંસાહારી, બેઠાડુ કામ", "englishLabel": "Non-Veg / Sedentary", "value": "Non-Vegetarian"}
            ]
        },
        "Kannada": {
            "question": "ನಿಮ್ಮ ಆಹಾರ ಪದ್ಧತಿ ಏನು (ಸಸ್ಯಾಹಾರಿ/ಮಾಂಸಾಹಾರಿ)? ನಿಮ್ಮ ದಿನಚರಿ ಕುಳಿತು ಕೆಲಸ ಮಾಡುವಂತಹದ್ದೇ ಅಥವಾ ಓಡಾಟದ್ದೇ?",
            "english": "What is your diet type (vegetarian/non-vegetarian)? Is your daily routine active or sedentary?",
            "audio": "ನಿಮ್ಮ ಆಹಾರ ಮತ್ತು ದಿನಚರಿ ಹೇಗಿದೆ?",
            "options": [
                {"label": "ಸಸ್ಯಾಹಾರಿ, ಮಧ್ಯಮ ಚಟುವಟಿಕೆ", "englishLabel": "Veg / Moderately active", "value": "Vegetarian"},
                {"label": "ಮಾಂಸಾಹಾರಿ, ಕುಳಿತು ಮಾಡುವ ಕೆಲಸ", "englishLabel": "Non-Veg / Sedentary", "value": "Non-Vegetarian"}
            ]
        },
        "Punjabi": {
            "question": "ਤੁਹਾਡਾ ਖਾਣ-ਪੀਣ ਕਿਹੋ ਜਿਹਾ ਹੈ (ਸ਼ਾਕਾਹਾਰੀ/ਮਾਸਾਹਾਰੀ)? ਤੁਹਾਡਾ ਕੰਮ ਬੈਠਣ ਵਾਲਾ ਹੈ ਜਾਂ ਭੱਜ-ਦੌੜ ਵਾਲਾ?",
            "english": "What is your diet type (vegetarian/non-vegetarian)? Is your daily routine active or sedentary?",
            "audio": "ਤੁਹਾਡਾ ਖਾਣ-ਪੀਣ ਅਤੇ ਕੰਮ ਕਿਹੋ ਜਿਹਾ ਹੈ?",
            "options": [
                {"label": "ਸ਼ਾਕਾਹਾਰੀ, ਦਰਮਿਆਨੀ ਸਰਗਰਮੀ", "englishLabel": "Veg / Moderately active", "value": "Vegetarian"},
                {"label": "ਮਾਸਾਹਾਰੀ, ਬੈਠ ਕੇ ਕੰਮ ਕਰਨਾ", "englishLabel": "Non-Veg / Sedentary", "value": "Non-Vegetarian"}
            ]
        },
        "English": {
            "question": "What is your diet type (vegetarian/non-vegetarian)? Is your daily routine active or sedentary?",
            "english": "What is your diet type (vegetarian/non-vegetarian)? Is your daily routine active or sedentary?",
            "audio": "What is your diet and daily activity routine?",
            "options": [
                {"label": "Vegetarian, Moderately active", "englishLabel": "Veg", "value": "Vegetarian"},
                {"label": "Non-Vegetarian, Sedentary", "englishLabel": "Non-Veg", "value": "Non-Vegetarian"}
            ]
        }
    }
}

def get_multilingual_question_data(
    category: str,
    norm_lang: str,
    patient_name: str,
    is_female: bool
) -> Dict[str, Any]:
    cat_dict = MULTILINGUAL_CLINICAL_QUESTIONS.get(category, {})
    lang_dict = cat_dict.get(norm_lang) or cat_dict.get("English", {})

    # Gender formatting variables
    hi_verb = "रही हैं" if is_female else "रहे हैं"
    hi_honorific = f"श्रीमती {patient_name} जी" if is_female else f"श्री {patient_name} जी"

    q_raw = lang_dict.get("question", "")
    a_raw = lang_dict.get("audio", q_raw)
    e_raw = lang_dict.get("english", "")

    format_args = {
        "name": patient_name,
        "honorific": hi_honorific,
        "verb": hi_verb,
    }

    try:
        q_formatted = q_raw.format(**format_args)
    except Exception:
        q_formatted = q_raw

    try:
        a_formatted = a_raw.format(**format_args)
    except Exception:
        a_formatted = a_raw

    try:
        e_formatted = e_raw.format(**format_args)
    except Exception:
        e_formatted = e_raw

    options = lang_dict.get("options", [])
    # Return a copy of options
    return {
        "question": q_formatted,
        "english": e_formatted,
        "audio": a_formatted,
        "options": [dict(opt) for opt in options]
    }
