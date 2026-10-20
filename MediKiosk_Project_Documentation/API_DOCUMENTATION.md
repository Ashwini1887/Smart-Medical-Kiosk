# 📡 MediKiosk — REST API Specification

> **Official catalog of all 19 verified endpoints implemented in `backend/main.py`.**  
> *Base URL: `http://127.0.0.1:8000` (Proxied via frontend at `http://localhost:3000/api`)*

---

## 📑 Summary Table of All Endpoints

| # | Endpoint | Method | Purpose | Input / Parameters | Output Format |
| :-: | :--- | :---: | :--- | :--- | :--- |
| **1** | `/` | `GET` | Welcome / Server verification | None | JSON greeting message |
| **2** | `/api/health` | `GET` | Health check endpoint | None | Backend status message |
| **3** | `/api/patients` | `POST` | Register or update a patient record | JSON: `PatientCreate` | JSON: `PatientResponse` |
| **4** | `/api/patients` | `GET` | Retrieve list of all registered patients | None | JSON: `List[PatientResponse]` |
| **5** | `/api/patients/{patient_id}` | `GET` | Fetch single patient profile by ID | Path: `patient_id` (str) | JSON: `PatientResponse` |
| **6** | `/api/patients/{patient_id}/sessions` | `POST` | Create a new intake session for patient | Path: `patient_id` (str) | JSON: `SessionResponse` |
| **7** | `/api/patients/{patient_id}/sessions` | `GET` | List all sessions for a specific patient | Path: `patient_id` (str) | JSON: `List[SessionResponse]` |
| **8** | `/api/conversations` | `POST` | Persist a user or AI message | JSON: `ConversationMessageCreate` | JSON: `ConversationMessageResponse` |
| **9** | `/api/conversations` | `GET` | Retrieve conversation history for session | Query: `patient_id`, `session_id` | JSON: `List[ConversationMessageResponse]` |
| **10** | `/api/clinical-histories` | `POST` | Upsert structured clinical intake history | JSON: `ClinicalHistoryCreateOrUpdate`| JSON: `ClinicalHistoryResponse` |
| **11** | `/api/clinical-histories` | `GET` | Retrieve clinical history for session | Query: `patient_id`, `session_id` | JSON: `ClinicalHistoryResponse` |
| **12** | `/api/documents` | `POST` | Upload & register a physical document | Multipart Form: file + metadata | JSON: `MedicalDocumentResponse` |
| **13** | `/api/documents` | `GET` | List all uploaded documents for session | Query: `patient_id`, `session_id` | JSON: `List[MedicalDocumentResponse]` |
| **14** | `/api/documents/{document_id}` | `GET` | Get metadata for a specific document | Path: `document_id` (str) | JSON: `MedicalDocumentResponse` |
| **15** | `/api/documents/{document_id}/file` | `GET` | Stream/download physical document file | Path: `document_id` (str) | Binary File Stream (`FileResponse`) |
| **16** | `/api/documents/{document_id}` | `DELETE` | Delete document record and disk file | Path: `document_id` (str) | JSON: `{"success": true, "message": "..."}` |
| **17** | `/api/chat/history-interview` | `POST` | AI conversational clinical intake turn | JSON: `ChatHistoryInterviewRequest` | JSON: `{"success": true, "data": {...}}` |
| **18** | `/api/ocr/digitize-document` | `POST` | OCR & clinical entity extraction | JSON: `OCRDigitizeRequest` | JSON: `{"success": true, "data": {...}}` |
| **19** | `/api/summary/generate-physician-summary`| `POST` | Generate clinical summary & FHIR R4 | JSON: `PhysicianSummaryRequest` | JSON: `{"success": true, "data": {...}}` |

---

## 🔍 Detailed Endpoint Documentation

### 1. Root Ping
- **Endpoint**: `GET /`
- **Purpose**: Verify backend availability.
- **Request**: None
- **Response**:
```json
{
  "message": "Welcome to MediKiosk Backend"
}
```

---

### 2. Health Check
- **Endpoint**: `GET /api/health`
- **Purpose**: Service health monitoring.
- **Request**: None
- **Response**:
```json
{
  "status": "running",
  "message": "MediKiosk backend is working successfully"
}
```

---

