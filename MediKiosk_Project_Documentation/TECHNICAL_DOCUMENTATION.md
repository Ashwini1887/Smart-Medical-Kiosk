# 🩺 MediKiosk — Comprehensive Technical Documentation

> **Complete architectural, algorithmic, and engineering specification based on the active production codebase.**

---

## 📑 Table of Contents
1. [System Architecture Overview](#1-system-architecture-overview)
2. [Directory & File Organization](#2-directory--file-organization)
3. [Frontend Engineering & UI Components](#3-frontend-engineering--ui-components)
4. [Backend Engineering & Services](#4-backend-engineering--services)
5. [REST API Endpoints Specification](#5-rest-api-endpoints-specification)
6. [Database Schema & Data Model](#6-database-schema--data-model)
7. [AI / Gemini LLM Integration Engine](#7-ai--gemini-llm-integration-engine)
8. [OCR & Computer Vision Pipeline](#8-ocr--computer-vision-pipeline)
9. [Multilingual Localization System](#9-multilingual-localization-system)
10. [Voice Synthesis & Speech Recognition System](#10-voice-synthesis--speech-recognition-system)
11. [Red Flag Detection & Emergency Triage Engine](#11-red-flag-detection--emergency-triage-engine)
12. [Patient Navigation & Stepper State Machine](#12-patient-navigation--stepper-state-machine)
13. [Live Triage Monitor & Doctor Station](#13-live-triage-monitor--doctor-station)
14. [Data Flow & Lifecycle](#14-data-flow--lifecycle)
15. [Error Handling, Resilience & Fallbacks](#15-error-handling-resilience--fallbacks)
16. [Performance Optimization Strategies](#16-performance-optimization-strategies)
17. [Security, Privacy & ABDM Compliance](#17-security-privacy--abdm-compliance)
18. [Current Limitations & Future Enhancements](#18-current-limitations--future-enhancements)

---

## 1. System Architecture Overview

MediKiosk follows a modern decoupled client-server architecture:
- **Presentation Tier**: React 19 Single Page Application (SPA) powered by TypeScript, TailwindCSS 4, and Vite 6.
- **Service & Intelligence Tier**: FastAPI asynchronous microservice running on Python 3.10+ with Uvicorn. Integrates Google GenAI SDK, RapidOCR ONNX, OpenCV, and PyMuPDF.
- **Persistence Tier**: Local ACID-compliant SQLite 3 database (`medikiosk.db`) and local filesystem file store (`backend/uploads/`).
- **Inter-Service Proxy**: Vite HTTP Proxy forwards client `/api/*` calls from port `3000` to FastAPI on `http://127.0.0.1:8000`.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        CLIENT / KIOSK HARDWARE                          │
│                                                                         │
│  ┌───────────────────────────────────────────────────────────────────┐  │
│  │                    React 19 Frontend (Vite @ 3000)                │  │
│  │                                                                   │  │
│  │  [App.tsx Root Controller & State Manager]                        │  │
│  │    ├── Header (Navigation, Language, OPD Mode, Voice Toggle)       │  │
│  │    ├── KioskStepIndicator (9-Step Navigation Engine)              │  │
│  │    ├── PatientIdentification (ABHA, Demographics, Consent)        │  │
│  │    ├── ConversationalIntakeEngine (Voice/Touch SOCRATES AI)       │  │
│  │    ├── DocumentDigitizerEngine (Prescription / Lab OCR Engine)    │  │
│  │    ├── PatientReviewAndSubmit (Review, Token & Sync)              │  │
│  │    ├── DoctorConsultationStation (Clinical Summary Cockpit)       │  │
│  │    ├── TriageLiveMonitor (Emergency Queue & Red Flags)            │  │
│  │    └── AbdmFhirExplorer (HL7 FHIR R4 Bundle Inspector)            │  │
│  └─────────────────────────────────┬─────────────────────────────────┘  │
└────────────────────────────────────┼────────────────────────────────────┘
                                     │ Vite Proxy: /api/* -> 127.0.0.1:8000
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                   FASTAPI ASYNC BACKEND (Port 8000)                     │
│                                                                         │
│  [main.py Controller]                                                   │
│    ├── CORS Middleware & Request Validation (Pydantic Models)          │
│    ├── Database Access Layer (database.py / SQLite connection pool)     │
│    ├── Computer Vision Subsystem:                                       │
│    │     - PyMuPDF (PDF to Image rasterization)                         │
│    │     - OpenCV (CLAHE contrast + Bilateral denoising)                │
│    │     - RapidOCR ONNX Runtime Engine (On-device text detection)      │
│    ├── LLM Subsystem:                                                   │
│    │     - Google GenAI SDK (gemini-2.5/3.6-flash client)               │
│    │     - SOCRATES Adaptive Clinical Prompt Engineer                   │
│    │     - ABDM FHIR R4 Synthesizer Engine                              │
│    └── Deterministic Fallback Subsystem:                                │
│          - Regex Clinical Entity Extraction                             │
│          - Deterministic Offline Multilingual Response Engine           │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │
                    ┌────────────────┴────────────────┐
                    ▼                                 ▼
┌──────────────────────────────────────┐  ┌───────────────────────────────┐
│     SQLite DB (medikiosk.db)         │  │   Filesystem Storage (/uploads)│
│  - patients                          │  │  - DOC-XXXX_filename.jpg      │
│  - sessions                          │  │  - DOC-XXXX_prescription.pdf  │
│  - conversations                     │  │  - DOC-XXXX_lab_report.png    │
│  - clinical_histories                │  └───────────────────────────────┘
│  - medical_documents                 │
└──────────────────────────────────────┘
```

---

## 2. Directory & File Organization

```
sih-main/
├── backend/
│   ├── database.py              # SQLite database schema, connections & migration helpers
│   ├── main.py                  # FastAPI server, endpoints, OCR & Gemini AI logic
│   ├── medikiosk.db             # Embedded SQLite database instance
│   ├── requirement.txt          # Python dependencies
│   └── uploads/                 # Local storage for physical document uploads
├── src/
│   ├── components/
│   │   ├── AbdmFhirExplorer.tsx           # ABDM & FHIR R4 Bundle visualizer
│   │   ├── ConversationalIntakeEngine.tsx # Interactive AI symptom interview & STT/TTS
│   │   ├── DoctorConsultationStation.tsx  # Doctor consultation view & verified notes
│   │   ├── DocumentDigitizerEngine.tsx    # Document upload, OCR preview & entity list
│   │   ├── Header.tsx                     # Top navigation, language & OPD switcher
│   │   ├── KioskStepIndicator.tsx         # 9-Step horizontal progress indicator
│   │   ├── PatientIdentification.tsx      # Step 1-4 Demographic & ABHA registration
│   │   ├── PatientReviewAndSubmit.tsx     # Review, confirm & final token generation
│   │   └── TriageLiveMonitor.tsx          # Real-time P1/P2/P3 emergency queue board
│   ├── data/
│   │   └── mockData.ts          # Sample patient profiles, preset documents & demo data
│   ├── utils/
│   │   ├── speech.ts            # Web Speech API TTS, acoustic chime & voice selector
│   │   └── translations.ts      # Multilingual dictionaries for 9 Indian languages
│   ├── App.tsx                  # Root React component, view state & kiosk stepper
│   ├── index.css                # Global stylesheet & TailwindCSS imports
│   ├── main.tsx                 # React DOM root entrypoint
│   └── types.ts                 # TypeScript data contracts, interfaces & enums
├── .env                         # Environment variables (GEMINI_API_KEY, APP_URL)
├── .env.example                 # Clean environment variable template
├── index.html                   # HTML5 kiosk container
├── package.json                 # Node.js dependencies & scripts
├── server.ts                    # Alternative Node/Express SSR bundle server
├── tsconfig.json                # TypeScript compiler configuration
└── vite.config.ts               # Vite bundler & backend proxy config
```

---

## 3. Frontend Engineering & UI Components

### Component Breakdown
1. **`App.tsx`**:
   - Manages top-level view routing (`currentView: ActiveAppView`: `'kiosk_patient' | 'doctor_station' | 'triage_monitor' | 'abdm_fhir_explorer'`).
   - Controls the 9-step patient intake state machine (`kioskStep`, `maxAccessibleStep`).
   - Manages active patient context (`activePatient`), conversational transcripts (`transcript`), uploaded documents (`documents`), and physician summaries (`physicianSummary`).
   - Houses the `WelcomeScreen`, `ReviewConfirmScreen`, and `SubmissionLoader` helper views.

2. **`Header.tsx`**:
   - Navigation bar with view switcher buttons.
   - Global Language Selector (9 Indian languages).
   - Dual OPD Mode Switcher (Allopathy vs. AYUSH).
   - Global Voice Guidance Toggle (`globalVoiceGuide`).
   - Real-time Red Flag Emergency Alert Banner.

3. **`KioskStepIndicator.tsx`**:
   - Visual numbered progress stepper with completed checkmarks and accessible click targets.

4. **`PatientIdentification.tsx`**:
   - Step 1: Language selection grid.
   - Step 2: ABHA ID entry with instant OTP demo validation or manual override.
   - Step 3: Demographic input fields (Name, Age, Gender, Mobile, State, Department, Token).
   - Step 4: Digital patient consent confirmation with timestamp logging.

5. **`ConversationalIntakeEngine.tsx`**:
   - Real-time chat dialogue with AI doctor avatar.
   - Microphone input with Web Speech API speech-to-text recognition.
   - Instant touch pill selection (`quickOptions`) for common clinical responses.
   - Text-to-speech auto-pronunciation of questions.
   - Visual audio waveform animations and Red Flag warnings.

6. **`DocumentDigitizerEngine.tsx`**:
   - File drag-and-drop zone and camera snapshot mode.
   - Preset mock document selector for AIIMS prescription, LalPath labs, AIIA Ayurveda chart, etc.
   - Upload progress bar, OCR confidence metric, and structured entity breakdown.

7. **`DoctorConsultationStation.tsx`**:
   - Attending doctor cockpit featuring SOCRATES HPI breakdown.
   - Interactive reconciled medication table (Name, Dosage, Frequency, Source, Status).
   - Abnormal lab results highlighted with clinical severity badges.
   - AYUSH Prakriti/Agni/Koshtha metrics.
   - Physician verification toggle and custom clinical notes input.

8. **`TriageLiveMonitor.tsx`**:
   - Hospital OPD queue board categorized by triage priority (`P1_EMERGENCY`, `P2_URGENT`, `P3_ROUTINE`).
   - Real-time wait duration counter, active red flag indicator, and quick-call button.

9. **`AbdmFhirExplorer.tsx`**:
   - Interactive ABDM R4 Bundle JSON tree viewer.
   - Resource summary tabs for `Patient`, `Encounter`, `Condition`, `MedicationStatement`, `Observation`, and `DiagnosticReport`.

---

## 4. Backend Engineering & Services

FastAPI (`backend/main.py`) serves as the core orchestration backend:
- **Asynchronous Coroutines**: Supports concurrent I/O for document uploads and LLM inference.
- **CORS Middleware**: Allows open access for client development and cross-origin kiosk terminals.
- **Pydantic Validation**: Rigorous typing on all JSON request and response payloads.
- **Disk File Persistence**: Automatic unique prefixing (`DOC-XXXXXXXX_filename`) prevents file overwrite collisions and directory traversal attacks.
- **In-Memory Caching & Session Store**: Cached physician summaries and OCR results stored in SQLite reduce redundant AI calls.

---

## 5. REST API Endpoints Specification

| Endpoint | Method | Purpose | Input / Body | Output / Response |
| :--- | :---: | :--- | :--- | :--- |
| `/` | `GET` | Server Welcome / Root Ping | None | `{"message": "Welcome to MediKiosk Backend"}` |
| `/api/health` | `GET` | Health Check | None | `{"status": "running", "message": "..."}` |
| `/api/patients` | `POST` | Create or update patient | `PatientCreate` JSON | `PatientResponse` JSON |
| `/api/patients` | `GET` | List all registered patients | None | `List[PatientResponse]` JSON |
| `/api/patients/{patient_id}` | `GET` | Retrieve single patient | Path param `patient_id` | `PatientResponse` JSON |
| `/api/patients/{patient_id}/sessions` | `POST` | Create a new intake session | Path param `patient_id` | `SessionResponse` JSON |
| `/api/patients/{patient_id}/sessions` | `GET` | List all sessions for a patient | Path param `patient_id` | `List[SessionResponse]` JSON |
| `/api/conversations` | `POST` | Persist conversation turn | `ConversationMessageCreate` JSON | `ConversationMessageResponse` JSON |
| `/api/conversations` | `GET` | Fetch session conversation history | Query params: `patient_id`, `session_id` | `List[ConversationMessageResponse]` JSON |
| `/api/clinical-histories` | `POST` | Save or update clinical history | `ClinicalHistoryCreateOrUpdate` JSON | `ClinicalHistoryResponse` JSON |
| `/api/clinical-histories` | `GET` | Fetch session clinical history | Query params: `patient_id`, `session_id` | `ClinicalHistoryResponse` JSON |
| `/api/documents` | `POST` | Upload physical document | Form: `patient_id`, `session_id`, `document_type`, `file` | `MedicalDocumentResponse` JSON |
| `/api/documents` | `GET` | List session documents | Query params: `patient_id`, `session_id` | `List[MedicalDocumentResponse]` JSON |
| `/api/documents/{document_id}` | `GET` | Get document metadata | Path param `document_id` | `MedicalDocumentResponse` JSON |
| `/api/documents/{document_id}/file` | `GET` | Download physical file | Path param `document_id` | `FileResponse` (Binary Stream) |
| `/api/documents/{document_id}` | `DELETE` | Delete document & file | Path param `document_id` | `{"success": true, "message": "..."}` |
| `/api/chat/history-interview` | `POST` | Dynamic AI intake interview turn | `ChatHistoryInterviewRequest` JSON | `{"success": true, "data": {...}}` |
| `/api/ocr/digitize-document` | `POST` | Run OCR & clinical extraction | `OCRDigitizeRequest` JSON | `{"success": true, "data": {...}}` |
| `/api/summary/generate-physician-summary` | `POST` | Synthesize physician brief & FHIR | `PhysicianSummaryRequest` JSON | `{"success": true, "data": {...}}` |

---

## 6. Database Schema & Data Model

SQLite schema defined in `backend/database.py`:

```
┌──────────────────────────────────┐        ┌──────────────────────────────────┐
│             PATIENTS             │        │             SESSIONS             │
├──────────────────────────────────┤        ├──────────────────────────────────┤
│ id (PK, AUTOINCREMENT)           │   ┌───<│ id (PK, AUTOINCREMENT)           │
│ patient_id (TEXT, UNIQUE)────────┼───┤    │ session_id (TEXT, UNIQUE)────────┼───┐
│ abha_id (TEXT)                   │   │    │ patient_id (TEXT, FK)            │   │
│ name (TEXT)                      │   │    │ created_at (TEXT)                │   │
│ age (INTEGER)                    │   │    │ status (TEXT)                    │   │
│ gender (TEXT)                    │   │    │ metadata (TEXT / JSON)           │   │
│ phone / mobile (TEXT)            │   │    └──────────────────────────────────┘   │
│ state / department (TEXT)        │   │                                           │
│ token_number (TEXT)              │   │                                           │
│ registered_at (TEXT)             │   │    ┌──────────────────────────────────┐   │
│ consent_granted (INTEGER)        │   │    │          CONVERSATIONS           │   │
│ language (TEXT)                  │   │    ├──────────────────────────────────┤   │
│ created_at (TEXT)                │   ├───<│ id (PK, AUTOINCREMENT)           │   │
└──────────────────────────────────┘   │    │ patient_id (TEXT, FK)            │   │
                                       │    │ session_id (TEXT, FK)────────────┼───┤
                                       │    │ role (TEXT: user/assistant)      │   │
                                       │    │ message (TEXT)                   │   │
                                       │    │ created_at (TEXT)                │   │
                                       │    └──────────────────────────────────┘   │
                                       │                                           │
                                       │    ┌──────────────────────────────────┐   │
                                       │    │        CLINICAL_HISTORIES        │   │
                                       │    ├──────────────────────────────────┤   │
                                       │    │ id (PK, AUTOINCREMENT)           │   │
                                       ├───<│ patient_id (TEXT, FK)            │   │
                                       │    │ session_id (TEXT, UNIQUE, FK)────┼───┤
                                       │    │ chief_complaint (TEXT)           │   │
                                       │    │ hpi (TEXT)                       │   │
                                       │    │ past_medical_history (TEXT)      │   │
                                       │    │ surgical_history (TEXT)          │   │
                                       │    │ medications (TEXT)               │   │
                                       │    │ allergies (TEXT)                 │   │
                                       │    │ red_flags (TEXT)                 │   │
                                       │    │ updated_at (TEXT)                │   │
                                       │    └──────────────────────────────────┘   │
                                       │                                           │
                                       │    ┌──────────────────────────────────┐   │
                                       │    │        MEDICAL_DOCUMENTS         │   │
                                       │    ├──────────────────────────────────┤   │
                                       │    │ id (PK, AUTOINCREMENT)           │   │
                                       └───<│ document_id (TEXT, UNIQUE)       │   │
                                            │ patient_id (TEXT, FK)            │   │
                                            │ session_id (TEXT, FK)────────────┼───┘
                                            │ file_name (TEXT)                 │
                                            │ document_type (TEXT)             │
                                            │ file_path (TEXT)                 │
                                            │ upload_timestamp (TEXT)          │
                                            │ processing_status (TEXT)         │
                                            │ ocr_text (TEXT)                  │
                                            │ extraction_result (TEXT / JSON)  │
                                            └──────────────────────────────────┘
```

---

## 7. AI / Gemini LLM Integration Engine

### LLM Client Initialization & Fallback Model Selection
```python
def get_gemini_client():
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key or api_key.strip() == "" or api_key == "MY_GEMINI_API_KEY":
        return None
    return genai.Client(api_key=api_key)
```

The system employs a multi-model fallback chain:
1. `gemini-2.5-flash` (Fast, high throughput)
2. `gemini-3.6-flash` (Advanced reasoning)
3. `gemini-1.5-flash` (Baseline fallback)
4. Offline Rule-Based Fallback Engine (Zero API dependency)

### SOCRATES Clinical Interview Prompting
The model is instructed to act as an empathetic, senior hospital intake physician. It evaluates the patient's prior responses against the SOCRATES framework:
- **Site**: Where is the pain/discomfort?
- **Onset**: When did it start? Was it sudden or gradual?
- **Character**: Is it crushing, sharp, dull, throbbing, or burning?
- **Radiation**: Does it spread to the left arm, jaw, back, or shoulders?
- **Associations**: Is there sweating, shortness of breath, nausea, or dizziness?
- **Timing**: Does it worsen at night, after meals, or during physical exertion?
- **Exacerbating/Relieving Factors**: What makes it better or worse?
- **Severity**: Rating from 1 to 10.

---

## 8. OCR & Computer Vision Pipeline

```
[Raw Image / PDF Upload]
          │
          ▼
[PyMuPDF (fitz)] ──> Converts multi-page PDF pages to raw RGB image array
          │
          ▼
[OpenCV Preprocessing Pipeline]
  1. cv2.cvtColor(BGR2GRAY)
  2. CLAHE (Contrast Limited Adaptive Histogram Equalization, clipLimit=2.0, tileGridSize=(8,8))
  3. cv2.bilateralFilter(contrast, d=9, sigmaColor=75, sigmaSpace=75) (Noise reduction preserving edges)
  4. cv2.cvtColor(denoised, GRAY2BGR)
          │
          ▼
[RapidOCR ONNX Runtime Engine] ──> Extracts raw text lines & confidence scores
          │
          ▼
[Gemini Multimodal / Structuring Engine]
  - Parses raw unstructured text into structured JSON:
    • Diagnoses & Past Conditions
    • Medications (Name, Dosage, Frequency, Timing, Duration)
    • Lab Investigations (Test name, value, unit, reference range, abnormal flag)
    • Clinical Alerts (Drug interactions, critical lab levels)
```

---

## 9. Multilingual Localization System

MediKiosk supports **9 major Indian languages**:
1. **Hindi (`hi`)**: हिन्दी
2. **English (`en`)**: English
3. **Tamil (`ta`)**: தமிழ்
4. **Telugu (`te`)**: తెలుగు
5. **Bengali (`bn`)**: বাংলা
6. **Marathi (`mr`)**: मराठी
7. **Gujarati (`gu`)**: ગુજરાતી
8. **Kannada (`kn`)**: ಕನ್ನಡ
9. **Punjabi (`pa`)**: ਪੰਜਾਬੀ

### Localization Architecture (`src/utils/translations.ts`):
- Centralized dictionary lookup `t(key, langCode)`.
- Fallbacks automatically to English if a specific string key is missing.
- Gender-respectful grammar rules implemented for Hindi honorifics (`श्री` vs `श्रीमती`, `रहे हैं` vs `रही हैं`).

---

## 10. Voice Synthesis & Speech Recognition System

### Web Speech API Integration (`src/utils/speech.ts`):
1. **Text-To-Speech (TTS)**:
   - Voice resolution checks candidate BCP-47 codes (e.g. `hi-IN`, `ta-IN`, `te-IN`, `mr-IN`).
   - Rate set to accessible `0.85` for clarity in noisy hospital lobbies.
   - Text sanitizer strips Markdown asterisks, hashtags, and code fences before vocalization.
   - Pre-speech acoustic hospital chime synthesized using Web Audio API sine oscillator (523.25 Hz -> 659.25 Hz).
2. **Speech-To-Text (STT)**:
   - Utilizes `window.webkitSpeechRecognition` or `window.SpeechRecognition`.
   - Continuous recognition with interim and final transcript processing.
   - Auto-stops upon silence detection.

---

## 11. Red Flag Detection & Emergency Triage Engine

### Clinical Red Flag Rules
Real-time pattern matcher scans patient inputs for life-threatening keywords:
- **Cardiovascular**: Crushing chest pain, left arm radiation, jaw pain, diaphoresis.
- **Respiratory**: Severe breathlessness, stridor, resting dyspnea, cyanosis.
- **Neurological**: Sudden hemiparesis, facial drooping, slurred speech, acute syncope.
- **Systemic**: High fever with altered consciousness, massive hemoptysis, active uncontrolled bleeding.

### Triage Categorization
- **P1 - CRITICAL (Red)**: Immediate resuscitation / emergency room referral required.
- **P2 - URGENT (Yellow)**: Priority consultation within 15–30 minutes.
- **P3 - ROUTINE (Green)**: Standard OPD consultation queue.

---

## 12. Patient Navigation & Stepper State Machine

Managed via `kioskStep` in `App.tsx`:
- `Step 1`: Welcome & Voice Intro
- `Step 2`: Language Selection
- `Step 3`: ABHA Verification / Manual ID
- `Step 4`: Demographics & Consent
- `Step 5`: OPD Modality Selection (Allopathy vs. AYUSH)
- `Step 6`: Conversational Intake Engine
- `Step 7`: Medical Document Digitization (Optional)
- `Step 8`: Review & Confirm
- `Step 9`: Token Issuance & Doctor Sync

---

## 13. Live Triage Monitor & Doctor Station

- **Live Triage Monitor (`TriageLiveMonitor.tsx`)**:
  - Live queue counter with P1/P2/P3 split.
  - Highlights active Red Flag cases at top of list.
  - Displays patient age, gender, department, wait time, and chief complaint.
- **Doctor Consultation Cockpit (`DoctorConsultationStation.tsx`)**:
  - Top banner with triage priority badge and patient vitals.
  - Column 1: AI synthesized SOCRATES HPI narrative and past clinical history.
  - Column 2: Reconciled medication grid with dosage, timing, and source document tags.
  - Column 3: Abnormal lab highlights (e.g. HbA1c 9.2%, Troponin-I Elevated) and AYUSH Prakriti chart.
  - Bottom action bar: Doctor verification checkbox and custom prescription/notes textarea.

---

## 14. Data Flow & Lifecycle

```
[Patient enters Kiosk] ──> [Demographics Captured] ──> POST /api/patients
                                                            │
[Session Initialized] <─────────────────────────────────────┘
        │
        ▼ POST /api/patients/{id}/sessions
[Conversational Interview] ──> POST /api/chat/history-interview ──> Stores in conversations table
        │
        ▼ POST /api/documents
[Physical Document Scanned] ──> POST /api/ocr/digitize-document ──> Stores in medical_documents
        │
        ▼
[Check-In Complete] ──> POST /api/clinical-histories
        │
        ▼
[Doctor opens Consultation Station] ──> POST /api/summary/generate-physician-summary
                                                │
                                                ▼
                                  [Cached in sessions.metadata]
                                                │
                                                ▼
                                  [Rendered in Doctor Cockpit & ABDM R4 Bundle]
```

---

## 15. Error Handling, Resilience & Fallbacks

- **Zero-Crash Design**: Every backend route is wrapped in `try-except` blocks returning meaningful JSON error responses.
- **Database Reconnection**: Uses context-managed SQLite connections with automatic retry.
- **OCR Engine Pre-Warming**: RapidOCR engine is initialized at backend startup (`@app.on_event("startup")`) to eliminate cold-start latency during patient document scanning.
- **LLM Rate-Limiting Fallback**: If Gemini quota is exceeded or API returns 429/500, the system seamlessly activates the deterministic rule engine without throwing client-facing errors.

---

## 16. Performance Optimization Strategies

1. **Lightweight Frontend**: Pure TailwindCSS and Lucide React icons avoid heavy UI library bloat.
2. **On-Device OCR Execution**: RapidOCR runs locally via ONNX Runtime on CPU without roundtrip cloud latency.
3. **Smart Response Caching**: OCR results and physician summaries are keyed by document name and session ID, avoiding redundant AI computation.
4. **Debounced Speech Recognition**: STT listeners throttle audio buffer processing to minimize client CPU utilization.

---

## 17. Security, Privacy & ABDM Compliance

- **ABDM FHIR R4 Standard**: Produces compliant HL7 FHIR JSON bundles ready for Ayushman Bharat Digital Mission integration.
- **Sanitized Upload Filenames**: Regex-based filename sanitization (`re.sub(r'[^a-zA-Z0-9_.-]', '_', filename)`) prevents path traversal.
- **Explicit Consent Checkpoint**: Captures explicit patient consent with ISO timestamp before uploading health data.
- **Zero Hardcoded Secrets**: All API keys are loaded via `.env` and kept strictly server-side.

---

## 18. Current Limitations & Future Enhancements

### Current Limitations
- SQLite is optimized for single-machine deployment; high-volume multi-kiosk setups will benefit from PostgreSQL.
- Web Speech API speech recognition depends on modern browser engines (Chromium/Chrome/Edge).

### Future Enhancements
- Integration of ABDM M1, M2, M3 live sandbox APIs for nationwide health record linking.
- Thermal receipt printer integration via WebUSB / ESC-POS for physical OPD token dispensing.
- Multi-camera document scanner hardware integration with automated cropping and skew correction.
- Edge AI offline LLM deployment (e.g. Med-Gemma on local NPU).
