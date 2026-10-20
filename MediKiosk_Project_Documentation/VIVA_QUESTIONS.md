# 🎓 MediKiosk — Viva & Technical Interview Questions & Answers

> **45 implementation-specific Viva questions with concise, easy-to-speak answers designed for hackathon judges, technical evaluators, and project reviews.**

---

## 📑 1. Architecture & System Design

#### Q1: What is the high-level architecture of MediKiosk?
> **Answer**: MediKiosk uses a decoupled client-server architecture consisting of a React 19 single-page frontend running on Vite, a FastAPI asynchronous backend in Python, an embedded SQLite database, and on-device RapidOCR and Google Gemini AI engines.

#### Q2: Why is the backend built with FastAPI instead of Node.js or Django?
> **Answer**: FastAPI provides native, high-performance integration with Python's computer vision and machine learning libraries (OpenCV, RapidOCR, PyMuPDF) while supporting asynchronous I/O and automatic OpenAPI documentation.

#### Q3: How do the frontend and backend communicate?
> **Answer**: The React frontend communicates with FastAPI over REST APIs via a Vite reverse proxy configuration that routes `/api/*` requests to `http://127.0.0.1:8000`.

#### Q4: What makes MediKiosk resilient to network outages?
> **Answer**: MediKiosk features a deterministic offline clinical fallback engine with rule-based regex extraction and local RapidOCR, allowing the kiosk to function even without an internet connection or Gemini API key.

---

## ⚛️ 2. Frontend, React 19 & TypeScript

#### Q5: What version of React is used and why?
> **Answer**: React 19.0.1 is used with TypeScript for strict type-safety, rapid rendering, and modern component lifecycle management.

#### Q6: How is global state managed across the 9 kiosk steps?
> **Answer**: State is centrally orchestrated in `App.tsx` using React hooks (`useState`, `useEffect`) and structured data contracts defined in `types.ts`.

#### Q7: What styling and animation libraries are utilized?
> **Answer**: TailwindCSS 4 for responsive dark-mode styling, Lucide React for medical icons, and Motion for smooth micro-animations.

#### Q8: What are the 4 main application views available in the system?
> **Answer**: The views are the Patient Kiosk (`kiosk_patient`), Doctor Station (`doctor_station`), Live Triage Monitor (`triage_monitor`), and ABDM FHIR Explorer (`abdm_fhir_explorer`).

---

## 🐍 3. Backend & FastAPI

#### Q9: How is FastAPI configured to handle CORS?
> **Answer**: FastAPI uses `CORSMiddleware` configured with `allow_origins=["*"]`, `allow_methods=["*"]`, and `allow_headers=["*"]` to allow seamless kiosk terminal connectivity.

#### Q10: How are request payloads validated in FastAPI?
> **Answer**: Using Pydantic models (such as `PatientCreate`, `OCRDigitizeRequest`, and `PhysicianSummaryRequest`) that enforce data types and return 422 errors on invalid inputs.

#### Q11: How is the database initialized on FastAPI startup?
> **Answer**: Through an `@app.on_event("startup")` hook that calls `init_db()` in `database.py` and pre-warms the RapidOCR engine.

#### Q12: How are uploaded files stored on the server?
> **Answer**: Files are received via `python-multipart` as `UploadFile`, renamed with unique `DOC-XXXXXXXX_` prefixes to prevent collisions, and saved to the `backend/uploads/` directory.

---

## 📡 4. REST APIs

#### Q13: How many REST endpoints are implemented in `main.py`?
> **Answer**: Exactly 19 endpoints covering patients, sessions, chat messages, clinical histories, document storage, OCR processing, and physician summaries.

#### Q14: Which endpoint handles the AI conversational intake turns?
> **Answer**: `POST /api/chat/history-interview`, which accepts messages, language, and patient profile, returning the next adaptive question and touch pills.

#### Q15: Which endpoint generates the physician summary and FHIR bundle?
> **Answer**: `POST /api/summary/generate-physician-summary`, which combines transcripts, history, and digitized documents into a unified clinical brief.

#### Q16: How does the backend prevent duplicate message storage?
> **Answer**: In `POST /api/conversations`, a SQL query checks if an identical message with the same patient, session, and role was recently inserted before creating a new record.

---

## 🗄️ 5. SQLite Database

#### Q17: What database is used and what is its filename?
> **Answer**: SQLite 3, stored in `backend/medikiosk.db`.

#### Q18: What are the 5 core tables in the database?
> **Answer**: `patients`, `sessions`, `conversations`, `clinical_histories`, and `medical_documents`.

#### Q19: How are foreign keys structured in the database?
> **Answer**: `sessions`, `conversations`, `clinical_histories`, and `medical_documents` all link back to `patients(patient_id)` and `sessions(session_id)`.

#### Q20: How does `database.py` handle schema updates without losing data?
> **Answer**: `init_db()` inspects existing columns using `PRAGMA table_info` and issues non-destructive `ALTER TABLE ADD COLUMN` statements for any missing fields.

---

## 🤖 6. Gemini & Generative AI

#### Q21: Which Gemini SDK and models are used?
> **Answer**: The official Google GenAI SDK (`google-genai` in Python, `@google/genai` in Node.js) utilizing `gemini-2.5-flash` and `gemini-3.6-flash`.

