# 🏥 MediKiosk — AI-Powered Multilingual Patient Intake & Document Digitizer Kiosk

> **An ABDM-Compliant, Dual-OPD (Allopathy & AYUSH) Self-Service Clinical Intake, On-Device OCR & Triage Platform for Indian Public Hospitals.**

---

## 📌 1. Project Purpose & Problem Being Solved

### The Problem in Indian Hospital OPDs
- **Extreme Patient Overcrowding**: Large government hospitals (e.g., AIIMS, Safdarjung, District Civil Hospitals) handle 5,000–10,000+ Outpatient Department (OPD) visits every single day.
- **Severe Time Crunch per Consultation**: Physicians often get only **2 to 3 minutes** per patient. Over 60% of this limited time is wasted on basic demographic querying, manually transcribing handwritten past prescriptions, and decoding disjointed paper lab reports.
- **Language & Literacy Barriers**: Many patients are illiterate, semi-literate, or speak regional vernacular dialects, creating critical communication gaps and missed symptoms.
- **Delayed Emergency Triage**: Patients with life-threatening acute conditions (e.g., crushing chest pain radiating to the left arm, acute dyspnea, hypertensive crises) often wait in standard routine queues unnoticed.
- **Lost Paper Records & Fragmented AYUSH Integration**: Historical paper records are physically damaged or lost. Furthermore, traditional AYUSH health assessments (Prakriti, Agni, Koshtha) lack standardized digital capture alongside modern allopathic records.

### The MediKiosk Solution
**MediKiosk** is a standalone, touchscreen and voice-interactive self-service kiosk placed in hospital OPD waiting areas. It empowers patients to:
1. Check in using their **ABHA ID** (Ayushman Bharat Health Account) or basic demographic details.
2. Interactively converse with an **AI Clinical Intake Engine** in their native Indian language (9 languages supported) using voice (STT/TTS) or touch pills.
3. Automatically digitize and extract clinical entities (medications, diagnoses, abnormal lab values) from physical prescriptions and lab reports using **on-device RapidOCR + OpenCV pre-processing + Gemini AI multimodal extraction**.
4. Detect **Red Flag emergencies** in real time and automatically bump triage priority.
5. Generate an **ABDM-compliant FHIR R4 Bundle** and deliver a structured **Physician Clinical Summary** (SOCRATES framework + reconciled medication list) directly to the attending doctor's screen before the patient enters the consultation room.

---

## 🌟 2. Main Features

- **🗣️ Multilingual Voice & Touch Intake**: Full end-to-end voice synthesis (TTS) and speech recognition (STT) across 9 Indian languages (*Hindi, English, Tamil, Telugu, Bengali, Marathi, Gujarati, Kannada, Punjabi*).
- **🤖 SOCRATES Adaptive AI Clinical Questioning**: Dynamically asks tailored, gender-respectful follow-up questions to explore chief complaints (Site, Onset, Character, Radiation, Associated symptoms, Timing, Exacerbating factors, Severity).
- **🌿 Dual OPD Modality (Allopathy + AYUSH)**: Tailors clinical questioning for standard Allopathy (Cardiology/Medicine) or AYUSH streams (Ayurveda Prakriti, Agni, Koshtha, and Ahara-Vihara).
- **📄 On-Device Intelligent Document Digitizer**: High-speed OCR engine powered by PyMuPDF, OpenCV adaptive preprocessing (CLAHE + Bilateral Filtering), RapidOCR ONNX runtime, and Gemini extraction.
- **🚨 Real-Time Red Flag & Emergency Triage Engine**: Instant detection of high-risk symptoms with visual emergency banners on the kiosk and immediate P1/P2/P3 categorization on the triage monitor.
- **👨‍⚕️ Attending Physician Consultation Station**: A comprehensive doctor cockpit presenting chief complaint narrative, reconciled current vs. past medicines, highlighted abnormal lab flags, differential diagnoses, and one-click physician verification.
- **📊 ABDM & FHIR R4 Standardized Output**: Generates compliant FHIR R4 bundles (Patient, Encounter, Condition, MedicationStatement, Observation, DiagnosticReport) ready for National Health Grid integration.
- **⚡ Dual Mode Architecture with Deterministic Fallbacks**: 100% kiosk operational resilience with an offline-capable rule engine and regex extraction when internet or API keys are unavailable.

