# 💻 MediKiosk — Complete Setup & Execution Guide

> **Step-by-step setup instructions to run the entire MediKiosk platform on any new laptop or computer (Windows, macOS, or Linux).**

---

## 📋 1. System Requirements & Prerequisites

Before starting, ensure your computer has the following software installed:

| Requirement | Supported Versions | Download Link |
| :--- | :--- | :--- |
| **Python** | Python `3.10.x`, `3.11.x`, or `3.12.x` | [python.org/downloads](https://www.python.org/downloads/) |
| **Node.js** | Node.js `v18.x`, `v20.x`, or `v22.x` LTS | [nodejs.org/en/download](https://nodejs.org/en/download/) |
| **Git** | Any modern version (Optional) | [git-scm.com](https://git-scm.com/) |
| **Browser** | Google Chrome, Microsoft Edge, or Chromium | Recommended for Web Speech API STT/TTS |

> **Note for Windows Users**: During Python installation, make sure to check the box **"Add Python to PATH"**.

---

## 🔑 2. Environment Variables & API Key Configuration

1. In the root directory of the project, create a file named `.env` (or copy `.env.example` to `.env`):
   ```bash
   cp .env.example .env
   ```

2. Open `.env` in any text editor and configure your variables:
   ```env
   # Google Gemini API Key
   # Obtain a free key from Google AI Studio: https://aistudio.google.com
   GEMINI_API_KEY=YOUR_API_KEY_HERE

   # Application URL
   APP_URL=http://localhost:3000
   ```

> **Offline Fallback Guarantee**: If you do not have an internet connection or Gemini API key, leave `GEMINI_API_KEY=YOUR_API_KEY_HERE`. The application will automatically operate using its built-in offline clinical rule engine and on-device RapidOCR!

---

## 🐍 3. Backend Setup (FastAPI + Python)

### Step 1: Open a Terminal in the `backend` Folder
Open your terminal (PowerShell, Command Prompt, or Bash) and navigate to the backend directory:
```bash
cd backend
```

### Step 2: Create and Activate a Python Virtual Environment

- **On Windows (PowerShell / Command Prompt)**:
  ```powershell
  python -m venv venv
  .\venv\Scripts\activate
  ```
  *(If PowerShell gives an execution policy error, run: `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass`)*

- **On macOS / Linux**:
  ```bash
  python3 -m venv venv
  source venv/bin/activate
  ```

### Step 3: Install Python Dependencies
```bash
pip install -r requirement.txt
```
This automatically installs:
- `fastapi` and `uvicorn[standard]`
- `python-dotenv` and `pydantic`
- `google-genai`
- `python-multipart`
- `PyMuPDF`
- `rapidocr-onnxruntime`
- `opencv-python-headless`
- `numpy`

### Step 4: Start the FastAPI Backend Server
```bash
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

You will see output confirming database initialization and OCR pre-warming:
```
STARTUP FUNCTION RUNNING
Database created/connected at: .../backend/medikiosk.db
DATABASE INITIALIZED SUCCESSFULLY
Pre-warming OCR engine...
OCR engine pre-warmed successfully.
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
```

---

## ⚛️ 4. Frontend Setup (React + Vite)

### Step 1: Open a **Second, Separate Terminal**
Leave the backend terminal running and open a **new terminal window** in the root directory:
```bash
cd ..
# You should be in the root directory containing package.json
```

### Step 2: Install Node.js Dependencies
```bash
npm install
```

### Step 3: Start the Vite Frontend Development Server
```bash
npm run dev
```

You will see:
```
  VITE v6.2.3  ready in 240 ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

---

## 🌐 5. Accessing the Application & URLs

Open your browser and navigate to:

| Interface | URL | Description |
| :--- | :--- | :--- |
| **MediKiosk Main Application** | `http://localhost:3000` | 9-step Patient Kiosk, Doctor Cockpit & Triage Queue |
| **FastAPI Backend Root** | `http://127.0.0.1:8000` | Welcome ping message |
| **Interactive API Documentation** | `http://127.0.0.1:8000/docs` | Swagger UI documentation with live testing |
| **Alternative OpenAPI Schema** | `http://127.0.0.1:8000/redoc` | ReDoc API specifications |

---

## 🧪 6. Testing Key Workflows

### A. Testing the Patient Intake Kiosk
1. Open `http://localhost:3000`.
2. Click **Start Check-In**.
3. Select your language (e.g., *Hindi* or *English*).
4. Click **Autofill Demo (Ramesh Kumar - Chest Pain)** to instantly load a pre-configured patient profile.
5. Proceed through consent and select **Allopathy OPD**.
6. On Step 6 (AI Interview), speak into your microphone or tap the touch option pills.
7. On Step 7 (Document Scanning), select **AIIMS Cardiology Prescription** to test instant OCR digitization.
8. Complete review and receive your OPD token!

### B. Testing the Doctor Consultation Station
1. In the top navigation bar, click **Doctor Station**.
2. Notice the AI-synthesized SOCRATES narrative, reconciled medications, and highlighted abnormal lab tests.
3. Check the **Verify Clinical Summary** box and type doctor notes.

### C. Testing the Live Triage Monitor
1. In the top navigation bar, click **Triage Monitor**.
2. Observe active patients categorized into **P1 Emergency**, **P2 Urgent**, and **P3 Routine**.

### D. Testing ABDM FHIR Explorer
1. In the top navigation bar, click **ABDM FHIR Explorer**.
2. Inspect the complete HL7 FHIR R4 Bundle JSON and interactive resource cards.

---

## 🛠️ 7. Troubleshooting & FAQ

#### Q: Port 8000 or Port 3000 is already in use?
- **Backend**: Start Uvicorn on another port: `uvicorn main:app --reload --port 8001` (and update `target` in `vite.config.ts`).
- **Frontend**: Vite will automatically offer port `3001` or specify `npm run dev -- --port 3001`.

#### Q: Web Speech API microphone is not listening?
- Ensure browser permissions for `Microphone` are allowed on `localhost`.
- Chrome or Edge are recommended for best multilingual voice synthesis.

#### Q: RapidOCR ONNX installation note on Linux?
- RapidOCR requires standard C++ runtime libraries (`libgomp1`, `libgl1`). On Ubuntu/Debian: `sudo apt-get install -y libgl1 libgomp1`.