### 3. Create or Update Patient
- **Endpoint**: `POST /api/patients`
- **Purpose**: Inserts a new patient or updates existing patient by `patient_id` / `abha_id`.
- **Request Body (`PatientCreate`)**:
```json
{
  "name": "Ramesh Kumar Verma",
  "age": 52,
  "gender": "Male",
  "phone": "9876543210",
  "mobile": "9876543210",
  "language": "Hindi",
  "abha_id": "91-4523-8871-0029",
  "state": "Uttar Pradesh",
  "department": "Cardiology",
  "token_number": "OPD-CARD-042",
  "registered_at": "2026-08-31 10:15 AM",
  "consent_granted": true,
  "patient_id": "PAT-A1B2C3D4"
}
```
- **Response (`PatientResponse`)**:
```json
{
  "patient_id": "PAT-A1B2C3D4",
  "name": "Ramesh Kumar Verma",
  "age": 52,
  "gender": "Male",
  "phone": "9876543210",
  "language": "Hindi",
  "abha_id": "91-4523-8871-0029",
  "mobile": "9876543210",
  "state": "Uttar Pradesh",
  "department": "Cardiology",
  "token_number": "OPD-CARD-042",
  "registered_at": "2026-08-31 10:15 AM",
  "consent_granted": true,
  "created_at": "2026-08-31 10:15:00"
}
```

---

### 4. List All Patients
- **Endpoint**: `GET /api/patients`
- **Purpose**: Fetch all registered patients.
- **Request**: None
- **Response**: `List[PatientResponse]`

---

### 5. Get Patient by ID
- **Endpoint**: `GET /api/patients/{patient_id}`
- **Purpose**: Fetch details for a specific patient.
- **Path Parameters**: `patient_id` (e.g. `PAT-A1B2C3D4`)
- **Response**: `PatientResponse` or `404 Not Found`

---

### 6. Create Intake Session
- **Endpoint**: `POST /api/patients/{patient_id}/sessions`
- **Purpose**: Creates an active intake session linked to a patient.
- **Path Parameters**: `patient_id`
- **Response (`SessionResponse`)**:
```json
{
  "session_id": "SES-F8E7D6C5",
  "patient_id": "PAT-A1B2C3D4",
  "status": "active",
  "created_at": "2026-08-31 10:16:00",
  "metadata": null
}
```

---

### 7. List Patient Sessions
- **Endpoint**: `GET /api/patients/{patient_id}/sessions`
- **Purpose**: Retrieve all previous intake sessions for a patient.
- **Path Parameters**: `patient_id`
- **Response**: `List[SessionResponse]`

---

### 8. Save Conversation Message
- **Endpoint**: `POST /api/conversations`
- **Purpose**: Persist a single conversational turn (`user` or `assistant`) with duplicate check.
- **Request Body (`ConversationMessageCreate`)**:
```json
{
  "patient_id": "PAT-A1B2C3D4",
  "session_id": "SES-F8E7D6C5",
  "role": "user",
  "message": "सीने में बहुत भारीपन और दर्द है जो बाएं हाथ तक जा रहा है"
}
```
- **Response (`ConversationMessageResponse`)**:
```json
{
  "id": 14,
  "patient_id": "PAT-A1B2C3D4",
  "session_id": "SES-F8E7D6C5",
  "role": "user",
  "message": "सीने में बहुत भारीपन और दर्द है जो बाएं हाथ तक जा रहा है",
  "created_at": "2026-08-31 10:17:15"
}
```

---

### 9. Get Conversation History
- **Endpoint**: `GET /api/conversations`
- **Purpose**: Fetch chronological chat transcript for a session.
- **Query Parameters**:
  - `patient_id`: string (required)
  - `session_id`: string (required)
- **Response**: `List[ConversationMessageResponse]`

---

### 10. Upsert Clinical History
- **Endpoint**: `POST /api/clinical-histories`
- **Purpose**: Insert or update structured clinical intake history.
- **Request Body (`ClinicalHistoryCreateOrUpdate`)**:
```json
{
  "patient_id": "PAT-A1B2C3D4",
  "session_id": "SES-F8E7D6C5",
  "chief_complaint": "Acute retrosternal chest pain with radiation",
  "hpi": "Onset 2 days ago, progressive severity, crushing character",
  "past_medical_history": "Hypertension (5 years), Type 2 Diabetes (3 years)",
  "surgical_history": "None",
  "medications": "Tab Amlodipine 5mg OD, Tab Metformin 500mg BD",
  "allergies": "No known drug allergies",
  "family_history": "Father had myocardial infarction at age 58",
  "social_history": "Non-smoker, vegetarian diet",
  "review_of_systems": "Cardiovascular: Dyspnea on exertion; Respiratory: Normal",
  "red_flags": "CRITICAL: Left arm radiating chest pain with exertion"
}
```
- **Response**: `ClinicalHistoryResponse`