---

## 🔄 3. Complete Workflows

### A. Complete Patient Workflow (9-Step Kiosk Check-In)
```
[1. Welcome Screen] ──> [2. Language Selection] ──> [3. Identification / ABHA]
                                                              │
[6. AI Voice/Touch Intake] <── [5. OPD Mode Selection] <── [4. Demographics & Consent]
        │
        ▼
[7. Document Digitization (Optional Scan)] ──> [8. Review & Confirm] ──> [9. Token & Doctor Push]
```

1. **Step 1: Welcome & Audio Prompt**: High-contrast, friendly kiosk introduction with dual voice guidance toggle.
2. **Step 2: Language Selection**: Native language selection from 9 Indian regional languages with instant UI translation.
3. **Step 3: ABHA / Patient Identification**: 14-digit ABHA ID entry, OTP/Demo verification, or manual registration with quick demo autofill profiles.
4. **Step 4: Demographic Verification & Consent**: Patient name, age, gender, phone, department, state, and digital consent logging.
5. **Step 5: OPD Stream Selection**: Choice between Modern Allopathy (General/Cardiology) or AYUSH (Ayurveda/Homeopathy).
6. **Step 6: Conversational Intake Engine**: Dynamic AI-driven interview exploring duration, character, radiation, severity, and associated symptoms via microphone or intuitive quick-choice buttons.
7. **Step 7: Medical Document Digitization**: Optional upload or camera capture of old prescriptions, lab reports, discharge summaries, or AYUSH Chikitsa Patra.
8. **Step 8: Review & Confirm**: Clear summary review of recorded details with ABDM data protection guarantee.
9. **Step 9: OPD Token Generation & Sync**: Patient receives their digital OPD token slip while data is synced to the doctor's station.

---

### B. Doctor / Triage Workflow
```
[Patient Kiosk Intake Completed]
            │
            ▼ (Real-Time WebSocket / REST Polling)
┌─────────────────────────────────────────────────────────────┐
│  LIVE TRIAGE MONITOR (Nursing Staff / Triage Counter)       │
│  - Categorizes queue into P1 (Emergency), P2, P3            │
│  - Displays Red Flag alerts & waiting duration               │
└─────────────────────────────────────────────────────────────┘
            │
            ▼
┌─────────────────────────────────────────────────────────────┐
│  DOCTOR CONSULTATION STATION (Physician Cockpit)            │
│  - Instant patient profile & SOCRATES narrative preview     │
│  - Reconciled medication table with dosage & frequency      │
│  - Critical abnormal lab values highlighted in red/amber    │
│  - Differential diagnostic considerations & AYUSH assessment │
│  - Physician verification & custom clinical notes input     │
└─────────────────────────────────────────────────────────────┘
            │
            ▼
┌─────────────────────────────────────────────────────────────┐
│  ABDM FHIR R4 EXPLORER (Hospital EHR / National Grid)       │
│  - Standardized JSON resources for seamless ABDM exchange   │
└─────────────────────────────────────────────────────────────┘
```

---

## 💻 4. Technology Stack Summary

| Component | Technology / Library | Purpose & Rationale |
| :--- | :--- | :--- |
| **Frontend Framework** | React 19 + TypeScript | High-performance, type-safe reactive single-page user interface |
| **Styling & Icons** | TailwindCSS 4, Lucide React, Motion | Premium glassmorphism dark-mode UI with fluid micro-animations |
| **Build Tool & Dev Server**| Vite 6 | Lightning-fast HMR and proxy routing (`/api` -> `8000`) |
| **Backend API Framework**| FastAPI (Python 3.10+) | High-speed asynchronous REST API with automatic OpenAPI docs |
| **ASGI Web Server** | Uvicorn (Standard) | Lightweight, production-grade asynchronous server |
| **Database** | SQLite 3 (`medikiosk.db`) | Zero-configuration, serverless, ACID-compliant local database |
| **Generative AI Engine** | Google Gemini API (`@google/genai`, `google-genai` Python) | Multimodal clinical entity extraction, adaptive interview & summary generation |
| **OCR Pipeline** | RapidOCR ONNX, OpenCV (`cv2`), PyMuPDF (`fitz`) | High-speed, on-device text detection and image preprocessing |
| **Voice & Speech** | Web Speech API (`SpeechSynthesis` + `webkitSpeechRecognition`) | Native multilingual Text-To-Speech and Speech-To-Text in regional Indian languages |
| **Audio Feedback** | Web Audio API Oscillator | Pleasant hospital chime tones for immediate auditory feedback |