#### Q22: What is the SOCRATES clinical framework used in AI prompting?
> **Answer**: A medical history framework assessing Site, Onset, Character, Radiation, Associated symptoms, Timing, Exacerbating factors, and Severity.

#### Q23: Why is the temperature parameter set to 0.1 for summarization?
> **Answer**: Low temperature minimizes creativity and hallucination, ensuring strict factual clinical fidelity based only on provided patient data.

#### Q24: What is an ABDM FHIR R4 Bundle?
> **Answer**: It is a standardized JSON clinical document structure containing Patient, Encounter, Condition, MedicationStatement, and Observation resources compliant with Ayushman Bharat Digital Mission.

---

## 👁️ 7. OCR & Computer Vision

#### Q25: Why did you choose RapidOCR over cloud-based OCR APIs?
> **Answer**: RapidOCR runs locally on the CPU using ONNX Runtime, providing instant sub-200ms recognition, complete patient privacy, zero per-page API costs, and full offline functionality.

#### Q26: What image preprocessing is applied with OpenCV before OCR?
> **Answer**: Grayscale conversion, CLAHE (Contrast Limited Adaptive Histogram Equalization) to enhance faint handwriting, and Bilateral Filtering to remove noise while keeping edges sharp.

#### Q27: How does the system handle multi-page PDF documents?
> **Answer**: PyMuPDF (`fitz`) rasterizes vector PDF pages into high-resolution 300 DPI RGB image arrays before passing them to the OpenCV-RapidOCR pipeline.

#### Q28: How does the system extract structured medicines from raw OCR text?
> **Answer**: Gemini Flash or regex pattern matchers parse raw text lines to extract drug names, dosages, frequencies (OD/BD/TDS), timings, and active statuses.

---

## 🗣️ 8. Multilingual & Voice System

#### Q29: How many Indian languages are supported?
> **Answer**: 9 languages: Hindi, English, Tamil, Telugu, Bengali, Marathi, Gujarati, Kannada, and Punjabi.

#### Q30: How is speech synthesis (TTS) implemented?
> **Answer**: Using the browser's native Web Speech API `SpeechSynthesisUtterance`, mapped to BCP-47 regional voice tags, preceded by an acoustic medical chime.

#### Q31: How is speech recognition (STT) implemented?
> **Answer**: Using `webkitSpeechRecognition`, providing hands-free voice input in the patient's selected native language.

#### Q32: How does the system handle gender-respectful language in Hindi?
> **Answer**: Dynamic templates adapt verbs and honorifics based on patient gender (e.g., "श्रीमती" and "रही हैं" for females vs "श्री" and "रहे हैं" for males).

---

## 🚨 9. Red Flag Detection & Triage

#### Q33: How are Red Flags detected during conversational intake?
> **Answer**: The AI prompt and backend regex rules scan for critical patterns like crushing chest pain, radiation to left arm or jaw, severe dyspnea, and sudden weakness.

#### Q34: What happens when a Red Flag is detected on the kiosk?
> **Answer**: A high-contrast emergency warning banner flashes on the kiosk, audio instructions advise immediate assistance, and the patient is marked as P1 Critical on the Triage Monitor.

#### Q35: What are the three triage priority levels?
> **Answer**: P1 Emergency (Red - Immediate care), P2 Urgent (Yellow - 15-30 min), and P3 Routine (Green - Standard queue).

---

## 🔒 10. Security & Privacy

#### Q36: Where and how are API keys stored?
> **Answer**: Secrets are stored in server-side `.env` files and never exposed in the client-side JavaScript bundle.

#### Q37: How does MediKiosk protect against file upload attacks?
> **Answer**: Filenames are sanitized using regular expressions (`re.sub`) to strip directory traversal sequences (`../`), and stored with unique generated UUIDs.

#### Q38: How is patient consent handled?
> **Answer**: Step 4 of the kiosk explicitly captures and logs the patient's digital consent with an ISO timestamp in the database before uploading medical records.

---

## ⚡ 11. Performance Optimization

#### Q39: How is redundant LLM inference avoided for scanned documents?
> **Answer**: Extracted OCR text and parsed entities are cached in SQLite; subsequent requests for the same document load cached JSON instantly.

#### Q40: What is OCR pre-warming?
> **Answer**: Loading RapidOCR ONNX model weights into RAM during backend startup so that the first patient document scan experiences zero initialization lag.

#### Q41: What is the end-to-end latency for document digitization?
> **Answer**: Under 850 milliseconds on standard consumer CPU hardware.

---

## 🌿 12. Dual OPD & AYUSH Support

#### Q42: What is the dual OPD modality in MediKiosk?
> **Answer**: MediKiosk allows patients to select either Modern Allopathy or AYUSH (Ayurveda) mode, adapting the clinical questions and summary accordingly.

#### Q43: What AYUSH clinical parameters are captured?
> **Answer**: Prakriti (Vata/Pitta/Kapha), Agni (Digestive fire), Koshtha (Bowel habit), and Ahara-Vihara (Diet and lifestyle factors).

#### Q44: How are AYUSH records represented in the Doctor Cockpit?
> **Answer**: Through dedicated AYUSH assessment widgets, Prakriti breakdown charts, and specialized Ayurvedic Chikitsa Patra OCR extraction.

#### Q45: Is the AYUSH data compatible with ABDM FHIR R4?
> **Answer**: Yes, AYUSH observations and diagnoses are encoded as standard FHIR `Observation` and `Condition` resource entries within the generated bundle.