---

### 11. Get Clinical History
- **Endpoint**: `GET /api/clinical-histories`
- **Purpose**: Retrieve clinical history for a session.
- **Query Parameters**: `patient_id`, `session_id`
- **Response**: `ClinicalHistoryResponse`

---

### 12. Upload Medical Document
- **Endpoint**: `POST /api/documents`
- **Purpose**: Uploads a physical paper prescription or lab report.
- **Content-Type**: `multipart/form-data`
- **Form Fields**:
  - `patient_id`: string
  - `session_id`: string
  - `document_type`: string (`Prescription` | `Lab Report` | `Discharge Summary` | `Imaging/Diagnostic` | `AYUSH Record`)
  - `file`: binary file (JPEG, PNG, or PDF)
- **Response (`MedicalDocumentResponse`)**:
```json
{
  "document_id": "DOC-99A8B7C6",
  "patient_id": "PAT-A1B2C3D4",
  "session_id": "SES-F8E7D6C5",
  "file_name": "AIIMS_Prescription_Cardiology.jpg",
  "document_type": "Prescription",
  "file_path": ".../backend/uploads/DOC-99A8B7C6_AIIMS_Prescription_Cardiology.jpg",
  "upload_timestamp": "2026-08-31 10:18:22",
  "processing_status": "pending",
  "ocr_text": null,
  "extraction_result": null
}
```

---

### 13. List Session Documents
- **Endpoint**: `GET /api/documents`
- **Purpose**: List all uploaded documents for a session.
- **Query Parameters**: `patient_id`, `session_id`
- **Response**: `List[MedicalDocumentResponse]`

---

### 14. Get Document Details
- **Endpoint**: `GET /api/documents/{document_id}`
- **Path Parameters**: `document_id`
- **Response**: `MedicalDocumentResponse`

---

### 15. Download Document File
- **Endpoint**: `GET /api/documents/{document_id}/file`
- **Path Parameters**: `document_id`
- **Response**: Binary File Stream with original filename header.

---

### 16. Delete Document
- **Endpoint**: `DELETE /api/documents/{document_id}`
- **Path Parameters**: `document_id`
- **Response**:
```json
{
  "success": true,
  "message": "Document deleted successfully"
}
```

---

### 17. Conversational Intake Turn
- **Endpoint**: `POST /api/chat/history-interview`
- **Purpose**: Evaluates conversation history and patient profile to generate the next adaptive clinical question and quick touch pills.
- **Request Body (`ChatHistoryInterviewRequest`)**:
```json
{
  "language": "Hindi",
  "opdMode": "allopathy",
  "messages": [
    { "role": "assistant", "text": "नमस्ते रमेश जी, आपको क्या तकलीफ है?" },
    { "role": "user", "text": "सीने में दर्द हो रहा है" }
  ],
  "patientProfile": {
    "patient_id": "PAT-A1B2C3D4",
    "session_id": "SES-F8E7D6C5",
    "name": "Ramesh Kumar Verma",
    "gender": "Male",
    "age": 52
  },
  "currentHistory": {}
}
```
- **Response**:
```json
{
  "success": true,
  "data": {
    "nextQuestion": "यह दर्द कितने समय से हो रहा है, और क्या यह चलने-फिरने पर बढ़ता है?",
    "nextQuestionEnglish": "How long have you had this pain, and does it worsen on exertion?",
    "audioPromptText": "यह दर्द कितने समय से हो रहा है?",
    "category": "HPI - Duration & Onset",
    "quickOptions": [
      { "label": "1-2 दिनों से (अचानक)", "englishLabel": "1-2 days (Acute)", "value": "1-2 days acute onset" },
      { "label": "1-3 हफ़्तों से", "englishLabel": "1-3 weeks", "value": "1-3 weeks progressive" },
      { "label": "1 महीने से अधिक", "englishLabel": "> 1 month", "value": "More than a month chronic" }
    ],
    "extractedEntities": {
      "chief_complaint": "Chest pain",
      "duration": "Acute",
      "red_flags": "Chest pain under evaluation"
    },
    "redFlag": {
      "isDetected": false,
      "severity": "ROUTINE",
      "alertMessage": "",
      "recommendedAction": ""
    }
  }
}
```