---

## 🏛️ 5. Complete Architecture & Data Flow

```
┌──────────────────────────────────────────────────────────────────────────┐
│                             CLIENT BROWSER                               │
│  ┌────────────────────────────────────────────────────────────────────┐  │
│  │                        React 19 Frontend                           │  │
│  │  - Patient Self-Service Kiosk (9 Steps)                            │  │
│  │  - Doctor Consultation Cockpit                                     │  │
│  │  - Live Triage Queue Monitor                                       │  │
│  │  - ABDM FHIR R4 Bundle Explorer                                    │  │
│  │  - Web Speech Engine (STT / TTS) & Audio Synthesizer               │  │
│  └────────────────────────────────────────────────────────────────────┘  │
└────────────────────────────────────┬─────────────────────────────────────┘
                                     │ HTTP REST Requests (/api/*)
                                     │ (Vite Proxy on Port 3000)
                                     ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                         FASTAPI BACKEND (Port 8000)                      │
│                                                                          │
│  ┌─────────────────────────┐  ┌───────────────────────────────────────┐  │
│  │   REST API Controllers  │  │         Intelligence Engines          │  │
│  │   - /api/patients       │  │  - Gemini 2.5/3.6 Flash Client        │  │
│  │   - /api/conversations  │  │  - RapidOCR ONNX Runtime Engine       │  │
│  │   - /api/clinical-hist  │  │  - OpenCV (CLAHE + Bilateral Filter)  │  │
│  │   - /api/documents      │  │  - PyMuPDF Vector-to-Raster Engine    │  │
│  │   - /api/summary        │  │  - Deterministic Fallback Logic       │  │
│  └────────────┬────────────┘  └───────────────────┬───────────────────┘  │
│               │                                   │                      │
│               ▼                                   ▼                      │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │                     SQLite Database (medikiosk.db)              │    │
│  │   - patients            - sessions        - conversations       │    │
│  │   - clinical_histories  - medical_documents                     │    │
│  └─────────────────────────────────────────────────────────────────┘    │
│                                                                          │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │                     Uploads Disk Storage (/uploads)             │    │
│  │   - Scanned physical images, prescriptions, PDF lab reports     │    │
│  └─────────────────────────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────────────────────────┘
```

---

## 🔍 6. How Subsystems Work

### A. How Frontend and Backend Communicate
1. The frontend (React Vite dev server on port `3000`) proxies all `/api` requests to the FastAPI backend running on `http://127.0.0.1:8000`.
2. When a patient registers, `POST /api/patients` is called, followed by `POST /api/patients/{id}/sessions` to generate unique patient (`PAT-XXXXXXXX`) and session (`SES-XXXXXXXX`) keys.
3. Every conversational turn from the patient is persisted to `/api/conversations` and processed via `POST /api/chat/history-interview`.
4. Medical documents are uploaded via `multipart/form-data` to `/api/documents` and processed by `/api/ocr/digitize-document`.
5. On the Doctor Station, `POST /api/summary/generate-physician-summary` combines profile, interview transcript, and digitized documents into a unified clinical brief and FHIR bundle.

### B. How the OCR Pipeline Works
1. **Document Ingestion**: Accepts JPEG, PNG, or multi-page PDF documents up to 50MB.
2. **PDF Rasterization**: PyMuPDF converts PDF pages into high-resolution RGB image buffers.
3. **OpenCV Preprocessing**:
   - Converts image to single-channel grayscale.
   - Applies **CLAHE (Contrast Limited Adaptive Histogram Equalization)** with `clipLimit=2.0` and `tileGridSize=(8,8)` to enhance faded doctor handwriting and low-contrast thermal printouts.
   - Applies **Bilateral Filtering** (`d=9, sigmaColor=75, sigmaSpace=75`) to remove sensor grain while preserving sharp ink edges.
