# 🛠️ MediKiosk — Technology Stack Specification

The following table details every core component, underlying library/framework, and its exact functional purpose in the active MediKiosk implementation.

---

## 📊 Component & Technology Mapping Table

| Component | Technology / Library | Version / Runtime | Purpose in MediKiosk |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | React | `19.0.1` | Core declarative UI component architecture and client-side state management |
| **Frontend Language** | TypeScript | `~5.8.2` | Static type safety, strict interface contracts (`types.ts`), and compile-time verification |
| **Frontend Styling** | TailwindCSS | `4.1.14` | Modern, responsive glassmorphism dark-mode styling and utility classes |
| **Icons & Visuals** | Lucide React | `0.546.0` | Accessible, medical-grade SVG icon library for buttons, alerts, and navigation |
| **UI Motion & Animations** | Motion (Framer Motion) | `12.23.24` | Smooth step transitions, pill selection animations, and alert pulses |
| **Frontend Build Tool** | Vite | `6.2.3` | Ultra-fast local development server, HMR, and `/api` proxy routing to FastAPI |
| **Backend Framework** | FastAPI | `0.110+` | High-performance asynchronous Python REST API framework with automatic OpenAPI/Swagger docs |
| **ASGI Web Server** | Uvicorn (Standard) | `0.28+` | Production-ready asynchronous ASGI server for handling concurrent HTTP requests |
| **Backend Data Validation**| Pydantic | `2.6+` | Strict request/response schema parsing, typing, and validation |
| **Database Engine** | SQLite 3 | Embedded | Zero-configuration, ACID-compliant local relational database (`medikiosk.db`) |
| **Database Connector** | `sqlite3` (Python Standard Library) | Built-in | Native database connection manager with row factory and transaction control |
| **Generative AI Engine** | Google Gemini API (`@google/genai`, `google-genai`) | `gemini-2.5-flash` / `3.6-flash` | Adaptive SOCRATES symptom exploration, clinical summarization, and ABDM FHIR synthesis |
| **On-Device OCR Engine** | RapidOCR (`rapidocr-onnxruntime`) | `1.3+` | High-speed, local CPU-based text detection and recognition on medical documents |
| **Computer Vision Preprocessing** | OpenCV (`opencv-python-headless`) | `4.9+` | Grayscale conversion, CLAHE adaptive contrast enhancement, and Bilateral filtering |
| **PDF Document Rasterizer** | PyMuPDF (`fitz` / `pymupdf`) | `1.23+` | High-resolution rasterization of multi-page medical PDF files into image arrays |
| **Numerical Processing** | NumPy | `1.26+` | High-performance multi-dimensional array operations for image buffers |
| **Text-To-Speech (TTS)** | Web Speech API (`SpeechSynthesis`) | Browser Native | Multilingual voice assistance across 9 Indian languages with acoustic chime cues |
| **Speech-To-Text (STT)** | Web Speech API (`webkitSpeechRecognition`) | Browser Native | Hands-free regional voice transcription for patient symptom descriptions |
| **Audio Feedback Engine** | Web Audio API (`AudioContext`, Oscillator) | Browser Native | Instant auditory feedback and confirmation chimes on kiosk interaction |
| **Alternative Server** | Express.js | `4.21.2` | Secondary fullstack Node/Express server (`server.ts`) for single-port deployments |
| **Environment Management** | `python-dotenv` & `dotenv` | `1.0+` / `17.2.3` | Secure loading of environment variables (`GEMINI_API_KEY`, `APP_URL`) from `.env` |
| **Multipart File Uploads** | `python-multipart` | `0.0.9+` | Handles streaming binary file uploads from camera snapshots and file pickers |
| **Programming Languages** | Python, TypeScript, JavaScript, SQL, HTML5, CSS3 | Multi-language | Fullstack polyglot architecture combining Python data science with modern web technologies |
| **Development Tools** | Node.js, npm, Python Virtual Environment (`venv`), Git | Modern Toolchain | Dependency management, isolated runtime environments, and version control |

---

## 🎯 Architecture Justification Summary

1. **Why FastAPI for Backend?**
   - Python ecosystem gives direct native access to computer vision (`OpenCV`), OCR (`RapidOCR`), PDF rendering (`PyMuPDF`), and AI SDKs (`google-genai`) without inter-process IPC overhead.
   - High throughput via `asyncio` handles simultaneous document uploads and LLM streaming without blocking.

2. **Why React 19 + TypeScript for Kiosk?**
   - Immediate responsive UI feedback essential for touchscreens in public hospital lobbies.
   - TypeScript contracts strictly mirror Pydantic schemas, eliminating data mismatch bugs.

3. **Why On-Device RapidOCR + OpenCV?**
   - Ensures patient document privacy by performing OCR locally on the kiosk machine before transmitting extracted text.
   - Low latency: Preprocessed scans are recognized in milliseconds on standard CPU hardware without cloud upload delays.

4. **Why SQLite for Persistence?**
   - Standalone kiosk terminals require zero-maintenance, zero-dependency embedded persistence that survives system reboots and power outages.
