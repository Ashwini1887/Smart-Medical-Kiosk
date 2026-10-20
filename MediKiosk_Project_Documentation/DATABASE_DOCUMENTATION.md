# 🗄️ MediKiosk — Database Specification & Data Dictionary

> **Detailed documentation of the active SQLite embedded database (`backend/database.py`).**

---

## 📌 1. Database Overview

- **Database Engine**: SQLite 3
- **File Location**: `backend/medikiosk.db`
- **Driver**: Python Standard Library `sqlite3`
- **Row Factory**: `sqlite3.Row` (enables dictionary-like column access)
- **Initialization Mechanism**: Automatic schema generation and non-destructive column migrations via `init_db()` in `backend/database.py` during FastAPI startup.
- **ACID Support**: Full Atomicity, Consistency, Isolation, and Durability on local filesystem.

---

## 📊 2. Entity Relationship Diagram (ERD)

```
┌──────────────────────────────────────┐
│               patients               │
├──────────────────────────────────────┤
│ PK  id               INTEGER         │
│ UK  patient_id       TEXT            │<──────────────┐
│     abha_id          TEXT            │               │
│     name             TEXT            │               │
│     age              INTEGER         │               │
│     gender           TEXT            │               │
│     phone / mobile   TEXT            │               │
│     state            TEXT            │               │
│     department       TEXT            │               │
│     token_number     TEXT            │               │
│     registered_at    TEXT            │               │
│     consent_granted  INTEGER         │               │
│     language         TEXT            │               │
│     created_at       TEXT            │               │
└──────────────────────────────────────┘               │
                   │ 1                                 │
                   │                                   │
                   │ N                                 │
┌──────────────────▼───────────────────┐               │
│               sessions               │               │
├──────────────────────────────────────┤               │
│ PK  id               INTEGER         │               │
│ UK  session_id       TEXT            │<───────┐      │
│ FK  patient_id       TEXT            │────────┼──────┘
│     created_at       TEXT            │        │
│     status           TEXT            │        │
│     metadata         TEXT (JSON)     │        │
└──────────────────────────────────────┘        │
                   │ 1                          │
                   ├────────────────────────────┤
                   │ N                          │
                   ▼                            ▼
┌──────────────────────────────────────┐  ┌──────────────────────────────────────┐
│            conversations             │  │          clinical_histories          │
├──────────────────────────────────────┤  ├──────────────────────────────────────┤
│ PK  id               INTEGER         │  │ PK  id                    INTEGER    │
│ FK  patient_id       TEXT            │  │ FK  patient_id            TEXT       │
│ FK  session_id       TEXT            │  │ FK,UK session_id          TEXT       │
│     role             TEXT            │  │     chief_complaint       TEXT       │
│     message          TEXT            │  │     hpi                   TEXT       │
│     created_at       TEXT            │  │     past_medical_history  TEXT       │
└──────────────────────────────────────┘  │     surgical_history      TEXT       │
                                          │     medications           TEXT       │
                                          │     allergies             TEXT       │
                                          │     family_history        TEXT       │
                                          │     social_history        TEXT       │
                                          │     review_of_systems     TEXT       │
                                          │     red_flags             TEXT       │
                                          │     updated_at            TEXT       │
                                          └──────────────────────────────────────┘
                                                        │
                                                        ▼
                                          ┌──────────────────────────────────────┐
                                          │          medical_documents           │
                                          ├──────────────────────────────────────┤
                                          │ PK  id                    INTEGER    │
                                          │ UK  document_id           TEXT       │
                                          │ FK  patient_id            TEXT       │
                                          │ FK  session_id            TEXT       │
                                          │     file_name             TEXT       │
                                          │     document_type         TEXT       │
                                          │     file_path             TEXT       │
                                          │     upload_timestamp      TEXT       │
                                          │     processing_status     TEXT       │
                                          │     ocr_text              TEXT       │
                                          │     extraction_result     TEXT (JSON)│
                                          └──────────────────────────────────────┘
```

---

## 📋 3. Tables & Data Dictionary

### Table 1: `patients`
Stores registered patient demographic information, ABHA identity, department routing, and consent records.

| Column Name | Data Type | Constraints | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Auto | Internal surrogate sequence ID |
| `patient_id` | `TEXT` | `UNIQUE NOT NULL` | None | Public identifier (e.g. `PAT-A1B2C3D4`) |
| `abha_id` | `TEXT` | Nullable | `NULL` | Ayushman Bharat Health Account ID |
| `name` | `TEXT` | `NOT NULL` | None | Patient's full legal name |
| `age` | `INTEGER` | `NOT NULL` | None | Age in years |
| `gender` | `TEXT` | `NOT NULL` | None | Gender (`Male`, `Female`, `Other`) |
| `phone` | `TEXT` | Nullable | `NULL` | Primary phone number |
| `mobile` | `TEXT` | Nullable | `NULL` | Mobile number |
| `state` | `TEXT` | Nullable | `NULL` | Patient domicile state |
| `department` | `TEXT` | Nullable | `NULL` | Assigned OPD Department (e.g., `Cardiology`) |
| `token_number` | `TEXT` | Nullable | `NULL` | OPD Queue Token Number (e.g., `OPD-CARD-042`) |
| `registered_at` | `TEXT` | Nullable | `NULL` | Formatted registration timestamp |
| `consent_granted` | `INTEGER` | `NOT NULL` | `0` | Boolean flag (1=True, 0=False) for data consent |
| `language` | `TEXT` | Nullable | `'Hindi'` | Preferred native language code/name |
| `created_at` | `TEXT` | `NOT NULL` | `CURRENT_TIMESTAMP`| Record creation timestamp |