4. **RapidOCR ONNX Execution**: On-device lightweight text detection and recognition model extracts text line-by-line with bounding boxes and confidence scores.
5. **Gemini Clinical Structuring**: Gemini Flash receives the OCR text and parses it into JSON with diagnoses, structured medications (name, dosage, frequency), and abnormal lab values.

### C. How the AI / LLM Engine Works
- **Model**: `gemini-2.5-flash` / `gemini-3.6-flash` initialized with low temperature (`0.1`) for strict clinical fidelity and zero hallucination.
- **Adaptive SOCRATES Follow-Up**: The model analyzes conversational turns to identify missing dimensions (e.g., if the user stated chest pain, it prompts for radiation to arm or jaw).
- **Graceful Fallback Mode**: If the Gemini API key is not supplied or network connectivity drops, the system automatically falls back to an offline rule-based clinical engine, ensuring 100% kiosk uptime.

### D. How the Database Works
- Uses an embedded SQLite database (`medikiosk.db`) initialized automatically on startup via `init_db()` in `database.py`.
- Enforces relational foreign keys linking `sessions`, `conversations`, `clinical_histories`, and `medical_documents` directly to `patients.patient_id`.
- Stores caching flags and extraction JSON in `medical_documents` and `sessions.metadata` to prevent duplicate LLM calls for repeated document views.

---

## 🚀 7. Step-by-Step Installation & Execution Guide

### Prerequisites
- **Python**: 3.10, 3.11, or 3.12 installed ([python.org](https://www.python.org))
- **Node.js**: v18+ or v20+ LTS installed ([nodejs.org](https://nodejs.org))
- **Git**: Installed (optional)

---

### Step 1: Configure Environment Variables
Create a `.env` file in the project root:
```env
# Google Gemini API Key (Get a free key from https://aistudio.google.com)
GEMINI_API_KEY=YOUR_GEMINI_API_KEY_HERE

# Application URL
APP_URL=http://localhost:3000
```
> *Note: If no API key is provided, MediKiosk will automatically operate in offline deterministic clinical fallback mode.*

---

### Step 2: Setup & Start Backend (FastAPI)
Open a terminal in the project directory:

```bash
# 1. Navigate to backend directory
cd backend

# 2. Create and activate a Python virtual environment
# On Windows (PowerShell / Command Prompt):
python -m venv venv
.\venv\Scripts\activate

# On Linux / macOS:
python3 -m venv venv
source venv/bin/activate

# 3. Install Python dependencies
pip install -r requirement.txt

# 4. Start the FastAPI server on port 8000
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```
Backend will be live at `http://127.0.0.1:8000`. Swagger API docs available at `http://127.0.0.1:8000/docs`.

---

### Step 3: Setup & Start Frontend (React + Vite)
Open a **new, separate terminal** in the project root:

```bash
# 1. Install Node.js dependencies
npm install

# 2. Start the Vite development server
npm run dev
```

---

### Step 4: Access the Application
Open your browser and navigate to:
```
http://localhost:3000
```

- Click **Start Check-In** to experience the 9-step Patient Kiosk.
- Use the top navigation bar to toggle between:
  - 🖥️ **Patient Kiosk**
  - 👨‍⚕️ **Doctor Station**
  - 🚨 **Live Triage Monitor**
  - 📜 **ABDM FHIR Explorer**

---

## 🔒 Security & Privacy Compliance
- **ABDM Compliance**: Formats all clinical records to HL7 FHIR R4 standards.
- **On-Device Data Processing**: RapidOCR runs locally on-device without sending sensitive raw image buffers to third-party non-compliant clouds.
- **Sanitized Uploads**: Uploaded filenames are sanitized against path traversal attacks.
- **No Secret Leakage**: API keys and credentials are strictly stored in local `.env` and never exposed to the client bundle.