---

### 18. OCR & Clinical Digitization
- **Endpoint**: `POST /api/ocr/digitize-document`
- **Purpose**: Runs OpenCV preprocessing, RapidOCR ONNX, and Gemini structuring on an uploaded base64 image or PDF.
- **Request Body (`OCRDigitizeRequest`)**:
```json
{
  "imageBase64": "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
  "mimeType": "image/jpeg",
  "documentType": "Prescription",
  "patient_id": "PAT-A1B2C3D4",
  "session_id": "SES-F8E7D6C5",
  "fileName": "Prescription_Aug2026.jpg"
}
```
- **Response**:
```json
{
  "success": true,
  "data": {
    "documentType": "Prescription",
    "hospitalOrDoctor": "AIIMS New Delhi - Dept of Cardiology",
    "documentDate": "2026-08-15",
    "diagnoses": ["Hypertension", "Suspected Angina Pectoris"],
    "medications": [
      {
        "name": "Tab Amlodipine",
        "dosage": "5 mg",
        "frequency": "Once daily (Morning)",
        "timing": "After food",
        "duration": "30 days",
        "status": "Active"
      },
      {
        "name": "Tab Sorbitrate (SOS)",
        "dosage": "5 mg",
        "frequency": "Sublingual as needed for severe pain",
        "timing": "SOS",
        "duration": "SOS",
        "status": "Active"
      }
    ],
    "investigations": [],
    "clinicalAlerts": [
      {
        "type": "EMERGENCY_RED_FLAG",
        "severity": "HIGH",
        "message": "Prescription contains SOS Sublingual Nitrate - patient has active ischemic risk."
      }
    ],
    "summary": "AIIMS Cardiology prescription initiating Amlodipine 5mg and SOS Sorbitrate.",
    "rawOcrConfidence": 0.94
  },
  "document_id": "DOC-99A8B7C6"
}
```

---

### 19. Generate Physician Summary & FHIR R4
- **Endpoint**: `POST /api/summary/generate-physician-summary`
- **Purpose**: Synthesizes intake interview, structured history, and digitized documents into a comprehensive clinical summary and ABDM FHIR R4 Bundle.
- **Request Body (`PhysicianSummaryRequest`)**:
```json
{
  "patientProfile": { "patient_id": "PAT-A1B2C3D4", "session_id": "SES-F8E7D6C5", "name": "Ramesh Kumar Verma", "age": 52, "gender": "Male" },
  "historyData": { "chief_complaint": "Crushing chest pain radiating to left arm" },
  "digitizedDocuments": [...],
  "conversationTranscript": [...],
  "opdMode": "allopathy"
}
```
- **Response**:
```json
{
  "success": true,
  "data": {
    "triagePriority": "P1_EMERGENCY",
    "triageReason": "Acute coronary syndrome presentation with crushing retrosternal pain radiating to left arm.",
    "chiefComplaintSummary": "52-year-old male presenting with acute crushing chest pain radiating to left arm for 2 days.",
    "hpiSummary": "Symptoms began 2 days ago with retrosternal heaviness exacerbated on mild exertion.",
    "pastMedicalHistory": ["Hypertension (5 years)", "Type 2 Diabetes Mellitus"],
    "currentMedicationsReconciled": [
      { "name": "Tab Amlodipine", "dosage": "5mg", "frequency": "OD" }
    ],
    "knownAllergies": [],
    "physicianDifferentialConsiderations": [
      "Acute Coronary Syndrome (Unstable Angina / NSTEMI)",
      "Hypertensive Urgency",
      "Gastroesophageal Reflux Disease"
    ],
    "suggestedImmediateNextSteps": [
      "Stat 12-Lead ECG",
      "Cardiac Biomarkers (High-Sensitivity Troponin I & CK-MB)",
      "Immediate Bedside Physician Assessment"
    ],
    "fhirBundleJson": {
      "resourceType": "Bundle",
      "type": "document",
      "entry": [...]
    },
    "generatedAt": "2026-08-31T10:20:00Z"
  }
}
```