---

### Table 2: `sessions`
Tracks unique kiosk check-in sessions. A single patient can have multiple check-in sessions across different dates or departments.

| Column Name | Data Type | Constraints | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Auto | Internal surrogate sequence ID |
| `session_id` | `TEXT` | `UNIQUE NOT NULL` | None | Public identifier (e.g. `SES-F8E7D6C5`) |
| `patient_id` | `TEXT` | `NOT NULL`, `FOREIGN KEY` | None | References `patients(patient_id)` |
| `created_at` | `TEXT` | `NOT NULL` | `CURRENT_TIMESTAMP`| Session creation timestamp |
| `status` | `TEXT` | `NOT NULL` | `'active'` | Session state (`active`, `completed`, `transferred`) |
| `metadata` | `TEXT` | Nullable | `NULL` | JSON string storing state variables and cached physician summaries |

---

### Table 3: `conversations`
Stores every dialogue turn between the patient and the AI Intake Assistant during the clinical interview.

| Column Name | Data Type | Constraints | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Auto | Internal surrogate sequence ID |
| `patient_id` | `TEXT` | `NOT NULL`, `FOREIGN KEY` | None | References `patients(patient_id)` |
| `session_id` | `TEXT` | `NOT NULL`, `FOREIGN KEY` | None | References `sessions(session_id)` |
| `role` | `TEXT` | `NOT NULL` | None | Message sender: `'user'` or `'assistant'` |
| `message` | `TEXT` | `NOT NULL` | None | The spoken/typed text content |
| `created_at` | `TEXT` | `NOT NULL` | `CURRENT_TIMESTAMP`| Message timestamp |

---

### Table 4: `clinical_histories`
Stores the structured clinical data synthesized from patient conversation and questionnaire responses.

| Column Name | Data Type | Constraints | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Auto | Internal surrogate sequence ID |
| `patient_id` | `TEXT` | `NOT NULL`, `FOREIGN KEY` | None | References `patients(patient_id)` |
| `session_id` | `TEXT` | `UNIQUE NOT NULL`, `FOREIGN KEY` | None | References `sessions(session_id)` |
| `chief_complaint` | `TEXT` | Nullable | `NULL` | Primary complaint (e.g., `Chest Pain`) |
| `hpi` | `TEXT` | Nullable | `NULL` | History of Present Illness narrative |
| `past_medical_history`| `TEXT` | Nullable | `NULL` | Known chronic illnesses (HTN, Diabetes) |
| `surgical_history` | `TEXT` | Nullable | `NULL` | Prior surgeries or interventions |
| `medications` | `TEXT` | Nullable | `NULL` | Self-reported active medications |
| `allergies` | `TEXT` | Nullable | `NULL` | Drug/food allergies |
| `family_history` | `TEXT` | Nullable | `NULL` | Hereditary conditions |
| `social_history` | `TEXT` | Nullable | `NULL` | Diet, smoking, alcohol use |
| `review_of_systems` | `TEXT` | Nullable | `NULL` | Organ systems review summary |
| `red_flags` | `TEXT` | Nullable | `NULL` | High-priority clinical flags detected |
| `updated_at` | `TEXT` | `NOT NULL` | `CURRENT_TIMESTAMP`| Last update timestamp |

---

### Table 5: `medical_documents`
Tracks all physical medical records scanned or uploaded during the check-in session.

| Column Name | Data Type | Constraints | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Auto | Internal surrogate sequence ID |
| `document_id` | `TEXT` | `UNIQUE NOT NULL` | None | Public identifier (e.g. `DOC-99A8B7C6`) |
| `patient_id` | `TEXT` | `NOT NULL`, `FOREIGN KEY` | None | References `patients(patient_id)` |
| `session_id` | `TEXT` | `NOT NULL`, `FOREIGN KEY` | None | References `sessions(session_id)` |
| `file_name` | `TEXT` | `NOT NULL` | None | Original upload filename |
| `document_type` | `TEXT` | `NOT NULL` | None | Type: `Prescription`, `Lab Report`, `Discharge Summary`, `Imaging/Diagnostic`, `AYUSH Record` |
| `file_path` | `TEXT` | `NOT NULL` | None | Absolute path to stored file on disk |
| `upload_timestamp`| `TEXT` | `NOT NULL` | `CURRENT_TIMESTAMP`| Upload timestamp |
| `processing_status`| `TEXT` | `NOT NULL` | `'pending'` | State: `'pending'`, `'completed'`, `'failed'` |
| `ocr_text` | `TEXT` | Nullable | `NULL` | Raw text extracted by RapidOCR |
| `extraction_result`| `TEXT` | Nullable | `NULL` | JSON string containing parsed medications, labs, diagnoses, and alerts |

---

## ⚙️ 4. How Backend Interacts with SQLite

1. **Connection Pooling & Row Factory**:
   ```python
   def get_connection():
       conn = sqlite3.connect(DB_PATH)
       conn.row_factory = sqlite3.Row
       return conn
   ```
2. **Atomic Transactions & Upserts**:
   - `ON CONFLICT(session_id) DO UPDATE` patterns are used on `clinical_histories` so multiple conversational turns update the existing session history without creating orphaned rows.
3. **Caching & Reusability**:
   - Before executing OCR or Gemini LLM summarization, the backend queries `medical_documents` and `sessions.metadata`. If already computed, cached results are returned immediately in sub-5ms.
