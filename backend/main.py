import sys
import traceback
from io import BytesIO
from PIL import Image
try:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    if hasattr(sys.stderr, "reconfigure"):
        sys.stderr.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

def safe_print(*args, **kwargs):
    try:
        print(*args, **kwargs)
    except Exception:
        try:
            safe_args = [str(a).encode('ascii', errors='backslashreplace').decode('ascii') for a in args]
            print(*safe_args, **kwargs)
        except Exception:
            pass

import os
import json
import base64
import re
from datetime import datetime
from typing import List, Dict, Any, Optional, Set
import uuid
from pydantic import BaseModel, Field
from fastapi import FastAPI, Request, HTTPException, File, UploadFile, Form
# pyrefly: ignore [missing-import]
from fastapi.responses import FileResponse, Response
import urllib.parse
import requests
# pyrefly: ignore [missing-import]
from fastapi.middleware.cors import CORSMiddleware
# pyrefly: ignore [missing-import]
from dotenv import load_dotenv
# pyrefly: ignore [missing-import]
from google import genai
# pyrefly: ignore [missing-import]
from google.genai import types
from database import get_connection, init_db
from medicine_knowledge import get_medicine_use, MEDICINE_KNOWLEDGE
from multilingual_questions import get_multilingual_question_data, get_normalized_lang_name
# pyrefly: ignore [missing-import]
import pymupdf
# pyrefly: ignore [missing-import]
import numpy as np
# pyrefly: ignore [missing-import]
import cv2
# pyrefly: ignore [missing-import]
from rapidocr_onnxruntime import RapidOCR
from pathlib import Path
load_dotenv()
parent_env = Path(__file__).resolve().parent.parent / ".env"
if parent_env.exists():
    load_dotenv(dotenv_path=parent_env)

UPLOAD_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

app = FastAPI(
    title="MediKiosk Backend",
    version="1.0.0"
)

@app.on_event("startup")
def startup():
    print("STARTUP FUNCTION RUNNING", flush=True)
    init_db()
    print("DATABASE INITIALIZED SUCCESSFULLY", flush=True)
    try:
        print("Pre-warming OCR engine...", flush=True)
        get_ocr_engine()
        print("OCR engine pre-warmed successfully.", flush=True)
    except Exception as e:
        print(f"Failed to pre-warm OCR engine: {e}", flush=True)

# CORS configuration to connect frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all for development proxying and direct connection
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic Schemas for Patient and Session system
class PatientCreate(BaseModel):
    name: str
    age: int
    gender: str
    phone: Optional[str] = None
    language: Optional[str] = "Hindi"
    abha_id: Optional[str] = None
    mobile: Optional[str] = None
    state: Optional[str] = None
    department: Optional[str] = None
    token_number: Optional[str] = None
    registered_at: Optional[str] = None
    consent_granted: Optional[bool] = False
    patient_id: Optional[str] = None

class PatientResponse(BaseModel):
    patient_id: str
    name: str
    age: int
    gender: str
    phone: Optional[str] = None
    language: Optional[str] = "Hindi"
    abha_id: Optional[str] = None
    mobile: Optional[str] = None
    state: Optional[str] = None
    department: Optional[str] = None
    token_number: Optional[str] = None
    registered_at: Optional[str] = None
    consent_granted: Optional[bool] = False
    created_at: str

class SessionResponse(BaseModel):
    session_id: str
    patient_id: str
    status: str
    created_at: str
    metadata: Optional[str] = None

class ConversationMessageCreate(BaseModel):
    patient_id: str
    session_id: str
    role: str  # "user" or "assistant"
    message: str

class ConversationMessageResponse(BaseModel):
    id: int
    patient_id: str
    session_id: str
    role: str
    message: str
    created_at: str

class ClinicalHistoryCreateOrUpdate(BaseModel):
    patient_id: str
    session_id: str
    chief_complaint: Optional[str] = None
    hpi: Optional[str] = None
    past_medical_history: Optional[str] = None
    surgical_history: Optional[str] = None
    medications: Optional[str] = None
    allergies: Optional[str] = None
    family_history: Optional[str] = None
    social_history: Optional[str] = None
    review_of_systems: Optional[str] = None
    red_flags: Optional[str] = None

class ClinicalHistoryResponse(BaseModel):
    patient_id: str
    session_id: str
    chief_complaint: Optional[str] = None
    hpi: Optional[str] = None
    past_medical_history: Optional[str] = None
    surgical_history: Optional[str] = None
    medications: Optional[str] = None
    allergies: Optional[str] = None
    family_history: Optional[str] = None
    social_history: Optional[str] = None
    review_of_systems: Optional[str] = None
    red_flags: Optional[str] = None
    updated_at: str

class MedicalDocumentResponse(BaseModel):
    document_id: str
    patient_id: str
    session_id: str
    file_name: str
    document_type: str
    file_path: str
    upload_timestamp: str
    processing_status: str
    ocr_text: Optional[str] = None
    extraction_result: Optional[str] = None

class OCRDigitizeRequest(BaseModel):
    imageBase64: Optional[str] = None
    mimeType: Optional[str] = "image/jpeg"
    documentType: Optional[str] = "auto"
    patient_id: Optional[str] = None
    session_id: Optional[str] = None
    fileName: Optional[str] = None

class PhysicianSummaryRequest(BaseModel):
    patientProfile: Optional[Dict[str, Any]] = None
    historyData: Optional[Dict[str, Any]] = None
    digitizedDocuments: Optional[List[Dict[str, Any]]] = None
    conversationTranscript: Optional[List[Dict[str, Any]]] = None
    opdMode: Optional[str] = "allopathy"

class ChatHistoryInterviewRequest(BaseModel):
    language: Optional[str] = "Hindi"
    opdMode: Optional[str] = "allopathy"
    messages: Optional[List[Dict[str, Any]]] = None
    patientProfile: Optional[Dict[str, Any]] = None
    currentHistory: Optional[Dict[str, Any]] = None

class MedicationReconciliationRequest(BaseModel):
    oldMedications: Optional[List[Any]] = None
    currentMedications: Optional[List[Any]] = None
    patientProfile: Optional[Dict[str, Any]] = None
    clinicalContext: Optional[Dict[str, Any]] = None
    language: Optional[str] = "Hindi"

class TTSRequest(BaseModel):
    text: str
    lang: Optional[str] = "ta"

def chunk_text_for_tts(text: str, max_chunk_len: int = 160) -> List[str]:
    clean = text.strip()
    if len(clean) <= max_chunk_len:
        return [clean]
    # Split on Indian/English punctuation boundaries (danda, period, comma, question, exclamation, newline)
    sentences = re.split(r'([।\.\?\!\,\;\:\n]+)', clean)
    chunks: List[str] = []
    current = ""
    for piece in sentences:
        if not piece:
            continue
        if len(current) + len(piece) <= max_chunk_len:
            current += piece
        else:
            if current.strip():
                chunks.append(current.strip())
            current = piece
    if current.strip():
        chunks.append(current.strip())
    # Sub-split any remaining oversized chunks by words
    final_chunks: List[str] = []
    for c in chunks:
        if len(c) <= max_chunk_len:
            final_chunks.append(c)
        else:
            words = c.split(' ')
            sub = ""
            for w in words:
                if len(sub) + len(w) + 1 <= max_chunk_len:
                    sub = f"{sub} {w}".strip()
                else:
                    if sub:
                        final_chunks.append(sub)
                    sub = w
            if sub:
                final_chunks.append(sub)
    return final_chunks if final_chunks else [clean[:max_chunk_len]]

def synthesize_tts_audio(text: str, lang_code: str = "ta") -> bytes:
    clean_lang = (lang_code or "ta").lower().replace("_", "-").split("-")[0].strip()
    # Map of supported languages: ta, te, bn, mr, gu, kn, pa, hi, en
    supported = {"ta", "te", "bn", "mr", "gu", "kn", "pa", "hi", "en"}
    target_lang = clean_lang if clean_lang in supported else "ta"
    
    chunks = chunk_text_for_tts(text)
    combined = bytearray()
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36"
    }
    
    for chunk in chunks:
        if not chunk.strip():
            continue
        q = urllib.parse.quote(chunk.strip())
        url = f"https://translate.google.com/translate_tts?ie=UTF-8&tl={target_lang}&client=tw-ob&q={q}"
        try:
            resp = requests.get(url, headers=headers, timeout=8)
            if resp.status_code == 200 and resp.content:
                combined.extend(resp.content)
            else:
                print(f"Cloud TTS warning: status {resp.status_code} for {target_lang}", flush=True)
        except Exception as e:
            print(f"Cloud TTS chunk fetch error: {e}", flush=True)
            
    return bytes(combined)

@app.post("/api/tts")
def text_to_speech(req: TTSRequest):
    if not req.text or not req.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty")
    audio_bytes = synthesize_tts_audio(req.text, req.lang or "ta")
    if not audio_bytes:
        raise HTTPException(status_code=500, detail="Failed to synthesize speech audio")
    return Response(content=audio_bytes, media_type="audio/mpeg")

@app.post("/api/patients", response_model=PatientResponse)
def create_patient(patient: PatientCreate):
    try:
        conn = get_connection()
        cursor = conn.cursor()
        
        # Check if patient already exists by patient_id or abha_id
        existing_patient_id = None
        if patient.patient_id:
            cursor.execute("SELECT patient_id FROM patients WHERE patient_id = ?", (patient.patient_id,))
            row = cursor.fetchone()
            if row:
                existing_patient_id = row["patient_id"]
        elif patient.abha_id:
            cursor.execute("SELECT patient_id FROM patients WHERE abha_id = ?", (patient.abha_id,))
            row = cursor.fetchone()
            if row:
                existing_patient_id = row["patient_id"]
                
        if existing_patient_id:
            patient_id = existing_patient_id
            cursor.execute(
                """
                UPDATE patients
                SET name = ?, age = ?, gender = ?, phone = ?, language = ?,
                    mobile = ?, state = ?, department = ?, token_number = ?, registered_at = ?,
                    consent_granted = ?
                WHERE patient_id = ?
                """,
                (
                    patient.name, patient.age, patient.gender, patient.phone, patient.language,
                    patient.mobile, patient.state, patient.department, patient.token_number, patient.registered_at,
                    1 if patient.consent_granted else 0, patient_id
                )
            )
        else:
            patient_id = f"PAT-{uuid.uuid4().hex[:8].upper()}"
            cursor.execute(
                """
                INSERT INTO patients (
                    patient_id, name, age, gender, phone, language, abha_id,
                    mobile, state, department, token_number, registered_at, consent_granted
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    patient_id, patient.name, patient.age, patient.gender, patient.phone, patient.language,
                    patient.abha_id, patient.mobile, patient.state, patient.department, patient.token_number,
                    patient.registered_at, 1 if patient.consent_granted else 0
                )
            )
        conn.commit()
        
        cursor.execute(
            """
            SELECT patient_id, name, age, gender, phone, language, abha_id,
                   mobile, state, department, token_number, registered_at, consent_granted, created_at
            FROM patients WHERE patient_id = ?
            """,
            (patient_id,)
        )
        row = cursor.fetchone()
        conn.close()
        
        if not row:
            raise HTTPException(status_code=500, detail="Failed to retrieve created patient record")
            
        return PatientResponse(
            patient_id=row["patient_id"],
            name=row["name"],
            age=row["age"],
            gender=row["gender"],
            phone=row["phone"],
            language=row["language"],
            abha_id=row["abha_id"],
            mobile=row["mobile"],
            state=row["state"],
            department=row["department"],
            token_number=row["token_number"],
            registered_at=row["registered_at"],
            consent_granted=bool(row["consent_granted"]),
            created_at=row["created_at"]
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@app.get("/api/patients", response_model=List[PatientResponse])
def get_patients():
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT patient_id, name, age, gender, phone, language, abha_id,
                   mobile, state, department, token_number, registered_at, consent_granted, created_at
            FROM patients
            """
        )
        rows = cursor.fetchall()
        conn.close()
        
        return [
            PatientResponse(
                patient_id=row["patient_id"],
                name=row["name"],
                age=row["age"],
                gender=row["gender"],
                phone=row["phone"],
                language=row["language"],
                abha_id=row["abha_id"],
                mobile=row["mobile"],
                state=row["state"],
                department=row["department"],
                token_number=row["token_number"],
                registered_at=row["registered_at"],
                consent_granted=bool(row["consent_granted"]),
                created_at=row["created_at"]
            )
            for row in rows
        ]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@app.get("/api/patients/{patient_id}", response_model=PatientResponse)
def get_patient(patient_id: str):
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT patient_id, name, age, gender, phone, language, abha_id,
                   mobile, state, department, token_number, registered_at, consent_granted, created_at
            FROM patients WHERE patient_id = ?
            """,
            (patient_id,)
        )
        row = cursor.fetchone()
        conn.close()
        
        if not row:
            raise HTTPException(status_code=404, detail="Patient not found")
            
        return PatientResponse(
            patient_id=row["patient_id"],
            name=row["name"],
            age=row["age"],
            gender=row["gender"],
            phone=row["phone"],
            language=row["language"],
            abha_id=row["abha_id"],
            mobile=row["mobile"],
            state=row["state"],
            department=row["department"],
            token_number=row["token_number"],
            registered_at=row["registered_at"],
            consent_granted=bool(row["consent_granted"]),
            created_at=row["created_at"]
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@app.get("/api/patients/{patient_id}/dashboard")
def get_patient_dashboard(patient_id: str, language: str = "en"):
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT patient_id, name, age, gender, phone, language, abha_id,
                   mobile, state, department, token_number, registered_at, consent_granted, created_at
            FROM patients WHERE patient_id = ?
            """,
            (patient_id,)
        )
        patient_row = cursor.fetchone()
        if not patient_row:
            conn.close()
            raise HTTPException(status_code=404, detail="Patient not found")
            
        selected_lang = language or patient_row["language"] or "en"
        lang_code = "en"
        if selected_lang.lower() in ["hi", "hindi"]:
            lang_code = "hi"
        elif selected_lang.lower() in ["ta", "tamil"]:
            lang_code = "ta"
        elif selected_lang.lower() in ["te", "telugu"]:
            lang_code = "te"
        elif selected_lang.lower() in ["bn", "bengali"]:
            lang_code = "bn"
        elif selected_lang.lower() in ["mr", "marathi"]:
            lang_code = "mr"
        elif selected_lang.lower() in ["gu", "gujarati"]:
            lang_code = "gu"
        elif selected_lang.lower() in ["kn", "kannada"]:
            lang_code = "kn"
        elif selected_lang.lower() in ["pa", "punjabi"]:
            lang_code = "pa"
            
        cursor.execute(
            """
            SELECT extraction_result FROM medical_documents
            WHERE patient_id = ?
            ORDER BY id DESC
            """,
            (patient_id,)
        )
        doc_rows = cursor.fetchall()
        conn.close()
        
        prescribed_medicines = []
        seen_names = set()
        
        for row in doc_rows:
            if row["extraction_result"]:
                try:
                    ext = json.loads(row["extraction_result"])
                    meds = ext.get("medications", [])
                    for m in meds:
                        m_name = m.get("name", "").strip()
                        if m_name and m_name.lower() not in seen_names:
                            seen_names.add(m_name.lower())
                            med_info = get_medicine_use(m_name, lang_code)
                            prescribed_medicines.append({
                                "name": m_name,
                                "dosage": m.get("dosage", "1 tablet"),
                                "frequency": m.get("frequency", "As directed"),
                                "duration": m.get("duration", "As directed"),
                                "instructions": m.get("instructions", ""),
                                "uses": med_info["uses"],
                                "language": lang_code,
                                "verificationRequired": med_info["verification_required"],
                                "unconfirmedMessage": med_info["unconfirmed_message"]
                            })
                except Exception:
                    pass
                    
        return {
            "patient": {
                "patient_id": patient_row["patient_id"],
                "name": patient_row["name"],
                "age": patient_row["age"],
                "gender": patient_row["gender"],
                "phone": patient_row["phone"],
                "language": patient_row["language"],
                "abha_id": patient_row["abha_id"],
                "mobile": patient_row["mobile"],
                "state": patient_row["state"],
                "department": patient_row["department"],
                "token_number": patient_row["token_number"],
                "registered_at": patient_row["registered_at"],
                "consent_granted": bool(patient_row["consent_granted"]),
                "created_at": patient_row["created_at"]
            },
            "prescribedMedicines": prescribed_medicines
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@app.post("/api/patients/{patient_id}/sessions", response_model=SessionResponse)
def create_session(patient_id: str):
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT 1 FROM patients WHERE patient_id = ?", (patient_id,))
        if not cursor.fetchone():
            conn.close()
            raise HTTPException(status_code=404, detail="Patient not found")
            
        session_id = f"SES-{uuid.uuid4().hex[:8].upper()}"
        cursor.execute(
            """
            INSERT INTO sessions (session_id, patient_id)
            VALUES (?, ?)
            """,
            (session_id, patient_id)
        )
        conn.commit()
        
        cursor.execute("SELECT session_id, patient_id, status, created_at, metadata FROM sessions WHERE session_id = ?", (session_id,))
        row = cursor.fetchone()
        conn.close()
        
        if not row:
            raise HTTPException(status_code=500, detail="Failed to retrieve created session record")
            
        return SessionResponse(
            session_id=row["session_id"],
            patient_id=row["patient_id"],
            status=row["status"],
            created_at=row["created_at"],
            metadata=row["metadata"]
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@app.get("/api/patients/{patient_id}/sessions", response_model=List[SessionResponse])
def get_patient_sessions(patient_id: str):
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT session_id, patient_id, status, created_at, metadata FROM sessions WHERE patient_id = ? ORDER BY id DESC", (patient_id,))
        rows = cursor.fetchall()
        conn.close()
        
        return [
            SessionResponse(
                session_id=row["session_id"],
                patient_id=row["patient_id"],
                status=row["status"],
                created_at=row["created_at"],
                metadata=row["metadata"]
            )
            for row in rows
        ]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@app.post("/api/conversations", response_model=ConversationMessageResponse)
def save_conversation_message(msg: ConversationMessageCreate):
    try:
        conn = get_connection()
        cursor = conn.cursor()
        
        # Check if patient exists
        cursor.execute("SELECT 1 FROM patients WHERE patient_id = ?", (msg.patient_id,))
        if not cursor.fetchone():
            conn.close()
            raise HTTPException(status_code=404, detail="Patient not found")
            
        # Check if session exists
        cursor.execute("SELECT 1 FROM sessions WHERE session_id = ? AND patient_id = ?", (msg.session_id, msg.patient_id))
        if not cursor.fetchone():
            conn.close()
            raise HTTPException(status_code=404, detail="Session not found for this patient")
            
        # Check for duplicate
        cursor.execute(
            """
            SELECT id FROM conversations
            WHERE patient_id = ? AND session_id = ? AND role = ? AND message = ?
            ORDER BY id DESC LIMIT 1
            """,
            (msg.patient_id, msg.session_id, msg.role, msg.message)
        )
        existing = cursor.fetchone()
        if existing:
            inserted_id = existing["id"]
        else:
            cursor.execute(
                """
                INSERT INTO conversations (patient_id, session_id, role, message)
                VALUES (?, ?, ?, ?)
                """,
                (msg.patient_id, msg.session_id, msg.role, msg.message)
            )
            conn.commit()
            inserted_id = cursor.lastrowid
        cursor.execute(
            "SELECT id, patient_id, session_id, role, message, created_at FROM conversations WHERE id = ?",
            (inserted_id,)
        )
        row = cursor.fetchone()
        conn.close()
        
        if not row:
            raise HTTPException(status_code=500, detail="Failed to retrieve saved message")
            
        return ConversationMessageResponse(
            id=row["id"],
            patient_id=row["patient_id"],
            session_id=row["session_id"],
            role=row["role"],
            message=row["message"],
            created_at=row["created_at"]
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@app.get("/api/conversations", response_model=List[ConversationMessageResponse])
def get_conversation_history(patient_id: str, session_id: str):
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT id, patient_id, session_id, role, message, created_at
            FROM conversations
            WHERE patient_id = ? AND session_id = ?
            ORDER BY id ASC
            """,
            (patient_id, session_id)
        )
        rows = cursor.fetchall()
        conn.close()
        
        return [
            ConversationMessageResponse(
                id=row["id"],
                patient_id=row["patient_id"],
                session_id=row["session_id"],
                role=row["role"],
                message=row["message"],
                created_at=row["created_at"]
            )
            for row in rows
        ]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@app.post("/api/clinical-histories", response_model=ClinicalHistoryResponse)
def save_or_update_clinical_history(history: ClinicalHistoryCreateOrUpdate):
    try:
        conn = get_connection()
        cursor = conn.cursor()
        
        # Check if patient exists
        cursor.execute("SELECT 1 FROM patients WHERE patient_id = ?", (history.patient_id,))
        if not cursor.fetchone():
            conn.close()
            raise HTTPException(status_code=404, detail="Patient not found")
            
        # Check if session exists
        cursor.execute("SELECT 1 FROM sessions WHERE session_id = ? AND patient_id = ?", (history.session_id, history.patient_id))
        if not cursor.fetchone():
            conn.close()
            raise HTTPException(status_code=404, detail="Session not found for this patient")
            
        cursor.execute(
            """
            INSERT INTO clinical_histories (
                patient_id, session_id, chief_complaint, hpi, past_medical_history,
                surgical_history, medications, allergies, family_history,
                social_history, review_of_systems, red_flags
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(session_id) DO UPDATE SET
                chief_complaint=excluded.chief_complaint,
                hpi=excluded.hpi,
                past_medical_history=excluded.past_medical_history,
                surgical_history=excluded.surgical_history,
                medications=excluded.medications,
                allergies=excluded.allergies,
                family_history=excluded.family_history,
                social_history=excluded.social_history,
                review_of_systems=excluded.review_of_systems,
                red_flags=excluded.red_flags,
                updated_at=CURRENT_TIMESTAMP
            """,
            (
                history.patient_id, history.session_id, history.chief_complaint, history.hpi,
                history.past_medical_history, history.surgical_history, history.medications,
                history.allergies, history.family_history, history.social_history,
                history.review_of_systems, history.red_flags
            )
        )
        conn.commit()
        
        cursor.execute(
            """
            SELECT patient_id, session_id, chief_complaint, hpi, past_medical_history,
                   surgical_history, medications, allergies, family_history,
                   social_history, review_of_systems, red_flags, updated_at
               FROM clinical_histories
               WHERE session_id = ?
            """,
            (history.session_id,)
        )
        row = cursor.fetchone()
        conn.close()
        
        if not row:
            raise HTTPException(status_code=500, detail="Failed to retrieve saved clinical history")
            
        return ClinicalHistoryResponse(
            patient_id=row["patient_id"],
            session_id=row["session_id"],
            chief_complaint=row["chief_complaint"],
            hpi=row["hpi"],
            past_medical_history=row["past_medical_history"],
            surgical_history=row["surgical_history"],
            medications=row["medications"],
            allergies=row["allergies"],
            family_history=row["family_history"],
            social_history=row["social_history"],
            review_of_systems=row["review_of_systems"],
            red_flags=row["red_flags"],
            updated_at=row["updated_at"]
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@app.get("/api/clinical-histories", response_model=ClinicalHistoryResponse)
def get_clinical_history(patient_id: str, session_id: str):
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT patient_id, session_id, chief_complaint, hpi, past_medical_history,
                   surgical_history, medications, allergies, family_history,
                   social_history, review_of_systems, red_flags, updated_at
            FROM clinical_histories
            WHERE patient_id = ? AND session_id = ?
            """,
            (patient_id, session_id)
        )
        row = cursor.fetchone()
        conn.close()
        
        if not row:
            raise HTTPException(status_code=404, detail="Clinical history not found for this session")
            
        return ClinicalHistoryResponse(
            patient_id=row["patient_id"],
            session_id=row["session_id"],
            chief_complaint=row["chief_complaint"],
            hpi=row["hpi"],
            past_medical_history=row["past_medical_history"],
            surgical_history=row["surgical_history"],
            medications=row["medications"],
            allergies=row["allergies"],
            family_history=row["family_history"],
            social_history=row["social_history"],
            review_of_systems=row["review_of_systems"],
            red_flags=row["red_flags"],
            updated_at=row["updated_at"]
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@app.post("/api/documents", response_model=MedicalDocumentResponse)
async def upload_document(
    patient_id: str = Form(...),
    session_id: str = Form(...),
    document_type: str = Form(...),
    file: UploadFile = File(...)
):
    try:
        conn = get_connection()
        cursor = conn.cursor()
        
        # Check if patient exists
        cursor.execute("SELECT 1 FROM patients WHERE patient_id = ?", (patient_id,))
        if not cursor.fetchone():
            conn.close()
            raise HTTPException(status_code=404, detail="Patient not found")
            
        # Check if session exists
        cursor.execute("SELECT 1 FROM sessions WHERE session_id = ? AND patient_id = ?", (session_id, patient_id))
        if not cursor.fetchone():
            conn.close()
            raise HTTPException(status_code=404, detail="Session not found for this patient")
        
        # Check document type
        valid_types = ["Prescription", "Lab Report", "Discharge Summary", "Imaging/Diagnostic", "AYUSH Record"]
        if document_type not in valid_types:
            conn.close()
            raise HTTPException(status_code=400, detail=f"Invalid document type. Must be one of: {valid_types}")
            
        document_id = f"DOC-{uuid.uuid4().hex[:8].upper()}"
        
        # Safely preserve original extension but prevent directory traversal
        safe_filename = re.sub(r'[^a-zA-Z0-9_.-]', '_', file.filename)
        stored_filename = f"{document_id}_{safe_filename}"
        file_path = os.path.join(UPLOAD_DIR, stored_filename)
        
        # Save file to disk
        with open(file_path, "wb") as f:
            content = await file.read()
            f.write(content)
            
        # Insert metadata
        cursor.execute(
            """
            INSERT INTO medical_documents (
                document_id, patient_id, session_id, file_name, document_type, file_path, processing_status
            ) VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (document_id, patient_id, session_id, file.filename, document_type, file_path, "pending")
        )
        conn.commit()
        
        # Retrieve saved record
        cursor.execute(
            """
            SELECT document_id, patient_id, session_id, file_name, document_type, file_path,
                   upload_timestamp, processing_status, ocr_text, extraction_result
            FROM medical_documents WHERE document_id = ?
            """,
            (document_id,)
        )
        row = cursor.fetchone()
        conn.close()
        
        if not row:
            raise HTTPException(status_code=500, detail="Failed to retrieve uploaded document record")
            
        return MedicalDocumentResponse(
            document_id=row["document_id"],
            patient_id=row["patient_id"],
            session_id=row["session_id"],
            file_name=row["file_name"],
            document_type=row["document_type"],
            file_path=row["file_path"],
            upload_timestamp=row["upload_timestamp"],
            processing_status=row["processing_status"],
            ocr_text=row["ocr_text"],
            extraction_result=row["extraction_result"]
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to upload document: {str(e)}")

@app.get("/api/documents", response_model=List[MedicalDocumentResponse])
def get_documents(patient_id: str, session_id: str):
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT document_id, patient_id, session_id, file_name, document_type, file_path,
                   upload_timestamp, processing_status, ocr_text, extraction_result
            FROM medical_documents
            WHERE patient_id = ? AND session_id = ?
            ORDER BY id DESC
            """,
            (patient_id, session_id)
        )
        rows = cursor.fetchall()
        conn.close()
        
        return [
            MedicalDocumentResponse(
                document_id=row["document_id"],
                patient_id=row["patient_id"],
                session_id=row["session_id"],
                file_name=row["file_name"],
                document_type=row["document_type"],
                file_path=row["file_path"],
                upload_timestamp=row["upload_timestamp"],
                processing_status=row["processing_status"],
                ocr_text=row["ocr_text"],
                extraction_result=row["extraction_result"]
            )
            for row in rows
        ]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@app.get("/api/documents/{document_id}", response_model=MedicalDocumentResponse)
def get_document(document_id: str):
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT document_id, patient_id, session_id, file_name, document_type, file_path,
                   upload_timestamp, processing_status, ocr_text, extraction_result
            FROM medical_documents WHERE document_id = ?
            """,
            (document_id,)
        )
        row = cursor.fetchone()
        conn.close()
        
        if not row:
            raise HTTPException(status_code=404, detail="Document not found")
            
        return MedicalDocumentResponse(
            document_id=row["document_id"],
            patient_id=row["patient_id"],
            session_id=row["session_id"],
            file_name=row["file_name"],
            document_type=row["document_type"],
            file_path=row["file_path"],
            upload_timestamp=row["upload_timestamp"],
            processing_status=row["processing_status"],
            ocr_text=row["ocr_text"],
            extraction_result=row["extraction_result"]
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@app.get("/api/documents/{document_id}/file")
def download_document_file(document_id: str):
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT file_name, file_path FROM medical_documents WHERE document_id = ?", (document_id,))
        row = cursor.fetchone()
        conn.close()
        
        if not row:
            raise HTTPException(status_code=404, detail="Document not found")
            
        file_path = row["file_path"]
        if not os.path.exists(file_path):
            raise HTTPException(status_code=404, detail="Physical file not found on disk")
            
        return FileResponse(path=file_path, filename=row["file_name"])
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving file: {str(e)}")

@app.delete("/api/documents/{document_id}")
def delete_document(document_id: str):
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT file_path FROM medical_documents WHERE document_id = ?", (document_id,))
        row = cursor.fetchone()
        
        if not row:
            conn.close()
            raise HTTPException(status_code=404, detail="Document not found")
            
        file_path = row["file_path"]
        
        # Delete from database first
        cursor.execute("DELETE FROM medical_documents WHERE document_id = ?", (document_id,))
        conn.commit()
        conn.close()
        
        # Safely delete physical file if exists
        if os.path.exists(file_path):
            try:
                os.remove(file_path)
            except Exception as file_err:
                print(f"Warning: Failed to delete physical file {file_path}: {file_err}")
                
        return {"success": True, "message": "Document deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

# Initialize Gemini Client
api_key = os.getenv("GEMINI_API_KEY")
client = None
if api_key and api_key.strip() and api_key != "MY_GEMINI_API_KEY":
    try:
        client = genai.Client(api_key=api_key)
    except Exception as e:
        print(f"Error initializing Gemini client: {e}")

def get_gemini_client():
    global client
    if not client:
        curr_key = os.getenv("GEMINI_API_KEY")
        if curr_key and curr_key.strip() and curr_key != "MY_GEMINI_API_KEY":
            try:
                client = genai.Client(api_key=curr_key)
            except Exception as e:
                print(f"Error re-initializing Gemini client: {e}")
    return client

ocr_engine = None

def get_ocr_engine():
    global ocr_engine
    if ocr_engine is None:
        try:
            print("Initializing RapidOCR engine...", flush=True)
            ocr_engine = RapidOCR()
            print("RapidOCR engine initialized successfully.", flush=True)
        except Exception as e:
            print(f"Failed to initialize RapidOCR: {e}", flush=True)
    return ocr_engine

# JSON Extraction helper
def extract_json_from_text(raw: str) -> Optional[Any]:
    if not raw:
        return None
    text = raw.strip()
    
    # Strip markdown code fences if present
    if text.startswith("```json"):
        text = text[7:]
        if text.endswith("```"):
            text = text[:-3]
    elif text.startswith("```"):
        text = text[3:]
        if text.endswith("```"):
            text = text[:-3]
    text = text.strip()
    
    # Attempt direct parse
    try:
        return json.loads(text)
    except Exception:
        # Attempt to locate first { and last }
        first_brace = text.find("{")
        last_brace = text.rfind("}")
        if first_brace != -1 and last_brace != -1 and last_brace > first_brace:
            try:
                return json.loads(text[first_brace:last_brace + 1])
            except Exception as e:
                print(f"Regex JSON substring parse failed: {e}")
    return None

# Language Normalizer
def normalize_language(lang: str = "Hindi") -> str:
    if not lang:
        return "Hindi"
    l = lang.lower().strip()
    if l == "hi" or "hindi" in l:
        return "Hindi"
    if l == "en" or "english" in l:
        return "English"
    if l == "ta" or "tamil" in l:
        return "Tamil"
    if l == "te" or "telugu" in l:
        return "Telugu"
    if l == "bn" or "bengali" in l:
        return "Bengali"
    if l == "mr" or "marathi" in l:
        return "Marathi"
    if l == "gu" or "gujarati" in l:
        return "Gujarati"
    if l == "kn" or "kannada" in l:
        return "Kannada"
    if l == "pa" or "punjabi" in l:
        return "Punjabi"
    return "Hindi"

import time

# Circuit Breaker state to prevent waiting on rate-limited/overloaded Gemini API
LAST_GEMINI_FAILURE_TIME = 0.0
GEMINI_CIRCUIT_BROKEN = False
CIRCUIT_BREAKER_COOLDOWN = 60.0 # Bypasses calling Gemini API for 60 seconds after a failure

# Fallback wrapper to try multiple Gemini models in case of 503/Quota limits
def generate_content_with_fallback(ai, contents, config):
    global LAST_GEMINI_FAILURE_TIME, GEMINI_CIRCUIT_BROKEN
    
    current_time = time.time()
    if GEMINI_CIRCUIT_BROKEN:
        if current_time - LAST_GEMINI_FAILURE_TIME < CIRCUIT_BREAKER_COOLDOWN:
            safe_print("Circuit breaker active: Bypassing Gemini API call.", flush=True)
            raise RuntimeError("Gemini API is temporarily unavailable (circuit breaker active)")
        else:
            GEMINI_CIRCUIT_BROKEN = False
            
    models = ["gemini-3.5-flash", "gemini-3.6-flash"]
    last_error = None
    
    for model in models:
        try:
            response = ai.models.generate_content(
                model=model,
                contents=contents,
                config=config
            )
            safe_print(f"Successfully generated content using model: {model}")
            return response
        except Exception as e:
            safe_print(f"Failed to generate content with model {model}: {e}")
            last_error = e
            
    if last_error is not None:
        err_str = str(last_error).lower()
        if "resource_exhausted" in err_str or "quota" in err_str or "503" in err_str or "unavailable" in err_str or "exhausted" in err_str:
            safe_print(f"Quota/Availability error across all models: {last_error}. Tripping circuit breaker.", flush=True)
            GEMINI_CIRCUIT_BROKEN = True
            LAST_GEMINI_FAILURE_TIME = time.time()
        raise last_error
    raise RuntimeError("All Gemini models failed to generate content")

# Deterministic Clinical Fallback Engine for Conversational Intake
def classify_question_category(text: str) -> str:
    text_lower = text.lower()
    
    # Check for duration keywords
    if any(w in text_lower for w in ["how long", "duration", "days", "weeks", "months", "years", "since when", "कितने दिनों", "कब से", "எத்தனை நாட்களாக", "எப்போது", "எத்தனை நாளா", "எவ்வளவு நாளா", "எப்போ இருந்து", "எப்போது முதல்", "எத்தனை நாளாக", "எப்போது இருந்து", "எப்போதிலிருந்து", "எப்போ துவங்கினது", "எத்தனை நாட்களாக", "எப்போது அதிகமாகிறது", "எத்தனை நாளாச்சு", "ఎన్ని రోజులుగా", "ఎప్పటి నుండి", "ఎప్పటినుంచి", "ఎప్పుడు మొదలైంది", "ఎన్ని రోజులనుండి", "ఎన్ని రోజుల నుండి", "কতদিন", "কতদিন ধরে", "কবে থেকে", "কতদিন যাবৎ", "কত দিন ধরে", "কত দিন", "किती दिवसांपासून", "कधीपासून", "किती दिवस झाले", "કેટલા સમયથી", "ક્યારથી", "કેટલા દિવસથી", "ఎಷ್ಟು ದಿನಗಳಿಂದ", "ಯಾವಾಗಿನಿಂದ", "ಎಷ್ಟು ದಿನ", "ಕಾಲದಿಂದ", "ਕਿੰਨੇ ਦਿਨਾਂ", "ਕਦੋਂ ਤੋਂ", "ਕਿੰਨੇ ਦਿਨ"]):
        return "DURATION"
    
    # Check for location keywords
    if any(w in text_lower for w in ["where", "location", "which side", "exact site", "कहां", "जगह", "किस हिस्से", "எங்கு", "எந்த பகுதி", "எங்கே", "ఎక్కడ", "ఏ వైపు", "ఏ భాగంలో", "కోথায়", "কোথায়", "কোন দিকে", "কোন অংশে", "कुठे", "कोणत्या बाजूला", "कोणत्या भागात", "ક્યાં", "કઈ બાજુ", "કયા ભાગમાં", "ಎಲ್ಲಿ", "ಯಾವ ಕಡೆ", "ಯಾವ ಭಾಗದಲ್ಲಿ", "ਕਿੱਥੇ", "ਕਿਹੜੇ ਪਾਸੇ", "ਕਿਹੜੇ ਹਿੱਸੇ"]):
        return "LOCATION"
        
    # Check for severity keywords
    if any(w in text_lower for w in ["severity", "severe", "scale", "1 to 10", "1 से 10", "कितना तेज", "வலி எவ்வளவு", "தீவிரம்", "வலி எப்படி இருக்கு", "తీవ్రత", "ఎంత నొప్పి", "నొప్పి తీవ్రత", "কতটা তীব্র", "কেমন ব্যথা", "তীব্রতা", "तीव्रता", "कसा आहे त्रास", "किती दुखतंय", "કેટલું ગંભીર", "કેટલો દુખાવો", "દુખાવાની તીવ્રતા", "ಎಷ್ಟು ತೀವ್ರ", "ನೋವಿನ ಪ್ರಮಾಣ", "ಎಷ್ಟು ನೋವು", "ਕਿੰਨਾ ਤੇਜ਼", "ਦਰਦ ਕਿੰਨਾ ਹੈ", "ਦਰਦ ਦੀ ਤੀਬਰਤਾ"]):
        return "SEVERITY"
        
    # Check for character keywords
    if any(w in text_lower for w in ["describe the pain", "character", "sharp", "dull", "heavy", "squeezing", "burning", "कैसा दर्द", "चुभन", "जलन", "भारीपन", "दबाव", "பாரமாக", "குத்துவது", "எரிச்சல்", "எப்படிப்பட்ட வலி", "ఎలాంటి నొప్పి", "పోటు", "మంట", "నొప్పి రకం", "কেমন ব্যথা", "ছুঁচ ফোটানো", "জ্বলন", "ভারী ভাব", "कसा त्रास", "सुईसारखे", "जळजळ", "जडपणा", "કેવો દુખાવો", "સોય જેવું", "બળતરા", "ભારેપણું", "ಎಂತಹ ನೋವು", "ಚುಚ್ಚುವಿಕೆ", "ಉರಿ", "ಭಾರ", "ਕਿਹੋ ਜਿਹਾ", "ਸੂਈ ਵਰਗਾ", "ਸੜਨ", "ਭਾਰਾਪਣ"]):
        return "CHARACTER"
        
    # Check for associated symptoms keywords
    if any(w in text_lower for w in ["other symptoms", "associated", "sweating", "vomiting", "palpitations", "shortness of breath", "घबराहट", "पसीना", "उल्टी", "பசினா", "உள்ளி", "வாந்தி", "చెమట", "వాంతి", "ঘাম", "বমি", "ঘাম", "उलटी", "પરસેવો", "ઊલટી", "ಬೆವರು", "ವಾಂತಿ", "ਪਸੀਨਾ", "ਉਲਟੀ"]):
        return "ASSOCIATED_SYMPTOMS"
        
    # Check for radiation keywords
    if any(w in text_lower for w in ["spread", "radiat", "go to", "arm", "jaw", "back", "shoulder", "fells", "फैलता", "जाता", "हात", "कंधे", "पीठ", "गर्दन", "பரவுகிறதா", "கை", "தாடை", "முதுகு", "கழுத்து", "పాకుతుందా", "చేయి", "దవడ", "వెన్ను", "భుజం", "ছড়ায়", "হাত", "চোয়াল", "পিঠ", "কাঁধ", "पसरतो", "खांदा", "पाठीत", "फैलता है", "જાય છે", "હાથ", "જડબું", "પીઠ", "ખભો", "ಹರಡುತ್ತದೆಯೇ", "ತೋಳು", "ದವಡೆ", "ಬೆನ್ನು", "ಹೆಗಲು", "ਫੈਲਦਾ", "ਬਾਂਹ", "ਜਬਾੜਾ", "ਪਿੱਠ", "ਮੋਢਾ"]):
        return "RADIATION"
        
    # Check for allergies keywords
    if any(w in text_lower for w in ["allergy", "allergies", "reaction", "एलर्जी", "ஒவ்வாமை", "அலர்ஜி", "అలర్జీ", "ఎలర్జీ", "এলার্জি", "অ্যালার্জি", "ऍलर्जी", "एलर्जी", "એલર્જી", "ಅಲರ್ಜಿ", "ಎಲರ್ಜಿ", "ਐਲਰਜੀ", "ਐਲਰਜੀਆਂ"]):
        return "ALLERGIES"
        
    # Check for past conditions/meds keywords
    if any(w in text_lower for w in ["past medical", "history", "diabetes", "hypertension", "bp", "sugar", "asthma", "thyroid", "blood pressure", "पहले से", "पुरानी बीमारी", "बीपी", "शुगर", "दमा", "दवा", "சர்க்கரை", "ரத்த அழுத்தம்", "மருந்து", "రక్తపోటు", "షుగర్", "మందులు", "উচ্চ রক্তচাপ", "ডায়াবেটিস", "ওষুধ", "रक्तदाब", "मधुमेह", "औषध", "બ્લડ પ્રેશર", "ડાયાબિટીસ", "દવા", "ರಕ್ತದೊತ್ತಡ", "ಮಧುಮೇಹ", "ಔಷಧಿ", "ਬੀਪੀ", "ਸ਼ੂਗਰ", "ਦਵਾਈ"]):
        return "PAST_HISTORY"

    # Check for Prakriti keywords
    if any(w in text_lower for w in ["weather", "sleep", "prakriti", "प्रकृति", "मौसम", "नींद"]):
        return "PRAKRITI"
        
    # Check for Agni/Koshtha keywords
    if any(w in text_lower for w in ["appetite", "digestion", "constipation", "agni", "koshtha", "भूख", "पाचन", "पेट साफ", "कब्ज"]):
        return "AGNI_KOSHTHA"
        
    # Check for Ahara/Vihara keywords
    if any(w in text_lower for w in ["diet", "lifestyle", "routine", "active", "stress", "ahara", "vihara", "शाकाहारी", "दिनचर्या", "खानपान"]):
        return "AHARA_VIHARA"

    # Default Chief Complaint or General HPI
    return "CHIEF_COMPLAINT"

def is_similar_question(q1: str, q2: str) -> bool:
    if not q1 or not q2:
        return False
    # Normalize strings (remove non-alphanumeric, lowercase)
    norm1 = re.sub(r"[^\w\s]", "", q1.lower()).strip()
    norm2 = re.sub(r"[^\w\s]", "", q2.lower()).strip()
    
    # Classification category comparison
    cat1 = classify_question_category(norm1)
    cat2 = classify_question_category(norm2)
    if cat1 == cat2 and cat1 != "CHIEF_COMPLAINT":
        return True
        
    # Standard Jaccard word intersection
    words1 = set(norm1.split())
    words2 = set(norm2.split())
    if not words1 or not words2:
        return False
    intersection = words1.intersection(words2)
    union = words1.union(words2)
    jaccard = len(intersection) / len(union)
    if jaccard > 0.65:
        return True
        
    return False

def extract_entities_regex(text: str, state: Dict[str, Any]) -> Dict[str, Any]:
    text_lower = text.lower().strip()
    if not text_lower:
        return state
        
    # 1. Chief Complaint
    if not state.get("chief_complaint"):
        complaints = []
        if any(w in text_lower for w in ["chest pain", "heaviness", "tightness", "सीने में दर्द", "छाती में दर्द", "छाती में भारीपन", "நெஞ்சு வலி", "நெஞ்சு பாரம்", "குத்துவது", "గుండె నొప్పి", "ఛాతీ నొప్పి", "বুকে ব্যথা", "বুকে ভার", "छातीत कळ", "छातीत जडपणा", "છાતીમાં દુખાવો", "છાતીમાં ભારેપણું", "ಎದೆ ನೋವು", "ಎದೆಯಲ್ಲಿ ಭಾರ", "ਛਾਤੀ ਵਿੱਚ ਦਰਦ", "ਛਾਤੀ ਵਿੱਚ ਭਾਰਾਪਣ"]):
            complaints.append("Chest pain/heaviness")
        if any(w in text_lower for w in ["fever", "temperature", "chills", "बुखार", "कफ", "कपकपी", "कम्पकम्पी", "காய்ச்சல்", "உடல் சூடு", "జ్వరం", "ఒళ్లు నొప్పులు", "জ্বর", "শরীর ব্যথা", "ताप", "अंगदुखी", "તાવ", "કળતર", "ಜ್ವರ", "ಮೈಕೈ ನೋವು", "ਬੁਖ਼ਾਰ", "ਸਰੀਰ ਦਰਦ"]):
            complaints.append("Fever")
        if any(w in text_lower for w in ["breathless", "shortness of breath", "breathing difficulty", "dyspnea", "सांस फूलना", "दम फूलना", "மூச்சுத் திணறல்", "மூச்சு வாங்குதல்", "ఆయాసం", "శ్వాస ఆడకపోవడం", "শ্বাসকষ্ট", "হাঁফ ধরা", "धाप लागणे", "दम लागणे", "શ્વાસ ચડવો", "શ્વાસ લેવામાં તકલીફ", "ಉಸಿರಾಟದ ತೊಂದರೆ", "ಉಸಿರಾಟದ ತೊಂದರೆ", "ਸਾਹ ਚੜ੍ਹਨਾ", "ਸਾਹ ਲੈਣ ਚ ਤਕਲੀਫ"]):
            complaints.append("Breathlessness")
        if any(w in text_lower for w in ["stomach pain", "abdominal pain", "acidity", "vomiting", "पेट दर्द", "उल्टी", "गैस", "வயிற்று வலி", "வயிற்றுப்போக்கு", "కడుపు నొప్పి", "వాంతులు", "পেটে ব্যথা", "বমি", "পোটাত दुखणे", "मळमळ", "પેટમાં દુખાવો", "ઉલ્ટી", "ಹೊಟ್ಟೆ ನೋವು", "ವಾಂತಿ", "ਪੇਟ ਵਿੱਚ ਦਰਦ", "ਉਲਟੀ"]):
            complaints.append("Abdominal pain")
        if any(w in text_lower for w in ["joint pain", "knee pain", "stiffness", "जोड़ों का दर्द", "घुटने का दर्द", "अकड़न", "மூட்டு வலி", "இறுக்கம்", "కీళ్ల నొప్పులు", "కీళ్ళు బిగుతు", "জয়েন্টে ব্যথা", "জয়েন্ট শক্ত হওয়া", "सांधेदुखी", "सांधे जखडणे", "સાંધાનો દુખાવો", "સાંધા જકડાઈ જવા", "ಕೀಲು ನೋವು", "ಕೀಲು ಬಿಗಿತ", "ਜੋੜਾਂ ਵਿੱਚ ਦਰਦ", "ਜੋੜਾਂ ਦਾ ਅਕੜਾਅ"]):
            complaints.append("Joint pain")
            
        if complaints:
            state["chief_complaint"] = ", ".join(complaints)
        elif len(text.split()) <= 4:
            state["chief_complaint"] = text.strip()

    # 2. Duration
    if not state.get("duration"):
        duration_patterns = [
            r"(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s*(day|week|month|year|hour|din|hafte|mahine|saal|ghante|நாள்|வாரம்|రోజు|వారం|দিন|সপ্তাহ|दिवस|आठवडा|दिवस|અઠવાડિયું|ದಿನ|ವಾರ|ਦਿਨ|ਹਫ਼ਤਾ)s?",
            r"(\d+)\s*-\s*(\d+)\s*(day|week|month|year|hour|din|hafte|mahine|saal|ghante)s?"
        ]
        for pattern in duration_patterns:
            match = re.search(pattern, text_lower)
            if match:
                state["duration"] = match.group(0)
                break

    # 3. Location
    if not state.get("location"):
        if any(w in text_lower for w in ["left side", "right side", "middle", "retrosternal", "center", "बाईं तरफ", "बाईं ओर", "बाई ओर", "दाहिनी तरफ", "मध्य", "बीच में", "இடது பக்கம்", "வலது பக்கம்", "எடమ వైపు", "కుడి వైపు", "বাম দিকে", "ডান দিকে", "डाव्या बाजूला", "उजव्या बाजूला", "ડાબી બાજુ", "જમણી બાજુ", "ಎಡಭಾಗ", "ಬಲಭಾಗ", "ਖੱਬੇ ਪਾਸੇ", "ਸੱਜੇ ਪਾਸੇ"]):
            if any(w in text_lower for w in ["left", "बाईं", "இடது", "எடమ", "বাম", "डाव्या", "ડાબી", "ಎಡ", "ਖੱਬੇ"]):
                state["location"] = "Left side"
            elif any(w in text_lower for w in ["right", "दाहिनी", "வலது", "కుడి", "ডান", "उजव्या", "જમણી", "ಬಲ", "ਸੱਜੇ"]):
                state["location"] = "Right side"
            else:
                state["location"] = "Central/Middle"

    # 4. Severity
    if not state.get("severity"):
        if any(w in text_lower for w in ["severe", "very severe", "unbearable", "high", "worst", "तेज", "बहुत तेज", "असहनीय", "கடுமையான", "மிகவும் கடுமையான", "తీవ్రమైన", "చాలా ఎక్కువ", "তীব্র", "অসহ্য", "तीव्र", "खूप जास्त", "ગંભીર", "અસહ્ય", "ತೀವ್ರ", "ತುಂಬಾ ಹೆಚ್ಚು", "ਬਹੁਤ ਤੇਜ਼", "ਅਸਹਿਣਯੋਗ"]):
            state["severity"] = "Severe"
        elif any(w in text_lower for w in ["mild", "low", "slight", "हल्का", "कम", "லேசான", "கொஞ்சம்", "తక్కువ", "సాధారణ", "সামান্য", "অল্প", "सौम्य", "कमी", "હળવું", "થોડું", "ಮೃದು", "ಸ್ವಲ್ಪ", "ਹਲਕਾ", "ਥੋੜ੍ਹਾ"]):
            state["severity"] = "Mild"
        elif any(w in text_lower for w in ["moderate", "medium", "मध्यम", "नॉर्मल", "நடுத்தர", "మధ్యస్థ", "মাঝারি", "मध्यम", "સાધારણ", "સાધારಣ", "ਠੀਕ-ਠਾਕ"]):
            state["severity"] = "Moderate"
        num_match = re.search(r"\b([1-9]|10)\s*/\s*10\b", text_lower)
        if num_match:
            state["severity"] = f"Scale {num_match.group(1)}/10"

    # 5. Character
    if not state.get("character"):
        char_types = []
        if any(w in text_lower for w in ["sharp", "stabbing", "pricking", "सुई जैसा", "चुभन", "குத்துவது", "போட்டு", "పోటు", "సూదిలాగా", "ছুঁচ ফোটানো", "সুচ ফুটানো", "सुईसारखे", "સોય જેવું", "ચુચ્ચન", "ಚುಚ್ಚುವಿಕೆ", "ਸੂਈ ਵਰਗਾ"]):
            char_types.append("Sharp/Stabbing")
        if any(w in text_lower for w in ["dull", "aching", "constant", "हल्का मीठा", "दबाव", "வலி", "నొప్పి", "ಧಿಮೆ ব্যথা", "मंद वेदना", "દુખાવો", "ಮಂದ ನೋವು", "ਹਲਕਾ ਦਰਦ"]):
            char_types.append("Dull aching")
        if any(w in text_lower for w in ["heavy", "tightness", "squeezing", "choking", "भारीपन", "जकड़न", "दबाव", "பாரம்", "அழுத்தம்", "బరువు", "జకడడం", "ভারী ভাব", "চাপ ধরা", "जडपणा", "ભારેપણું", "દબાણ", "ಭಾರ", "ಬಿಗಿತ", "ਭਾਰਾਪਣ", "ਜਕੜਨ"]):
            char_types.append("Heavy/Squeezing/Tightness")
        if any(w in text_lower for w in ["burning", "heartburn", "acid", "जलन", "गैस", "எரிச்சல்", "மంట", "জ্বলন", "জ্বলুনি", "जळजळ", "બળતરા", "ಉರಿ", "ਸੜਨ"]):
            char_types.append("Burning/Acidity")
        if char_types:
            state["character"] = ", ".join(char_types)

    # 6. Radiation
    if not state.get("radiation"):
        if any(w in text_lower for w in ["spread", "radiat", "go to", "left arm", "jaw", "back", "shoulder", "neck", "fells", "फैलता", "जाता", "हाथ", "कंधे", "पीठ", "गर्दन", "பரவுகிறது", "கை", "தாடை", "முதுகு", "கழுத்து", "పాకుతుంది", "చేయి", "దవడ", "వెన్ను", "భుజం", "ছড়ায়", "হাত", "চোয়াল", "পিঠ", "কাঁধ", "पसरतो", "हात", "खांदा", "पाठ", "ફેલાય", "હાથ", "જડબું", "પીઠ", "ખભો", "ಹರಡುತ್ತದೆ", "ತೋಳು", "ದವಡೆ", "ಬೆನ್ನು", "ಹೆಗಲು", "ਫੈਲਦਾ", "ਬਾਂਹ", "ਜਬਾੜਾ", "ਪਿੱਠ", "ਮੋਢਾ"]):
            parts = []
            if any(w in text_lower for w in ["arm", "हाथ", "கை", "చేయి", "হাত", "हात", "હાથ", "ತೋಳು", "ਬਾਂਹ"]):
                parts.append("Arm")
            if any(w in text_lower for w in ["jaw", "जबड़ा", "தாடை", "దవడ", "চোয়াল", "जबडा", "જડબું", "ದವಡೆ", "ਜਬਾੜਾ"]):
                parts.append("Jaw")
            if any(w in text_lower for w in ["back", "पीठ", "முதுகு", "వెన్ను", "পিঠ", "पाठ", "પીઠ", "ಬೆನ್ನು", "ਪਿੱਠ"]):
                parts.append("Back")
            if any(w in text_lower for w in ["shoulder", "कंधे", "தோள்", "భుజం", "কাঁধ", "खांदा", "ખભો", "ಹೆಗಲು", "ਮੋਢਾ"]):
                parts.append("Shoulder")
            if parts:
                state["radiation"] = f"Spreads to {', '.join(parts)}"
            else:
                state["radiation"] = "Yes, spreads"
        elif any(w in text_lower for w in ["no spread", "does not spread", "only in chest", "नहीं फैलता", "फैलता नहीं", "பரவவில்லை", "పాకడం లేదు", "ছড়ায় না", "पसरत नाही", "ફેલાતો નથી", "ಹರಡುವುದಿಲ್ಲ", "ਨਹੀਂ ਫੈਲਦਾ"]):
            state["radiation"] = "None"

    # 7. Associated Symptoms
    if not state.get("associated_symptoms"):
        symptoms = []
        if any(w in text_lower for w in ["sweat", "sweating", "diaphoresis", "पसीना", "வேர்வை", "చెమట", "ঘাম", "घाम", "પરસેવો", "ಬೆವರು", "ਮੁੜ੍ਹਕਾ"]):
            symptoms.append("Sweating")
        if any(w in text_lower for w in ["nausea", "vomit", "उल्टी", "जी मिचलाना", "வாந்தி", "வாந்தி வருவது போல", "వాంతులు", "కడుపు తిప్పడం", "বমি", "বমি বমি ভাব", "उलटी", "मळमळ", "ઉલટી", "ઉબકા", "ವಾಂತಿ", "ವಾಕರಿಕೆ", "ਉਲਟੀ", "ਜੀ ਕੱਚਾ ਹੋਣਾ"]):
            symptoms.append("Nausea/Vomiting")
        if any(w in text_lower for w in ["breathless", "shortness of breath", "dyspnea", "सांस फूलना", "மூச்சுத் திணறல்", "ஆయాసం", "শ্বাসকষ্ট", "धाप", "શ્વાસ ચડવો", "ಉಸಿರಾಟದ ತೊಂದರೆ", "ਸਾਹ ਚੜ੍ਹਨਾ"]):
            symptoms.append("Shortness of breath")
        if any(w in text_lower for w in ["palpitation", "heart beat", "flutter", "घबराहट", "धड़कन", "படபடப்பு", "గుండె దడ", "बुक धড়ফড়", "धडधड", "ધબકારા", "ಎದೆಬಡಿತ", "ਘਬਰਾਹਟ"]):
            symptoms.append("Palpitations")
        if any(w in text_lower for w in ["giddy", "dizzy", "lightheaded", "चक्कर", "தலைச்சுற்றல்", "కళ్ళు తిరగడం", "মাথা ঘোরা", "चक्कर", "ચક્કર", "ತಲೆಸುತ್ತು", "ਚੱਕਰ"]):
            symptoms.append("Dizziness")
        if symptoms:
            state["associated_symptoms"] = symptoms

    # 8. Past Conditions
    if not state.get("past_conditions"):
        conds = []
        if any(w in text_lower for w in ["hypertension", "htn", "high bp", "blood pressure", "बीपी", "रक्तचाप", "இரத்த அழுத்தம்", "రక్తపోటు", "উচ্চ রক্তচাপ", "रक्तदाब", "બ્લડ પ્રેશર", "ರಕ್ತದೊತ್ತಡ", "ਬੀਪੀ"]):
            conds.append("Hypertension")
        if any(w in text_lower for w in ["diabetes", "dm", "sugar", "diabetic", "शुगर", "मधुमेह", "சர்க்கரை", "షుగర్", "ডায়াবেটিস", "डायबिटीज", "ડાયાબિટીસ", "ಮಧುಮೇಹ", "ਸ਼ੂਗਰ"]):
            conds.append("Diabetes")
        if any(w in text_lower for w in ["asthma", "asthmatic", "copd", "wheez", "दमा", "अस्थमा", "ஆஸ்துமா", "ஆஸ்துமா", "ఆస్తమా", "হাঁপানি", "દમ", "ಉಬ್ಬಸ", "ਦਮਾ"]):
            conds.append("Asthma")
        if any(w in text_lower for w in ["thyroid", "थायराइड", "தைராய்டு", "థైరాయిడ్", "ਥਾਈਰੋਇਡ", "थायरॉईड", "થાયરોઇડ", "ಥೈರಾಯ್ಡ್", "ਥਾਇਰਾਇਡ"]):
            conds.append("Thyroid")
        if any(w in text_lower for w in ["heart", "cardiac", "stent", "bypass", "cabg", "दिल की बीमारी", "இதயம்", "గుండె సమస్య", "হৃদরোগ", "हृदयविकार", "હૃદય રોગ", "ಹೃದಯ ಕಾಯಿಲೆ", "ਦਿਲ ਦੀ ਬੀਮਾਰੀ"]):
            conds.append("Heart Disease")
        if any(w in text_lower for w in ["no bp", "no sugar", "no disease", "no prior", "कोई बीमारी नहीं", "कोई पुरानी बीमारी नहीं", "இல்லை", "లేదు", "নেই", "नाही", "નથી", "ಇಲ್ಲ", "ਨਹੀਂ"]):
            conds.append("None")
        if conds:
            state["past_conditions"] = conds

    # 9. Medications
    if not state.get("medications"):
        meds = []
        for drug in ["telma", "telmisartan", "amlodipine", "glycomet", "metformin", "ecosprin", "aspirin", "clopidogrel", "atorvastatin", "statin", "insulin", "sorbitrate", "pan-d", "pantocid", "pantoprazole"]:
            if drug in text_lower:
                meds.append(drug.capitalize())
        if any(w in text_lower for w in ["no medicine", "no drug", "not taking", "कोई दवा नहीं", "ਦਵਾਈ ਨਹੀਂ"]):
            meds.append("None")
        if meds:
            state["medications"] = meds

    # 10. Allergies
    if not state.get("allergies"):
        if any(w in text_lower for w in ["penicillin", "sulfa", "aspirin", "dust", "pollen", "seafood", "egg"]):
            for allg in ["penicillin", "sulfa", "aspirin", "dust", "pollen", "seafood", "egg"]:
                if allg in text_lower:
                    state["allergies"] = [allg.capitalize()]
        elif any(w in text_lower for w in ["no allergy", "no allergies", "no reactions", "कोई एलर्जी नहीं", "ஒவ்வாமை இல்லை", "అలర్జీ లేదు", "কোনো এলার্জি নেই", "ऍलर्जी नाही", "એલર્જી નથી", "ಅಲರ್ಜಿ ಇಲ್ಲ", "ਕੋਈ ਐਲਰਜੀ ਨਹੀਂ"]):
            state["allergies"] = ["None"]
            
    # AYUSH fields
    # 11. Prakriti
    if not state.get("prakriti"):
        if any(w in text_lower for w in ["kapha", "कफ", "warm weather", "deep sleep", "गहरी नींद", "கபம்", "ఆకలి", "কফ"]):
            state["prakriti"] = "Kapha tendency"
        elif any(w in text_lower for w in ["vata", "वात", "cold weather", "light sleep", "कच्ची नींद", "வாதம்", "నిద్ర", "বাত"]):
            state["prakriti"] = "Vata tendency"
        elif any(w in text_lower for w in ["pitta", "पित्त", "heat", "medium sleep", "मध्यम नींद", "பித்தம்", "చెమట", "পিত্ত"]):
            state["prakriti"] = "Pitta tendency"

    # 12. Agni & Koshtha
    if not state.get("agni_koshtha"):
        if any(w in text_lower for w in ["visham", "constipation", "gas", "कब्ज", "क्रूर", "மலச்சிக்கல்", "మలబద్ధకం", "কোষ্ঠকাঠিন্য"]):
            state["agni_koshtha"] = "Visham Agni / Krura Koshtha"
        elif any(w in text_lower for w in ["manda", "slow digestion", "heavy stomach", "धीमी", "மந்தம்", "అజీర్ణం", "বদহজম"]):
            state["agni_koshtha"] = "Manda Agni"
        elif any(w in text_lower for w in ["sama", "normal digestion", "good digestion", "सामान्य", "சமம்", "జీర్ణక్రియ", "স্বাভাবিক"]):
            state["agni_koshtha"] = "Sama Agni"

    # 13. Ahara & Vihara
    if not state.get("ahara_vihara"):
        if any(w in text_lower for w in ["veg", "vegetarian", "शाकाहारी", "சைவம்", "శాకాహారం", "নিরামিষ"]):
            state["ahara_vihara"] = "Vegetarian"
        elif any(w in text_lower for w in ["non-veg", "nonvegetarian", "मांसाहारी", "அசைவம்", "ಮಾಂಸಾಹಾರಿ", "আমিষ"]):
            state["ahara_vihara"] = "Non-Vegetarian"
            
    return state

def generate_stateful_fallback_question(state: Dict[str, Any], language: str, opd_mode: str, patient_name: str, patient_gender: str, asked_categories: Set[str]) -> Dict[str, Any]:
    norm_lang = normalize_language(language)
    is_female = patient_gender.lower() == "female"
    
    # 1. Chief Complaint
    if not state.get("chief_complaint") and "CHIEF_COMPLAINT" not in asked_categories:
        state["current_category"] = "Chief Complaint"
        cat_key = "CHIEF_COMPLAINT_AYUSH" if opd_mode == "ayush" else "CHIEF_COMPLAINT_ALLOPATHY"
        qdata = get_multilingual_question_data(cat_key, norm_lang, patient_name, is_female)
        return {
            "nextQuestion": qdata["question"],
            "nextQuestionEnglish": qdata["english"],
            "audioPromptText": qdata["audio"],
            "category": "Chief Complaint",
            "quickOptions": qdata["options"],
            "redFlag": { "isDetected": False },
            "extractedEntities": {},
            "isInterviewComplete": False
        }
        
    # 2. Duration
    if not state.get("duration") and "DURATION" not in asked_categories:
        state["current_category"] = "HPI - SOCRATES"
        qdata = get_multilingual_question_data("DURATION", norm_lang, patient_name, is_female)
        return {
            "nextQuestion": qdata["question"],
            "nextQuestionEnglish": qdata["english"],
            "audioPromptText": qdata["audio"],
            "category": "HPI - SOCRATES",
            "quickOptions": qdata["options"],
            "redFlag": { "isDetected": False },
            "extractedEntities": {},
            "isInterviewComplete": False
        }

    # Flow bifurcation: Allopathy vs AYUSH
    if opd_mode != "ayush":
        # 3. Location (relevant for pain)
        if not state.get("location") and "LOCATION" not in asked_categories and any(w in str(state.get("chief_complaint")).lower() for w in ["pain", "heaviness", "tightness"]):
            state["current_category"] = "HPI - SOCRATES"
            qdata = get_multilingual_question_data("LOCATION", norm_lang, patient_name, is_female)
            return {
                "nextQuestion": qdata["question"],
                "nextQuestionEnglish": qdata["english"],
                "audioPromptText": qdata["audio"],
                "category": "HPI - SOCRATES",
                "quickOptions": qdata["options"],
                "redFlag": { "isDetected": False },
                "extractedEntities": {},
                "isInterviewComplete": False
            }

        # 4. Character
        if not state.get("character") and "CHARACTER" not in asked_categories and any(w in str(state.get("chief_complaint")).lower() for w in ["pain", "heaviness", "tightness"]):
            state["current_category"] = "HPI - SOCRATES"
            qdata = get_multilingual_question_data("CHARACTER", norm_lang, patient_name, is_female)
            return {
                "nextQuestion": qdata["question"],
                "nextQuestionEnglish": qdata["english"],
                "audioPromptText": qdata["audio"],
                "category": "HPI - SOCRATES",
                "quickOptions": qdata["options"],
                "redFlag": { "isDetected": False },
                "extractedEntities": {},
                "isInterviewComplete": False
            }

        # 5. Severity
        if not state.get("severity") and "SEVERITY" not in asked_categories and any(w in str(state.get("chief_complaint")).lower() for w in ["pain", "heaviness", "tightness"]):
            state["current_category"] = "HPI - SOCRATES"
            qdata = get_multilingual_question_data("SEVERITY", norm_lang, patient_name, is_female)
            return {
                "nextQuestion": qdata["question"],
                "nextQuestionEnglish": qdata["english"],
                "audioPromptText": qdata["audio"],
                "category": "HPI - SOCRATES",
                "quickOptions": qdata["options"],
                "redFlag": { "isDetected": False },
                "extractedEntities": {},
                "isInterviewComplete": False
            }

        # 6. Radiation
        if not state.get("radiation") and "RADIATION" not in asked_categories and any(w in str(state.get("chief_complaint")).lower() for w in ["pain", "heaviness", "tightness"]):
            state["current_category"] = "HPI - SOCRATES"
            qdata = get_multilingual_question_data("RADIATION", norm_lang, patient_name, is_female)
            return {
                "nextQuestion": qdata["question"],
                "nextQuestionEnglish": qdata["english"],
                "audioPromptText": qdata["audio"],
                "category": "HPI - SOCRATES",
                "quickOptions": qdata["options"],
                "redFlag": { "isDetected": False },
                "extractedEntities": {},
                "isInterviewComplete": False
            }

        # 7. Associated Symptoms
        if not state.get("associated_symptoms") and "ASSOCIATED_SYMPTOMS" not in asked_categories:
            state["current_category"] = "Review of Systems"
            qdata = get_multilingual_question_data("ASSOCIATED_SYMPTOMS", norm_lang, patient_name, is_female)
            return {
                "nextQuestion": qdata["question"],
                "nextQuestionEnglish": qdata["english"],
                "audioPromptText": qdata["audio"],
                "category": "Review of Systems",
                "quickOptions": qdata["options"],
                "redFlag": { "isDetected": False },
                "extractedEntities": {},
                "isInterviewComplete": False
            }

        # 8. Past Conditions & Meds
        if not state.get("past_conditions") and "PAST_HISTORY" not in asked_categories:
            state["current_category"] = "Past History"
            qdata = get_multilingual_question_data("PAST_HISTORY", norm_lang, patient_name, is_female)
            return {
                "nextQuestion": qdata["question"],
                "nextQuestionEnglish": qdata["english"],
                "audioPromptText": qdata["audio"],
                "category": "Past History",
                "quickOptions": qdata["options"],
                "redFlag": { "isDetected": False },
                "extractedEntities": {},
                "isInterviewComplete": False
            }

        # 9. Allergies
        if not state.get("allergies") and "ALLERGIES" not in asked_categories:
            state["current_category"] = "Medications & Allergies"
            qdata = get_multilingual_question_data("ALLERGIES", norm_lang, patient_name, is_female)
            return {
                "nextQuestion": qdata["question"],
                "nextQuestionEnglish": qdata["english"],
                "audioPromptText": qdata["audio"],
                "category": "Medications & Allergies",
                "quickOptions": qdata["options"],
                "redFlag": { "isDetected": False },
                "extractedEntities": {},
                "isInterviewComplete": False
            }

    # AYUSH flow
    else:
        # 3. Prakriti
        if not state.get("prakriti") and "PRAKRITI" not in asked_categories:
            state["current_category"] = "AYUSH Pariksha"
            qdata = get_multilingual_question_data("PRAKRITI", norm_lang, patient_name, is_female)
            return {
                "nextQuestion": qdata["question"],
                "nextQuestionEnglish": qdata["english"],
                "audioPromptText": qdata["audio"],
                "category": "AYUSH Pariksha",
                "quickOptions": qdata["options"],
                "redFlag": { "isDetected": False },
                "extractedEntities": {},
                "isInterviewComplete": False
            }

        # 4. Agni & Koshtha
        if not state.get("agni_koshtha") and "AGNI_KOSHTHA" not in asked_categories:
            state["current_category"] = "AYUSH Pariksha"
            qdata = get_multilingual_question_data("AGNI_KOSHTHA", norm_lang, patient_name, is_female)
            return {
                "nextQuestion": qdata["question"],
                "nextQuestionEnglish": qdata["english"],
                "audioPromptText": qdata["audio"],
                "category": "AYUSH Pariksha",
                "quickOptions": qdata["options"],
                "redFlag": { "isDetected": False },
                "extractedEntities": {},
                "isInterviewComplete": False
            }

        # 5. Ahara & Vihara
        if not state.get("ahara_vihara") and "AHARA_VIHARA" not in asked_categories:
            state["current_category"] = "Lifestyle & Diet"
            qdata = get_multilingual_question_data("AHARA_VIHARA", norm_lang, patient_name, is_female)
            return {
                "nextQuestion": qdata["question"],
                "nextQuestionEnglish": qdata["english"],
                "audioPromptText": qdata["audio"],
                "category": "Lifestyle & Diet",
                "quickOptions": qdata["options"],
                "redFlag": { "isDetected": False },
                "extractedEntities": {},
                "isInterviewComplete": False
            }

        # 6. Past Conditions (AYUSH)
        if not state.get("past_conditions") and "PAST_HISTORY" not in asked_categories:
            state["current_category"] = "Past History"
            qdata = get_multilingual_question_data("PAST_HISTORY", norm_lang, patient_name, is_female)
            return {
                "nextQuestion": qdata["question"],
                "nextQuestionEnglish": qdata["english"],
                "audioPromptText": qdata["audio"],
                "category": "Past History",
                "quickOptions": qdata["options"],
                "redFlag": { "isDetected": False },
                "extractedEntities": {},
                "isInterviewComplete": False
            }

    # All fields completed!
    state["current_category"] = "Concluding Summary"
    qdata = get_multilingual_question_data("CONCLUDING_SUMMARY", norm_lang, patient_name, is_female)
    return {
        "nextQuestion": qdata["question"],
        "nextQuestionEnglish": qdata["english"],
        "audioPromptText": qdata["audio"],
        "category": "Concluding Summary",
        "quickOptions": qdata["options"],
        "redFlag": { "isDetected": False },
        "extractedEntities": {},
        "isInterviewComplete": True
    }

def get_fallback_chat_response(
    messages: List[Dict[str, Any]],
    patient_profile: Dict[str, Any],
    language: str,
    opd_mode: str,
    current_history: Dict[str, Any],
    session_state: Optional[Dict[str, Any]] = None
) -> Dict[str, Any]:
    patient_id = patient_profile.get("patient_id")
    session_id = patient_profile.get("session_id")
    patient_name = patient_profile.get("name", "Patient")
    patient_gender = patient_profile.get("gender", "Male")
    
    # 1. Load state if not provided
    conn = None
    if session_state is None:
        session_state = {}
        try:
            if patient_id and session_id:
                conn = get_connection()
                cursor = conn.cursor()
                cursor.execute("SELECT metadata FROM sessions WHERE session_id = ?", (session_id,))
                row = cursor.fetchone()
                if row and row["metadata"]:
                    try:
                        session_state = json.loads(row["metadata"])
                    except Exception as parse_e:
                        print(f"Error parsing metadata in fallback: {parse_e}")
        except Exception as db_e:
            print(f"Database error loading metadata in fallback: {db_e}")
    else:
        # Create a new connection for database updates if we got state passed in
        try:
            if patient_id and session_id:
                conn = get_connection()
        except Exception as conn_e:
            print(f"Database error establishing connection in fallback: {conn_e}")
        
    if not session_state:
        session_state = {
            "chief_complaint": None,
            "duration": None,
            "location": None,
            "character": None,
            "severity": None,
            "radiation": None,
            "associated_symptoms": None,
            "past_conditions": None,
            "medications": None,
            "allergies": None,
            "prakriti": None,
            "agni_koshtha": None,
            "ahara_vihara": None,
            "questions_asked": [],
            "current_category": "Chief Complaint"
        }
        
    # 2. Merge current_history from frontend if present
    if current_history:
        mapping = {
            "chiefComplaint": "chief_complaint",
            "duration": "duration",
            "onset": "onset",
            "severityScale": "severity",
            "associatedSymptoms": "associated_symptoms",
            "pastMedicalConditions": "past_conditions",
            "currentMedications": "medications",
            "allergies": "allergies"
        }
        for fe_key, be_key in mapping.items():
            val = current_history.get(fe_key)
            if val and not session_state.get(be_key):
                session_state[be_key] = val
                
    # 3. Extract entities from all user/patient messages in the history
    user_msgs = [m for m in messages if (m.get("role") or m.get("sender") or "").lower() in ("user", "patient")]
    for msg in user_msgs:
        msg_text = msg.get("text", "")
        if msg_text:
            session_state = extract_entities_regex(msg_text, session_state)
            
    # 4. Generate next question
    asked_categories = set()
    for q in session_state.get("questions_asked", []):
        asked_categories.add(classify_question_category(q))
        
    result = generate_stateful_fallback_question(
        session_state,
        language,
        opd_mode,
        patient_name,
        patient_gender,
        asked_categories
    )
    
    # 5. Track asked question
    next_q_text = result.get("nextQuestion", "")
    if next_q_text not in session_state["questions_asked"]:
        session_state["questions_asked"].append(next_q_text)
        
    # Merge extractedEntities back to result
    extracted_entities_mapped = {
        "chiefComplaint": session_state.get("chief_complaint"),
        "duration": session_state.get("duration"),
        "onset": session_state.get("onset"),
        "severityScale": session_state.get("severity"),
        "associatedSymptoms": session_state.get("associated_symptoms") or [],
        "pastMedicalConditions": session_state.get("past_conditions") or [],
        "currentMedications": session_state.get("medications") or [],
        "allergies": session_state.get("allergies") or [],
    }
    result["extractedEntities"] = extracted_entities_mapped
    
    # Cache the response for duplicate call checking
    session_state["last_response"] = result
    
    # 6. Save the updated state to DB and update the clinical_histories table
    try:
        if conn and patient_id and session_id:
            cursor = conn.cursor()
            
            # Save assistant message to conversations directly in fallback (Requirement 3)
            cursor.execute(
                """
                SELECT 1 FROM conversations
                WHERE patient_id = ? AND session_id = ? AND role = 'assistant' AND message = ?
                """,
                (patient_id, session_id, next_q_text)
            )
            if not cursor.fetchone():
                cursor.execute(
                    """
                    INSERT INTO conversations (patient_id, session_id, role, message)
                    VALUES (?, ?, ?, ?)
                    """,
                    (patient_id, session_id, 'assistant', next_q_text)
                )
                
            cursor.execute(
                "UPDATE sessions SET metadata = ? WHERE session_id = ?",
                (json.dumps(session_state), session_id)
            )
            
            # Update clinical_histories table so it remains synchronized
            past_med = session_state.get("past_conditions")
            if isinstance(past_med, list):
                past_med = ", ".join(past_med)
            meds = session_state.get("medications")
            if isinstance(meds, list):
                meds = ", ".join(meds)
            allergies = session_state.get("allergies")
            if isinstance(allergies, list):
                allergies = ", ".join(allergies)
            assoc_symptoms = session_state.get("associated_symptoms")
            if isinstance(assoc_symptoms, list):
                assoc_symptoms = ", ".join(assoc_symptoms)
                
            cursor.execute(
                """
                INSERT INTO clinical_histories (
                    patient_id, session_id, chief_complaint, hpi, past_medical_history, medications, allergies, review_of_systems
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(session_id) DO UPDATE SET
                    chief_complaint=excluded.chief_complaint,
                    hpi=excluded.hpi,
                    past_medical_history=excluded.past_medical_history,
                    medications=excluded.medications,
                    allergies=excluded.allergies,
                    review_of_systems=excluded.review_of_systems,
                    updated_at=CURRENT_TIMESTAMP
                """,
                (
                    patient_id, session_id, session_state.get("chief_complaint"),
                    session_state.get("duration") or "", past_med or "", meds or "", allergies or "", assoc_symptoms or ""
                )
            )
            conn.commit()
    except Exception as db_save_e:
        print(f"Error saving session state in fallback: {db_save_e}")
    finally:
        if conn:
            conn.close()
            
    return result

# Deterministic OCR Fallback Engine for Physical Documents
def get_fallback_ocr_response(document_type: str = "auto", real_upload: bool = True) -> Dict[str, Any]:
    if real_upload:
        return {
            "documentType": "Prescription" if document_type == "auto" or not document_type else document_type,
            "documentDate": datetime.now().strftime("%Y-%m-%d"),
            "hospitalOrDoctor": "Unknown",
            "summary": "Could not confidently extract medicines from this document",
            "diagnoses": [],
            "medications": [],
            "investigations": [],
            "clinicalAlerts": [],
            "rawOcrConfidence": 0.0
        }

    is_lab = document_type == "lab"
    is_ayush = document_type == "ayush"
    is_discharge = document_type == "discharge"
    
    if is_lab:
        return {
            "documentType": "Lab Report",
            "documentDate": datetime.now().strftime("%Y-%m-%d"),
            "hospitalOrDoctor": "Dr Lal PathLabs • Clinical Pathology & Biochemistry",
            "summary": "Blood Biochemistry & Lipid Panel showing Elevated Fasting Blood Sugar and High Serum Cholesterol with normal Creatinine.",
            "diagnoses": ["Impaired Fasting Glucose", "Dyslipidemia"],
            "medications": [],
            "investigations": [
                { "testName": "Fasting Blood Sugar (FBS)", "value": "148", "unit": "mg/dL", "referenceRange": "70 - 100", "isAbnormal": True, "flag": "HIGH" },
                { "testName": "HbA1c (Glycated Hemoglobin)", "value": "7.8", "unit": "%", "referenceRange": "< 5.7", "isAbnormal": True, "flag": "HIGH" },
                { "testName": "Serum Total Cholesterol", "value": "235", "unit": "mg/dL", "referenceRange": "< 200", "isAbnormal": True, "flag": "HIGH" },
                { "testName": "Serum Triglycerides", "value": "192", "unit": "mg/dL", "referenceRange": "< 150", "isAbnormal": True, "flag": "HIGH" },
                { "testName": "Serum Creatinine", "value": "0.95", "unit": "mg/dL", "referenceRange": "0.7 - 1.2", "isAbnormal": False, "flag": "NORMAL" },
                { "testName": "Hemoglobin (Hb)", "value": "13.8", "unit": "g/dL", "referenceRange": "13.0 - 17.0", "isAbnormal": False, "flag": "NORMAL" },
            ],
            "clinicalAlerts": [
                { "type": "ABNORMAL_LAB", "severity": "HIGH", "message": "HbA1c 7.8% indicates suboptimal glycemic control over past 3 months." },
                { "type": "ABNORMAL_LAB", "severity": "MEDIUM", "message": "Elevated Fasting Glucose (148 mg/dL) & Serum Cholesterol." },
            ],
            "rawOcrConfidence": 98.2,
        }
        
    if is_ayush:
        return {
            "documentType": "AYUSH Record",
            "documentDate": datetime.now().strftime("%Y-%m-%d"),
            "hospitalOrDoctor": "All India Institute of Ayurveda (AIIA) • Kayachikitsa OPD",
            "summary": "Ayurvedic Chikitsa Patra noting Vata-Kapha Pradhana Hridroga Lakshana, Manda Agni, and Krura Koshtha.",
            "diagnoses": ["Hridroga (Vata-Kaphaja)", "Agnimandya", "Vibandha"],
            "medications": [
                { "name": "Arjunarishta", "dosage": "20ml", "frequency": "BD", "timing": "After food with equal water", "duration": "1 Month", "instructions": "Hridya Rasayana" },
                { "name": "Hridayarnava Rasa", "dosage": "1 Tablet (125mg)", "frequency": "BD", "timing": "With Honey", "duration": "15 Days", "instructions": "Cardioprotective" },
                { "name": "Triphala Churna", "dosage": "3g", "frequency": "HS", "timing": "At bedtime with warm water", "duration": "Continue", "instructions": "Anulomana" },
            ],
            "investigations": [],
            "clinicalAlerts": [
                { "type": "CHRONIC_CONDITION", "severity": "LOW", "message": "Advised Ahara: Pathya (Mudga Yusha, warm food), Apathya (Deep fried, heavy curd)." },
            ],
            "rawOcrConfidence": 96.5,
        }
        
    if is_discharge:
        return {
            "documentType": "Discharge Summary",
            "documentDate": "2025-11-18",
            "hospitalOrDoctor": "National Heart & Lung Apex Institute • Cardiology Unit",
            "summary": "Patient admitted for Non-ST Elevation Acute Coronary Syndrome, stabilized medically with dual antiplatelet and statin therapy.",
            "diagnoses": ["Coronary Artery Disease (CAD)", "Unstable Angina", "Systemic Hypertension"],
            "medications": [
                { "name": "Tab. Ecosprin", "dosage": "75mg", "frequency": "OD", "timing": "Post Lunch", "duration": "Long term", "instructions": "Antiplatelet" },
                { "name": "Tab. Clopidogrel (Clopilet)", "dosage": "75mg", "frequency": "OD", "timing": "Morning", "duration": "1 Year", "instructions": "Antiplatelet" },
                { "name": "Tab. Atorvastatin (Atorva)", "dosage": "40mg", "frequency": "HS", "timing": "At bedtime", "duration": "Continue", "instructions": "Lipid lowering" },
                { "name": "Tab. Metoprolol XL", "dosage": "25mg", "frequency": "OD", "timing": "Morning", "duration": "Continue", "instructions": "Beta blocker" },
            ],
            "investigations": [
                { "testName": "2D Echocardiography", "value": "LVEF 55%, Mild Concentric LVH, No Regional Wall Motion Abnormality", "unit": "", "referenceRange": "Normal >50%", "isAbnormal": False, "flag": "NORMAL" },
                { "testName": "Peak Troponin-I", "value": "0.08", "unit": "ng/mL", "referenceRange": "< 0.04", "isAbnormal": True, "flag": "HIGH" },
            ],
            "clinicalAlerts": [
                { "type": "DRUG_WARNING", "severity": "HIGH", "message": "Patient on Dual Antiplatelet Therapy (Ecosprin + Clopidogrel). Monitor for bleeding signs." },
            ],
            "rawOcrConfidence": 98.9,
        }
        
    # Default Prescription (AIIMS Rx)
    return {
        "documentType": "Prescription",
        "documentDate": datetime.now().strftime("%Y-%m-%d"),
        "hospitalOrDoctor": "AIIMS New Delhi • Department of Cardiology & Internal Medicine",
        "summary": "OPD Prescription for Hypertension and Type 2 Diabetes Mellitus with advice on salt restriction and regular BP monitoring.",
        "diagnoses": ["Essential Hypertension (Stage II)", "Type 2 Diabetes Mellitus", "Angina Pectoris (Exertional)"],
        "medications": [
            { "name": "Tab. Telma-AM (Telmisartan 40mg + Amlodipine 5mg)", "dosage": "1 Tab", "frequency": "OD", "timing": "Morning empty stomach", "duration": "30 Days", "instructions": "Check BP weekly" },
            { "name": "Tab. Glycomet-SR (Metformin 500mg)", "dosage": "1 Tab", "frequency": "BD", "timing": "After breakfast & dinner", "duration": "30 Days", "instructions": "Maintain blood sugar log" },
            { "name": "Tab. Pan-D (Pantoprazole 40mg + Domperidone 30mg)", "dosage": "1 Cap", "frequency": "OD", "timing": "Before food in morning", "duration": "15 Days", "instructions": "Antacid" },
            { "name": "Tab. Sorbitrate (Isosorbide Dinitrate)", "dosage": "5mg", "frequency": "SOS", "timing": "Sublingual if chest tightness occurs", "duration": "SOS", "instructions": "Keep accessible" },
        ],
        "investigations": [
            { "testName": "Resting ECG (12-Lead)", "value": "T-wave inversion in V4-V6, Normal Sinus Rhythm (76 bpm)", "unit": "", "referenceRange": "Normal", "isAbnormal": True, "flag": "HIGH" },
            { "testName": "Random Blood Sugar", "value": "186", "unit": "mg/dL", "referenceRange": "< 140", "isAbnormal": True, "flag": "HIGH" },
        ],
        "clinicalAlerts": [
            { "type": "DRUG_WARNING", "severity": "MEDIUM", "message": "Sorbitrate 5mg prescribed SOS for exertional chest tightness." },
            { "type": "CHRONIC_CONDITION", "severity": "HIGH", "message": "ECG shows lateral leads T-wave inversions suggestive of myocardial ischemia." },
        ],
        "rawOcrConfidence": 97.8,
    }

# Deterministic Physician Summary & ABDM FHIR Generator
def get_fallback_physician_summary(
    patient_profile: Dict[str, Any],
    history_data: Dict[str, Any],
    digitized_documents: List[Dict[str, Any]] = None,
    conversation_transcript: List[Dict[str, Any]] = None,
    opd_mode: str = "allopathy"
) -> Dict[str, Any]:
    if digitized_documents is None:
        digitized_documents = []
        
    name = patient_profile.get("name") or "Rameshwar Sharma"
    age = patient_profile.get("age") or 58
    gender = patient_profile.get("gender") or "Male"
    abha_id = patient_profile.get("abhaId") or patient_profile.get("abha_id") or "91-4829-1029-4820"
    token = patient_profile.get("tokenNumber") or patient_profile.get("token_number") or "A-204"
    
    reconciled_meds = []
    
    # 1. Reconcile from actual digitized documents
    for doc in digitized_documents:
        ext_res = doc.get("extraction_result")
        if isinstance(ext_res, str):
            try:
                ext_res = json.loads(ext_res)
            except Exception:
                ext_res = {}
        elif not ext_res:
            ext_res = doc
            
        meds = ext_res.get("medications") or []
        for med in meds:
            med_name = med.get("name") or ""
            if not med_name:
                continue
            exists = any(m["name"].lower() == med_name.lower() for m in reconciled_meds)
            if not exists:
                reconciled_meds.append({
                    "name": med_name,
                    "dosage": med.get("dosage") or "As prescribed",
                    "frequency": med.get("frequency") or "As prescribed",
                    "source": f"{doc.get('file_name', 'Document')} OCR",
                    "status": med.get("status") or "Active"
                })

    # 2. Reconcile from patient history_data (Patient Reported)
    patient_reported = history_data.get("currentMedications") or history_data.get("medications") or []
    if isinstance(patient_reported, str):
        patient_reported = [med.strip() for med in patient_reported.split(",") if med.strip()]
    elif not isinstance(patient_reported, list):
        patient_reported = []
        
    for med in patient_reported:
        if not med:
            continue
        exists = any(m["name"].lower() == med.lower() for m in reconciled_meds)
        if not exists:
            reconciled_meds.append({
                "name": med,
                "dosage": "As reported",
                "frequency": "As reported",
                "source": "Patient Reported",
                "status": "Active"
            })
            
    chief_complaint = history_data.get("chiefComplaint") or history_data.get("chief_complaint") or "Clinical intake completed"
    hpi_summary = history_data.get("hpi") or history_data.get("hpiSummary")
    if not hpi_summary:
        hpi_summary = f"{age}-year-old {gender.lower()} presenting for clinical consultation. Patient history intake completed via self-service kiosk."

    past_med = history_data.get("pastMedicalConditions") or history_data.get("past_medical_history")
    if isinstance(past_med, str):
        past_med = [cond.strip() for cond in past_med.split(",") if cond.strip()]
    if not past_med:
        past_med = ["None reported"]
        
    allergies = history_data.get("allergies")
    if isinstance(allergies, str):
        allergies = [a.strip() for a in allergies.split(",") if a.strip()]
    if not allergies:
        allergies = []
    
    known_allergies = []
    for allergen in allergies:
        known_allergies.append({
            "allergen": allergen,
            "reaction": "Reported",
            "severity": "Unknown"
        })
    if not known_allergies:
        known_allergies = [{"allergen": "No known drug allergies", "reaction": "None", "severity": "None"}]

    differentials = []
    if chief_complaint and any(w in chief_complaint.lower() for w in ["chest", "pain", "breath", "heart", "cardiac"]):
        differentials = [
            "Coronary Artery Disease / Angina Pectoris",
            "Gastroesophageal Reflux Disease (GERD)",
            "Musculoskeletal Chest Pain"
        ]
        next_steps = [
            "Immediate 12-Lead ECG",
            "Point-of-Care Random Capillary Blood Glucose",
            "Cardiology Referral"
        ]
        priority = "P2_URGENT"
        reason = f"{age}-year-old {gender.lower()} presenting with cardiac-pertinent symptoms: {chief_complaint}."
    else:
        differentials = [
            "Symptomatic clinical presentation",
            "Requires physician evaluation"
        ]
        next_steps = [
            "Routine physical examination",
            "Review of vitals and history"
        ]
        priority = "P3_ROUTINE"
        reason = f"{age}-year-old {gender.lower()} presenting with: {chief_complaint}."

    ayush = {
        "prakriti": history_data.get("prakriti") or "Not assessed",
        "vikriti": "Not assessed",
        "agni": history_data.get("agni_koshtha") or history_data.get("agni") or "Not assessed",
        "koshtha": "Not assessed",
        "aharaViharaFactors": history_data.get("ahara_vihara") or "Not assessed",
        "dashavidhaSummary": f"Madhyama Sara, Vaya: {age} Y",
    }

    return {
        "triagePriority": priority,
        "triageReason": reason,
        "chiefComplaintSummary": chief_complaint,
        "hpiSummary": hpi_summary,
        "pastMedicalHistory": past_med,
        "pastSurgicalHistory": ["No prior major surgical interventions"],
        "currentMedicationsReconciled": reconciled_meds,
        "knownAllergies": known_allergies,
        "familyAndSocialHistory": {
            "familyHistory": ["No significant family history reported"],
            "tobaccoUse": "None reported",
            "alcoholUse": "None reported",
            "dietType": "Vegetarian",
            "occupation": "Not specified",
        },
        "reviewOfSystems": {
            "cardiovascular": "Normal" if priority == "P3_ROUTINE" else "Positive for chest tightness",
            "respiratory": "Normal",
            "gastrointestinal": "Normal",
            "neurological": "Normal",
            "musculoskeletal": "Normal",
            "endocrine": "Normal",
            "others": "Normal",
        },
        "ayushAssessment": ayush,
        "documentTimelineSummary": [
            {
                "date": doc.get("upload_timestamp") or datetime.now().strftime("%Y-%m-%d"),
                "documentType": doc.get("document_type") or "Document",
                "keyFindings": f"Uploaded record: {doc.get('file_name')}",
                "facility": "OPD Clinic",
            } for doc in digitized_documents
        ],
        "abnormalLabSummary": [],
        "physicianDifferentialConsiderations": differentials,
        "suggestedImmediateNextSteps": next_steps,
        "fhirBundleJson": {
            "resourceType": "Bundle",
            "type": "document",
            "timestamp": datetime.now().isoformat(),
            "entry": [
                {
                    "fullUrl": "urn:uuid:patient-1",
                    "resource": {
                        "resourceType": "Patient",
                        "id": "patient-1",
                        "identifier": [{ "system": "https://healthid.abdm.gov.in", "value": abha_id }],
                        "name": [{ "text": name }],
                        "gender": gender.lower(),
                        "birthDate": f"{datetime.now().year - age}-01-01",
                    },
                },
                {
                    "fullUrl": "urn:uuid:encounter-1",
                    "resource": {
                        "resourceType": "Encounter",
                        "id": "encounter-1",
                        "status": "arrived",
                        "class": { "code": "AMB", "display": "Ambulatory OPD" },
                        "subject": { "reference": "urn:uuid:patient-1", "display": name },
                        "serviceType": { "text": "Ayurveda Kayachikitsa" if opd_mode == "ayush" else "Cardiology / Internal Medicine" },
                    },
                }
            ],
        },
        "physicianNotes": f"Patient evaluated at MediKiosk Intake. Triage Priority: {priority}.",
        "physicianVerified": False,
    }

@app.get("/")
def home():
    return {
        "message": "Welcome to MediKiosk Backend"
    }

@app.get("/api/health")
def health():
    return {
        "status": "running",
        "message": "MediKiosk backend is working successfully"
    }

@app.post("/api/chat/history-interview")
def chat_history_interview(req: ChatHistoryInterviewRequest):
    conn = None
    try:
        language = req.language or "Hindi"
        opd_mode = req.opdMode or "allopathy"
        messages = req.messages or []
        patient_profile = req.patientProfile or {}
        current_history = req.currentHistory or {}
        
        patient_id = patient_profile.get("patient_id")
        session_id = patient_profile.get("session_id")
        if patient_id:
            print(f"SELECTED PATIENT ID: {patient_id}", flush=True)
        if session_id:
            print(f"SELECTED SESSION ID: {session_id}", flush=True)
            
        normalized_lang = normalize_language(language)
        ai = get_gemini_client()
        
        # 1. Initialize/Load state from DB
        conn = get_connection()
        cursor = conn.cursor()
        
        cursor.execute("SELECT metadata FROM sessions WHERE session_id = ?", (session_id,))
        row = cursor.fetchone()
        
        session_state = {}
        if row and row["metadata"]:
            try:
                session_state = json.loads(row["metadata"])
            except Exception as parse_err:
                print(f"Error parsing session metadata in endpoint: {parse_err}")
                
        if not session_state:
            session_state = {
                "chief_complaint": None,
                "duration": None,
                "location": None,
                "character": None,
                "severity": None,
                "radiation": None,
                "associated_symptoms": None,
                "past_conditions": None,
                "medications": None,
                "allergies": None,
                "prakriti": None,
                "agni_koshtha": None,
                "ahara_vihara": None,
                "questions_asked": [],
                "current_category": "Chief Complaint"
            }
            
        # 2. Save latest user message if not already saved (Requirement 6)
        user_msgs = [m for m in messages if (m.get("role") or m.get("sender") or "").lower() in ("user", "patient")]
        latest_user_text = user_msgs[-1].get("text", "").strip() if user_msgs else ""
        
        if latest_user_text and patient_id and session_id:
            cursor.execute(
                """
                SELECT 1 FROM conversations
                WHERE patient_id = ? AND session_id = ? AND role = 'user' AND message = ?
                """,
                (patient_id, session_id, latest_user_text)
            )
            if not cursor.fetchone():
                cursor.execute(
                    """
                    INSERT INTO conversations (patient_id, session_id, role, message)
                    VALUES (?, ?, ?, ?)
                    """,
                    (patient_id, session_id, 'user', latest_user_text)
                )
                conn.commit()
                safe_print(f"Saved latest patient answer in endpoint: {latest_user_text}", flush=True)
        # Check for duplicate API calls (Requirement 6)
        cursor.execute(
            """
            SELECT role, message FROM conversations
            WHERE patient_id = ? AND session_id = ?
            ORDER BY id DESC LIMIT 1
            """,
            (patient_id, session_id)
        )
        last_db_msg = cursor.fetchone()
        if last_db_msg and last_db_msg["role"] == "assistant":
            # The assistant has already responded to the latest turn.
            if session_state.get("last_response"):
                print("Duplicate API call detected (assistant already responded). Returning cached last response.", flush=True)
                conn.close()
                return {"success": True, "data": session_state["last_response"]}

        # 3. Scan all patient replies for clinical fields
        for msg in user_msgs:
            msg_text = msg.get("text", "")
            if msg_text:
                session_state = extract_entities_regex(msg_text, session_state)
                
        # 4. Merge frontend current_history
        if current_history:
            mapping = {
                "chiefComplaint": "chief_complaint",
                "duration": "duration",
                "onset": "onset",
                "severityScale": "severity",
                "associatedSymptoms": "associated_symptoms",
                "pastMedicalConditions": "past_conditions",
                "currentMedications": "medications",
                "allergies": "allergies"
            }
            for fe_key, be_key in mapping.items():
                val = current_history.get(fe_key)
                if val and not session_state.get(be_key):
                    session_state[be_key] = val
                    
        # 5. Fetch all previously asked assistant questions
        cursor.execute(
            """
            SELECT message FROM conversations
            WHERE patient_id = ? AND session_id = ? AND role = 'assistant'
            ORDER BY id ASC
            """,
            (patient_id, session_id)
        )
        asked_rows = cursor.fetchall()
        asked_questions = [r["message"] for r in asked_rows]
        
        for q in asked_questions:
            if q not in session_state["questions_asked"]:
                session_state["questions_asked"].append(q)
                
        # If Gemini is not available or disabled, fall back immediately to stateful deterministic engine
        if not ai:
            print("No Gemini API Key found or invalid key. Using clinical decision engine fallback.")
            conn.close()
            fallback = get_fallback_chat_response(
                messages,
                patient_profile,
                normalized_lang,
                opd_mode,
                current_history,
                session_state=session_state
            )
            safe_print(f"SELECTED PATIENT ID: {patient_id}", flush=True)
            safe_print(f"SELECTED SESSION ID: {session_id}", flush=True)
            safe_print(f"CURRENT QUESTION: {asked_questions[-1] if asked_questions else 'None'}", flush=True)
            safe_print(f"ALREADY ASKED QUESTIONS: {session_state['questions_asked']}", flush=True)
            safe_print(f"LATEST PATIENT ANSWER: {latest_user_text}", flush=True)
            safe_print(f"NEXT QUESTION GENERATED: {fallback.get('nextQuestion')}", flush=True)
            return {"success": True, "data": fallback}
            
        patient_gender = patient_profile.get("gender", "Male")
        patient_name = patient_profile.get("name", "Patient")
        patient_age = patient_profile.get("age", 50)
        
        system_prompt = f"""You are MediKiosk AI, an empathetic, highly structured, multilingual clinical intake assistant installed in a high-throughput Indian hospital outpatient department (OPD).
 
GOAL: Conduct an adaptive clinical history interview for a patient waiting in the OPD queue.
Mode: {"AYUSH Ayurvedic OPD (Trividha, Ashtavidha, Dashavidha Pariksha, Prakriti, Agni, Ahara-Vihara)" if opd_mode == "ayush" else "Standard Allopathic OPD (SOCRATES framework for symptoms, HPI, PMHx, Drug/Allergy, ROS)"}.
Target Patient Language: {normalized_lang}

LANGUAGE PERSISTENCE RULE (CRITICAL & NON-NEGOTIABLE):
- The patient's selected consultation language is {normalized_lang}.
- You MUST generate 'nextQuestion' and 'audioPromptText' entirely in authentic, natural {normalized_lang} and ONLY in {normalized_lang}.
- NEVER switch or fall back to English for 'nextQuestion', 'audioPromptText', or 'quickOptions[].label', even if previous messages in the conversation transcript contain English words, transliterations, or medical terminology.
- 'quickOptions': Every single option MUST have 'label' in {normalized_lang}. The 'englishLabel' is provided in English for clinical staff.
- If a red flag is detected, 'alertMessage' and 'recommendedAction' MUST also be formulated in {normalized_lang}.
- 'nextQuestionEnglish' is provided in English purely for medical records and doctor review.

PATIENT IDENTITY & GENDER GRAMMAR RULE (CRITICAL):
- Name: {patient_name}
- Age: {patient_age}
- Gender: {patient_gender}
- In Hindi, Marathi, Punjabi, Gujarati, Tamil, Telugu, Bengali, Kannada: YOU MUST STRICTLY USE CORRECT GRAMMATICAL GENDER AGREEMENT MATCHING THE PATIENT'S GENDER ({patient_gender}).
  * For Male: Use masculine respectful endings (e.g. Hindi: 'कर रहे हैं', 'ले रहे हैं', 'श्री', 'भैया/चाचाजी').
  * For Female: Use feminine respectful endings (e.g. Hindi: 'कर रही हैं', 'ले रही हैं', 'श्रीमती/सुश्री/दीदी/माताजी').
  * NEVER address a male patient with feminine verbs or vice versa!

CLINICAL GUIDELINES:
1. Speak in warm, simple, respectful language suitable for Indian patients of varying literacy.
2. Ask ONE focused, clear clinical question at a time.
3. For pain or physical symptoms, methodically cover SOCRATES (Site, Onset, Character, Radiation, Associated symptoms, Timing/Duration, Exacerbating/Relieving, Severity 1-10).
4. RED FLAG DETECTION: Continuously evaluate for emergencies (e.g. crushing chest pain, arm radiation, stroke signs, severe rest dyspnea). If detected, set redFlag.isDetected = true.
5. Provide 3-4 intuitive, touch-friendly quick-response chips (with 'label' in {normalized_lang} and 'englishLabel' in English).
6. Return a valid JSON object matching this schema:

{{
  "nextQuestion": "Question in {normalized_lang}",
  "nextQuestionEnglish": "Question in English",
  "audioPromptText": "Phonetic clean text to speak in audio prompt in {normalized_lang}",
  "category": "Chief Complaint" | "HPI - SOCRATES" | "Past History" | "Medications & Allergies" | "Review of Systems" | "AYUSH Pariksha" | "Lifestyle & Diet" | "Concluding Summary",
  "quickOptions": [
    {{"label": "Label in {normalized_lang}", "englishLabel": "Label in English", "value": "Standard clinical value"}}
  ],
  "redFlag": {{
    "isDetected": boolean,
    "severity": "CRITICAL" | "URGENT" | "ROUTINE",
    "alertMessage": "Brief explanation if red flag detected (in natural, authentic {normalized_lang})",
    "recommendedAction": "Immediate Triage Station routing recommendation (in natural, authentic {normalized_lang})"
  }},
  "extractedEntities": {{
    "chiefComplaint": "...",
    "duration": "...",
    "onset": "...",
    "severityScale": "...",
    "associatedSymptoms": ["..."],
    "pastMedicalConditions": ["..."],
    "currentMedications": ["..."],
    "allergies": ["..."]
  }},
  "isInterviewComplete": boolean
}}"""

        session_context = f"""
CLINICAL CONTEXT AND STATE RETRIEVAL:
- Already collected clinical information (DO NOT ask about these again):
{json.dumps(session_state, indent=2)}

- Previously asked questions in this session (DO NOT repeat or rephrase these):
{json.dumps(asked_questions, indent=2)}

CRITICAL INSTRUCTIONS:
1. Review 'Already collected clinical information'. If the patient has already provided a piece of information (e.g. duration or severity), mark it as collected in your mind and DO NOT ask for it again.
2. Review 'Previously asked questions in this session'. Do not ask any question that is substantially identical or rephrased from this list.
3. Formulate the next focused question for an unanswered required field.
"""
        modified_system_prompt = system_prompt + "\n" + session_context

        formatted_messages = []
        for m in messages:
            role = (m.get("role") or m.get("sender") or "USER").upper()
            text = m.get("text", "")
            formatted_messages.append(f"{role}: {text}")
            
        prompt_content = "Conversation Transcript So Far:\n" + "\n".join(formatted_messages) + "\n\nFormulate the next clinical interview step in JSON:"
        
        safe_print("AI REQUEST START", flush=True)
        response = generate_content_with_fallback(
            ai,
            contents=prompt_content,
            config=types.GenerateContentConfig(
                system_instruction=modified_system_prompt,
                response_mime_type="application/json",
                temperature=0.2,
            ),
        )
        safe_print("AI REQUEST END", flush=True)
        
        parsed = extract_json_from_text(response.text or "")
        
        # Verify the generated question is not a duplicate or in an already collected category
        is_duplicate = False
        new_q = ""
        if parsed:
            new_q = parsed.get("nextQuestion", "")
            # Check Jaccard similarity and category similarity against previously asked questions
            for asked in asked_questions:
                if is_similar_question(new_q, asked):
                    is_duplicate = True
                    break
                    
            # Check if category of new question is already fully collected
            new_q_cat = classify_question_category(new_q)
            category_field_map = {
                "DURATION": "duration",
                "LOCATION": "location",
                "SEVERITY": "severity",
                "RADIATION": "radiation",
                "ASSOCIATED_SYMPTOMS": "associated_symptoms",
                "PAST_HISTORY": "past_conditions",
                "ALLERGIES": "allergies",
                "PRAKRITI": "prakriti",
                "AGNI_KOSHTHA": "agni_koshtha",
                "AHARA_VIHARA": "ahara_vihara"
            }
            mapped_field = category_field_map.get(new_q_cat)
            if mapped_field and session_state.get(mapped_field) is not None:
                is_duplicate = True
                
        if not parsed or is_duplicate:
            safe_print("Gemini generated a duplicate question or failed parsing. Falling back to stateful fallback questioning engine.", flush=True)
            conn.close()
            fallback = get_fallback_chat_response(
                messages,
                patient_profile,
                normalized_lang,
                opd_mode,
                current_history,
                session_state=session_state
            )
            safe_print(f"SELECTED PATIENT ID: {patient_id}", flush=True)
            safe_print(f"SELECTED SESSION ID: {session_id}", flush=True)
            safe_print(f"CURRENT QUESTION: {asked_questions[-1] if asked_questions else 'None'}", flush=True)
            safe_print(f"ALREADY ASKED QUESTIONS: {asked_questions}", flush=True)
            safe_print(f"LATEST PATIENT ANSWER: {latest_user_text}", flush=True)
            safe_print(f"NEXT QUESTION GENERATED: {fallback.get('nextQuestion')}", flush=True)
            return {"success": True, "data": fallback}

        # Merge extracted entities from Gemini response
        gemini_entities = parsed.get("extractedEntities", {})
        if gemini_entities:
            mapping = {
                "chiefComplaint": "chief_complaint",
                "duration": "duration",
                "onset": "onset",
                "severityScale": "severity",
                "associatedSymptoms": "associated_symptoms",
                "pastMedicalConditions": "past_conditions",
                "currentMedications": "medications",
                "allergies": "allergies"
            }
            for fe_key, be_key in mapping.items():
                val = gemini_entities.get(fe_key)
                if val and not session_state.get(be_key):
                    session_state[be_key] = val
                    
        # Track asked question
        if new_q not in session_state["questions_asked"]:
            session_state["questions_asked"].append(new_q)
            
        session_state["last_response"] = parsed
        
        # Save assistant message to database to prevent race conditions
        cursor.execute(
            """
            SELECT 1 FROM conversations
            WHERE patient_id = ? AND session_id = ? AND role = 'assistant' AND message = ?
            """,
            (patient_id, session_id, new_q)
        )
        if not cursor.fetchone():
            cursor.execute(
                """
                INSERT INTO conversations (patient_id, session_id, role, message)
                VALUES (?, ?, ?, ?)
                """,
                (patient_id, session_id, 'assistant', new_q)
            )
            
        # Update database metadata & clinical_histories table
        cursor.execute(
            "UPDATE sessions SET metadata = ? WHERE session_id = ?",
            (json.dumps(session_state), session_id)
        )
        
        past_med = session_state.get("past_conditions")
        if isinstance(past_med, list):
            past_med = ", ".join(past_med)
        meds = session_state.get("medications")
        if isinstance(meds, list):
            meds = ", ".join(meds)
        allergies = session_state.get("allergies")
        if isinstance(allergies, list):
            allergies = ", ".join(allergies)
        assoc_symptoms = session_state.get("associated_symptoms")
        if isinstance(assoc_symptoms, list):
            assoc_symptoms = ", ".join(assoc_symptoms)
            
        cursor.execute(
            """
            INSERT INTO clinical_histories (
                patient_id, session_id, chief_complaint, hpi, past_medical_history, medications, allergies, review_of_systems
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(session_id) DO UPDATE SET
                chief_complaint=excluded.chief_complaint,
                hpi=excluded.hpi,
                past_medical_history=excluded.past_medical_history,
                medications=excluded.medications,
                allergies=excluded.allergies,
                review_of_systems=excluded.review_of_systems,
                updated_at=CURRENT_TIMESTAMP
            """,
            (
                patient_id, session_id, session_state.get("chief_complaint"),
                session_state.get("duration") or "", past_med or "", meds or "", allergies or "", assoc_symptoms or ""
            )
        )
        conn.commit()
        conn.close()
        
        safe_print(f"SELECTED PATIENT ID: {patient_id}", flush=True)
        safe_print(f"SELECTED SESSION ID: {session_id}", flush=True)
        safe_print(f"CURRENT QUESTION: {asked_questions[-1] if asked_questions else 'None'}", flush=True)
        safe_print(f"ALREADY ASKED QUESTIONS: {asked_questions}", flush=True)
        safe_print(f"LATEST PATIENT ANSWER: {latest_user_text}", flush=True)
        safe_print(f"NEXT QUESTION GENERATED: {new_q}", flush=True)
        
        return {"success": True, "data": parsed}
        
    except Exception as error:
        safe_print(f"Error in /api/chat/history-interview, activating fallback: {error}")
        language = req.language or "Hindi"
        opd_mode = req.opdMode or "allopathy"
        messages = req.messages or []
        patient_profile = req.patientProfile or {}
        current_history = req.currentHistory or {}
        
        fallback = get_fallback_chat_response(
            messages,
            patient_profile,
            normalize_language(language),
            opd_mode,
            current_history,
            session_state=session_state if 'session_state' in locals() else None
        )
        return {"success": True, "data": fallback}
    finally:
        if conn:
            try:
                conn.close()
            except Exception:
                pass

def decode_image_bytes(image_data: bytes) -> Optional[np.ndarray]:
    """Decodes image bytes using OpenCV with a fallback to PIL."""
    try:
        nparr = np.frombuffer(image_data, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        if img is not None:
            return img
    except Exception as e:
        print(f"[OCR] cv2.imdecode notice: {e}", flush=True)
    try:
        pil_img = Image.open(BytesIO(image_data)).convert('RGB')
        return cv2.cvtColor(np.array(pil_img), cv2.COLOR_RGB2BGR)
    except Exception as e:
        print(f"[OCR] PIL Image.open fallback error: {e}", flush=True)
    return None

def preprocess_image(img: np.ndarray) -> np.ndarray:
    try:
        # Convert to grayscale
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        # Apply adaptive histogram equalization to enhance contrast
        clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
        contrast = clahe.apply(gray)
        # Apply bilateral filter to remove noise while preserving edges
        denoised = cv2.bilateralFilter(contrast, 9, 75, 75)
        # Convert back to BGR for RapidOCR
        preprocessed = cv2.cvtColor(denoised, cv2.COLOR_GRAY2BGR)
        print("[OCR] Preprocessing completed", flush=True)
        return preprocessed
    except Exception as e:
        print(f"[OCR] Preprocessing completed (with warning: {e})", flush=True)
        return img

def extract_entities_from_raw_ocr(extracted_text: str, document_type_hint: str = "auto") -> Dict[str, Any]:
    """Deterministic medical entity extraction from raw RapidOCR output when Gemini is unavailable or rate-limited."""
    if not extracted_text or not extracted_text.strip():
        return {
            "documentType": "Prescription" if document_type_hint == "auto" or not document_type_hint else document_type_hint,
            "documentDate": datetime.now().strftime("%Y-%m-%d"),
            "hospitalOrDoctor": "Unknown",
            "summary": "Could not extract readable clinical text from document.",
            "diagnoses": [],
            "medications": [],
            "investigations": [],
            "clinicalAlerts": [],
            "rawOcrConfidence": 0.0
        }

    lines = [l.strip() for l in extracted_text.splitlines() if l.strip()]
    
    # 1. Document Date
    doc_date = datetime.now().strftime("%Y-%m-%d")
    date_patterns = [
        r'\b(\d{1,2}[-\/\.]\d{1,2}[-\/\.]\d{2,4})\b',
        r'\b(\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{2,4})\b',
        r'\b((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2},?\s+\d{2,4})\b'
    ]
    for line in lines:
        for dp in date_patterns:
            m = re.search(dp, line, re.IGNORECASE)
            if m:
                raw_d = m.group(1)
                for fmt in ["%d/%m/%Y", "%d-%m-%Y", "%d.%m.%Y", "%d-%b-%Y", "%d %b %Y", "%d %B %Y", "%Y-%m-%d"]:
                    try:
                        parsed_d = datetime.strptime(raw_d, fmt)
                        doc_date = parsed_d.strftime("%Y-%m-%d")
                        break
                    except ValueError:
                        pass
                break
        if doc_date != datetime.now().strftime("%Y-%m-%d"):
            break

    # 2. Hospital / Doctor Name
    hospital_doctor = "Clinical Healthcare Center"
    for line in lines:
        if re.search(r'\b(Dr\.?|Doctor|Hospital|Clinic|Institute|AIIMS|Apollo|Fortis|Max|PathLabs|Dispensary|Chikitsalaya|Medical|Apex)\b', line, re.IGNORECASE):
            cleaned = re.sub(r'^(Rx:?\s*|Date[:\s\d\/\.\-]+|OPD\s*No\.?|Patient\s*Name[:\s\w]+)', '', line, flags=re.IGNORECASE).strip()
            if len(cleaned) >= 4:
                hospital_doctor = cleaned
                break

    # 3. Document Type Classification
    text_lower = extracted_text.lower()
    if any(k in text_lower for k in ["hba1c", "lipid", "biochemistry", "pathlab", "pathology", "cholesterol", "creatinine", "serum", "hemoglobin", "fasting blood sugar", "mg/dl"]):
        doc_type = "Lab Report"
    elif any(k in text_lower for k in ["discharge", "admission", "admitted", "course in hospital", "condition at discharge"]):
        doc_type = "Discharge Summary"
    elif any(k in text_lower for k in ["ayurveda", "chikitsa", "ayush", "kayachikitsa", "vata", "pitta", "kapha", "churna", "arishta", "rasa", "kwath"]):
        doc_type = "AYUSH Record"
    else:
        doc_type = "Prescription" if document_type_hint == "auto" or not document_type_hint else document_type_hint

    # 4. Diagnoses
    diagnoses = []
    for line in lines:
        m = re.search(r'(?:Diagnosis|Dx|Impression|Known case of|Provisional Diagnosis)[:\s]+([^,\n;]+(?:,\s*[^,\n;]+)*)', line, re.IGNORECASE)
        if m:
            dx_text = m.group(1).strip()
            for dx in re.split(r'[,;]|\band\b', dx_text):
                dx_clean = dx.strip()
                if dx_clean and len(dx_clean) > 2 and dx_clean.lower() not in [d.lower() for d in diagnoses]:
                    diagnoses.append(dx_clean)

    # 5. Medications Extraction
    medications = []
    med_prefixes = r'^(?:\d+[\.\)]\s*)?(?:Tab(?:let)?\.?|Cap(?:sule)?\.?|Syp(?:rup)?\.?|Inj(?:ection)?\.?|Oint(?:ment)?\.?|Drops?|Cream)\s+'
    frequency_pattern = r'\b(OD|BD|TDS|QID|HS|SOS|1-0-0|1-0-1|1-1-1|0-0-1|0-1-0|Once daily|Twice daily|Thrice daily|Night|Morning)\b'
    timing_pattern = r'\b(Before food|After food|Empty stomach|With water|With milk|At bedtime|Post lunch|Morning|Night|Evening)\b'
    dosage_pattern = r'\b(\d+(?:\.\d+)?\s*(?:mg|g|mcg|ml|IU|Tab|Cap))\b'

    for line in lines:
        line_clean = line.strip()
        is_med = False
        dosage = ""
        frequency = "As directed"
        timing = ""

        # Check by prefix (Tab, Cap, etc.)
        if re.search(med_prefixes, line_clean, re.IGNORECASE):
            is_med = True
        else:
            # Check by known medicine synonyms in MEDICINE_KNOWLEDGE
            for key, info in MEDICINE_KNOWLEDGE.items():
                for syn in info.get("synonyms", []):
                    if re.search(r'\b' + re.escape(syn) + r'\b', line_clean, re.IGNORECASE):
                        is_med = True
                        break
                if is_med:
                    break

        if is_med:
            # Extract frequency
            f_match = re.search(frequency_pattern, line_clean, re.IGNORECASE)
            if f_match:
                frequency = f_match.group(1).upper()

            # Extract timing
            t_match = re.search(timing_pattern, line_clean, re.IGNORECASE)
            if t_match:
                timing = t_match.group(1)

            # Extract dosage
            d_match = re.search(dosage_pattern, line_clean, re.IGNORECASE)
            if d_match:
                dosage = d_match.group(1)
            else:
                dosage = "1 tablet"

            # Clean medication name
            cleaned_name = re.sub(r'^(?:\d+[\.\)]\s*)?(?:Rx:?\s*)?', '', line_clean, flags=re.IGNORECASE).strip()
            name_part = cleaned_name
            for kw in [frequency, timing, "Morning", "Night", "After food", "Before food", "Empty stomach"]:
                if kw:
                    name_part = re.sub(re.escape(kw), '', name_part, flags=re.IGNORECASE).strip()
            name_part = re.sub(r'[-–—:,]+$', '', name_part).strip()

            if len(name_part) >= 3 and not any(m["name"].lower() == name_part.lower() for m in medications):
                medications.append({
                    "name": name_part,
                    "dosage": dosage,
                    "frequency": frequency,
                    "timing": timing or "As advised",
                    "duration": "As directed",
                    "instructions": line_clean,
                    "status": "active",
                    "source_text": line_clean
                })

    # 6. Investigations Extraction (for Lab Reports)
    investigations = []
    for line in lines:
        if any(unit in line for unit in ["mg/dL", "%", "g/dL", "U/L", "mmol/L", "ng/mL", "bpm", "mmHg"]):
            m = re.search(r'([A-Za-z\s\(\)\-]+)[:\s]+(\d+(?:\.\d+)?)\s*([a-zA-Z%\/\d]+)?', line)
            if m:
                test_name = m.group(1).strip()
                val = m.group(2).strip()
                unit = m.group(3).strip() if m.group(3) else ""
                ref_match = re.search(r'Ref[:\s]*([^,\)]+)', line, re.IGNORECASE)
                ref = ref_match.group(1).strip() if ref_match else "Standard"
                if len(test_name) >= 3 and not any(inv["testName"].lower() == test_name.lower() for m in investigations):
                    investigations.append({
                        "testName": test_name,
                        "value": val,
                        "unit": unit,
                        "referenceRange": ref,
                        "isAbnormal": False,
                        "flag": "NORMAL"
                    })

    # 7. Summary
    med_summary = f"Prescribed {len(medications)} medication(s)." if medications else ""
    dx_summary = f"Diagnosis: {', '.join(diagnoses)}." if diagnoses else ""
    summary = f"{doc_type} from {hospital_doctor}. {dx_summary} {med_summary}".strip()

    return {
        "documentType": doc_type,
        "documentDate": doc_date,
        "hospitalOrDoctor": hospital_doctor,
        "summary": summary,
        "diagnoses": diagnoses,
        "medications": medications,
        "investigations": investigations,
        "clinicalAlerts": [],
        "rawOcrConfidence": 95.0
    }

@app.post("/api/ocr/digitize-document")
def ocr_digitize_document(req: OCRDigitizeRequest):
    try:
        image_base64 = req.imageBase64
        mime_type = req.mimeType or "image/jpeg"
        document_type = req.documentType or "auto"
        patient_id = req.patient_id
        session_id = req.session_id
        file_name = req.fileName or "document.jpg"
        
        if patient_id:
            print(f"SELECTED PATIENT ID: {patient_id}", flush=True)
        if session_id:
            print(f"SELECTED SESSION ID: {session_id}", flush=True)
            
        # Check if the document already exists and has completed processing in the database
        if patient_id and session_id and file_name:
            conn = get_connection()
            cursor = conn.cursor()
            cursor.execute(
                """
                SELECT document_id, file_name, document_type, processing_status, ocr_text, extraction_result
                FROM medical_documents
                WHERE patient_id = ? AND session_id = ? AND file_name = ?
                """,
                (patient_id, session_id, file_name)
            )
            row = cursor.fetchone()
            if row:
                status = row["processing_status"]
                if status == "completed" and row["extraction_result"]:
                    conn.close()
                    print(f"CACHE HIT: Reusing clinical extraction for {file_name}", flush=True)
                    try:
                        parsed_extracted = json.loads(row["extraction_result"])
                        print(f"[OCR] Final extraction status: Cached Document Ready ({file_name})", flush=True)
                        return {"success": True, "data": parsed_extracted, "document_id": row["document_id"]}
                    except Exception as e:
                        print(f"Failed to parse cached extraction result: {e}", flush=True)
            conn.close()

        if not image_base64:
            fallback = get_fallback_ocr_response(document_type, real_upload=False)
            print("[OCR] Final extraction status: No image data provided", flush=True)
            return {"success": True, "data": fallback}
            
        # Clean base64 and decode bytes
        clean_base64 = image_base64
        if "," in image_base64:
            clean_base64 = image_base64.split(",")[1]
            
        image_data = base64.b64decode(clean_base64)
        print(f"[OCR] Image received: fileName={file_name}, mimeType={mime_type}, bytes={len(image_data)}", flush=True)
        
        # Check if this is a preset mock document
        is_preset = False
        preset_mapped_type = None
        if file_name and document_type != "auto":
            if "AIIMS_Cardiology_OPD_Prescription" in file_name:
                is_preset = True
                preset_mapped_type = "rx"
            elif "DrLalPathLabs_Blood_HbA1c_Report" in file_name:
                is_preset = True
                preset_mapped_type = "lab"
            elif "AIIA_Ayurveda_OPD_Chikitsa_Patra" in file_name:
                is_preset = True
                preset_mapped_type = "ayush"
            elif "Cardiac_Institute_Discharge_Summary" in file_name:
                is_preset = True
                preset_mapped_type = "discharge"

        if is_preset and preset_mapped_type:
            print(f"Bypassing OCR and API for preset: {file_name}", flush=True)
            parsed = get_fallback_ocr_response(preset_mapped_type, real_upload=False)
            extracted_text = parsed.get("summary", "")
            
            # Save to database if patient_id and session_id are provided
            if patient_id and session_id and file_name:
                try:
                    conn = get_connection()
                    cursor = conn.cursor()
                    document_id = f"DOC-{uuid.uuid4().hex[:8].upper()}"
                    stored_filename = f"{document_id}_{file_name}"
                    file_path = os.path.join(UPLOAD_DIR, stored_filename)
                    with open(file_path, "wb") as f:
                        f.write(image_data)
                    cursor.execute(
                        """
                        INSERT INTO medical_documents (
                            document_id, patient_id, session_id, file_name, document_type, file_path, processing_status, ocr_text, extraction_result
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                        (document_id, patient_id, session_id, file_name, parsed.get("documentType", document_type), file_path, "completed", extracted_text, json.dumps(parsed))
                    )
                    conn.commit()
                    conn.close()
                    print(f"Saved preset document {file_name} to database with completed status.", flush=True)
                except Exception as db_err:
                    print(f"Failed to save preset document to database: {db_err}", flush=True)
                    try:
                        conn.close()
                    except Exception:
                        pass
            print(f"[OCR] Final extraction status: Preset Loaded ({file_name})", flush=True)
            return {"success": True, "data": parsed}

        ocr_error = None
        extracted_text = ""
        engine = get_ocr_engine()
        print(f"[OCR] OCR initialized: engine_ready={engine is not None}", flush=True)
        
        # Extract text based on file format
        if image_data.startswith(b"%PDF"):
            print("Processing as PDF document", flush=True)
            try:
                doc = pymupdf.open(stream=image_data, filetype="pdf")
                for page in doc:
                    page_text = page.get_text()
                    if page_text:
                        extracted_text += page_text + "\n"
                
                # If searchable text is very small, run OCR on page pixmaps
                if len(extracted_text.strip()) < 50:
                    print("Searchable PDF text is empty or too short. Running scanned PDF OCR...", flush=True)
                    if engine:
                        ocr_texts = []
                        for page in doc:
                            pix = page.get_pixmap(dpi=150)
                            nparr = np.frombuffer(pix.samples, dtype=np.uint8).reshape((pix.height, pix.width, pix.n))
                            if pix.n == 4:
                                img = cv2.cvtColor(nparr, cv2.COLOR_RGBA2RGB)
                            else:
                                img = nparr
                            print(f"[OCR] Image converted: PDF page shape={img.shape}", flush=True)
                            preprocess_image(img)
                            print(f"[OCR] Recognition started (PDF page)", flush=True)
                            result, elapse = engine(img)
                            print(f"[OCR] Raw OCR result (PDF page): {result}", flush=True)
                            if result:
                                page_ocr_text = "\n".join([res[1] for res in result if res and len(res) > 1 and res[1]])
                                ocr_texts.append(page_ocr_text)
                        extracted_text = "\n".join(ocr_texts)
                doc.close()
            except Exception as pdf_err:
                ocr_error = str(pdf_err)
                print(f"[OCR] Exception in PDF OCR stage: {pdf_err}\n{traceback.format_exc()}", flush=True)
        else:
            # Process as Image
            print("Processing as Image document", flush=True)
            try:
                img = decode_image_bytes(image_data)
                if img is not None:
                    print(f"[OCR] Image converted: shape={img.shape}, dtype={img.dtype}", flush=True)
                    preprocessed_img = preprocess_image(img)
                    if engine:
                        print(f"[OCR] Recognition started", flush=True)
                        result, elapse = engine(img)
                        print(f"[OCR] Raw OCR result: {result}", flush=True)
                        if result:
                            extracted_text = "\n".join([res[1] for res in result if res and len(res) > 1 and res[1]])
                        # Preprocess image only if raw OCR failed or extracted very little text
                        if len(extracted_text.strip()) < 15:
                            print("Raw image OCR yielded very little text. Retrying with preprocessed image...", flush=True)
                            result_prep, elapse_prep = engine(preprocessed_img)
                            print(f"[OCR] Preprocessed Raw OCR result: {result_prep}", flush=True)
                            if result_prep:
                                extracted_text_prep = "\n".join([res[1] for res in result_prep if res and len(res) > 1 and res[1]])
                                if len(extracted_text_prep.strip()) > len(extracted_text.strip()):
                                    extracted_text = extracted_text_prep
                                    print("Preprocessing improved OCR results.", flush=True)
                else:
                    ocr_error = "Failed to decode image from bytes"
                    print("[OCR] Failed to decode image from bytes", flush=True)
            except Exception as img_err:
                ocr_error = str(img_err)
                print(f"[OCR] Exception in Image OCR stage: {img_err}\n{traceback.format_exc()}", flush=True)

        extracted_text = extracted_text.strip()
        print(f"[OCR] Parsed text:\n{extracted_text}", flush=True)
        print(f"[OCR] Text length: {len(extracted_text)} characters", flush=True)

        # Handle cases where no text was extracted
        if not extracted_text:
            print("[OCR] No text could be extracted from the document.", flush=True)
            if is_preset and preset_mapped_type:
                fallback = get_fallback_ocr_response(preset_mapped_type, real_upload=False)
                print("[OCR] Final extraction status: Preset Fallback Returned", flush=True)
                return {"success": True, "data": fallback}
            else:
                err_summary = "Could not confidently extract medicines from this document"
                if ocr_error:
                    err_summary = f"Clinical extraction failed. OCR Error: {ocr_error}"
                failure_res = {
                    "documentType": "Prescription" if document_type == "auto" else document_type,
                    "documentDate": datetime.now().strftime("%Y-%m-%d"),
                    "hospitalOrDoctor": "Unknown",
                    "summary": err_summary,
                    "diagnoses": [],
                    "medications": [],
                    "investigations": [],
                    "clinicalAlerts": [],
                    "rawOcrConfidence": 0.0
                }
                print(f"[OCR] Final extraction status: Extraction Failed ({err_summary})", flush=True)
                return {"success": True, "data": failure_res}

        # Use Gemini to parse extracted text
        ai = get_gemini_client()
        parsed = None
        if ai:
            system_prompt = """You are MediKiosk Vision AI, specialized in clinical text parsing for Indian healthcare environments.
Your task is to analyze the raw extracted text of a medical document (prescription, lab report, discharge summary) and extract structured details.

Return a valid JSON object matching this schema:
{
  "documentType": "Prescription" | "Lab Report" | "Discharge Summary" | "Imaging/Diagnostic" | "AYUSH Record",
  "documentDate": "YYYY-MM-DD",
  "hospitalOrDoctor": "Name of hospital or doctor",
  "summary": "Brief clinical summary of the document",
  "diagnoses": ["List of diagnoses or clinical impressions"],
  "medications": [
    {
      "name": "Medication Name (e.g. Tab Telma-AM)",
      "dosage": "Dosage (e.g. 1 tab, 5ml)",
      "frequency": "Frequency (e.g. OD, BD, TDS, Twice daily)",
      "timing": "Timing (e.g. Before food, After food, HS)",
      "duration": "Duration (e.g. 10 days, 1 month)",
      "instructions": "Any special instructions",
      "status": "active" | "unconfirmed",
      "source_text": "The exact snippet of text from the document where this medication was read"
    }
  ],
  "investigations": [
    {
      "testName": "Name of test",
      "value": "Measured value",
      "unit": "Unit of measurement",
      "referenceRange": "Reference range",
      "isAbnormal": true/false,
      "flag": "HIGH" | "LOW" | "NORMAL" | "CRITICAL"
    }
  ],
  "clinicalAlerts": [
    {
      "type": "ABNORMAL_LAB" | "DRUG_WARNING" | "CHRONIC_CONDITION",
      "severity": "HIGH" | "MEDIUM" | "LOW",
      "message": "Description of the alert"
    }
  ],
  "rawOcrConfidence": 98.0
}

RULES:
1. ONLY extract medications that are actually present in the text.
2. Every extracted medication must have "source_text" containing the exact wording from the document.
3. If a medication is partially illegible, ambiguous, or lacks confidence, set "status" to "unconfirmed". Otherwise set it to "active".
4. If no medications are present, the "medications" list must be empty. Do not invent any sample or fallback medicines.
5. If the document does not contain readable clinical data or is not a medical document, return empty fields with summary "Could not confidently extract medicines from this document".
"""
            
            prompt_content = f"Medical Document Raw Extracted Text:\n---\n{extracted_text}\n---\nPlease parse and extract structured entities in JSON:"
            
            print("Gemini Medicine Extraction Start", flush=True)
            gemini_error = None
            try:
                response = generate_content_with_fallback(
                    ai,
                    contents=prompt_content,
                    config=types.GenerateContentConfig(
                        system_instruction=system_prompt,
                        response_mime_type="application/json",
                        temperature=0.1,
                    ),
                )
                parsed = extract_json_from_text(response.text or "")
                print("Gemini Medicine Extraction End", flush=True)
            except Exception as e:
                gemini_error = str(e)
                print(f"[OCR] Gemini extraction error: {e}", flush=True)

        if not parsed:
            if is_preset and preset_mapped_type:
                parsed = get_fallback_ocr_response(preset_mapped_type, real_upload=False)
            elif extracted_text:
                print(f"[OCR] Using deterministic clinical entity extraction fallback for extracted OCR text.", flush=True)
                parsed = extract_entities_from_raw_ocr(extracted_text, document_type)
            else:
                err_summary = "Could not confidently extract medicines from this document"
                if 'gemini_error' in locals() and gemini_error:
                    err_summary = f"Clinical extraction failed. Gemini Error: {gemini_error}"
                elif 'ocr_error' in locals() and ocr_error:
                    err_summary = f"Clinical extraction failed. OCR Error: {ocr_error}"
                parsed = {
                    "documentType": "Prescription" if document_type == "auto" else document_type,
                    "documentDate": datetime.now().strftime("%Y-%m-%d"),
                    "hospitalOrDoctor": "Unknown",
                    "summary": err_summary,
                    "diagnoses": [],
                    "medications": [],
                    "investigations": [],
                    "clinicalAlerts": [],
                    "rawOcrConfidence": 0.0
                }

        # Save to database if patient_id and session_id are provided
        if patient_id and session_id and file_name:
            try:
                conn = get_connection()
                cursor = conn.cursor()
                
                # Generate file_path if not existing
                document_id = f"DOC-{uuid.uuid4().hex[:8].upper()}"
                stored_filename = f"{document_id}_{file_name}"
                file_path = os.path.join(UPLOAD_DIR, stored_filename)
                
                # Write base64 to disk
                with open(file_path, "wb") as f:
                    f.write(image_data)
                    
                # Save with completed status
                cursor.execute(
                    """
                    INSERT INTO medical_documents (
                        document_id, patient_id, session_id, file_name, document_type, file_path, processing_status, ocr_text, extraction_result
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (document_id, patient_id, session_id, file_name, parsed.get("documentType", document_type), file_path, "completed", extracted_text, json.dumps(parsed))
                )
                conn.commit()
                conn.close()
                print(f"Saved digitized document {file_name} to database with completed status.", flush=True)
            except Exception as db_err:
                print(f"[OCR] Failed to save digitized document to database: {db_err}", flush=True)
                
        print(f"[OCR] Final extraction status: Success (Medications: {len(parsed.get('medications', []))}, Diagnoses: {len(parsed.get('diagnoses', []))})", flush=True)
        return {"success": True, "data": parsed}
        
    except Exception as error:
        print(f"[OCR] Exception in /api/ocr/digitize-document: {error}\n{traceback.format_exc()}", flush=True)
        document_type = req.documentType or "auto"
        file_name_err = req.fileName or ""
        preset_keys = [
            "AIIMS_Cardiology_OPD_Prescription",
            "DrLalPathLabs_Blood_HbA1c_Report",
            "AIIA_Ayurveda_OPD_Chikitsa_Patra",
            "Cardiac_Institute_Discharge_Summary",
        ]
        is_preset_err = any(key in file_name_err for key in preset_keys) and document_type != "auto"
        # Map preset filenames to their known type
        preset_type_err = document_type
        if "DrLalPathLabs" in file_name_err:
            preset_type_err = "lab"
        elif "AIIA_Ayurveda" in file_name_err:
            preset_type_err = "ayush"
        elif "Cardiac_Institute_Discharge" in file_name_err:
            preset_type_err = "discharge"
        fallback = get_fallback_ocr_response(preset_type_err, real_upload=not is_preset_err)
        return {"success": True, "data": fallback}

@app.post("/api/summary/generate-physician-summary")
def generate_physician_summary(req: PhysicianSummaryRequest):
    try:
        patient_profile = req.patientProfile or {}
        history_data = req.historyData or {}
        digitized_documents = req.digitizedDocuments or []
        conversation_transcript = req.conversationTranscript or []
        opd_mode = req.opdMode or "allopathy"
        
        patient_id = patient_profile.get("patient_id")
        session_id = patient_profile.get("session_id")
        if patient_id:
            print(f"SELECTED PATIENT ID: {patient_id}", flush=True)
        if session_id:
            print(f"SELECTED SESSION ID: {session_id}", flush=True)
            
        # Check cache first
        if session_id:
            try:
                conn = get_connection()
                cursor = conn.cursor()
                cursor.execute("SELECT metadata FROM sessions WHERE session_id = ?", (session_id,))
                row = cursor.fetchone()
                conn.close()
                if row and row["metadata"]:
                    session_state = json.loads(row["metadata"])
                    if "physician_summary" in session_state:
                        print(f"CACHE HIT: Reusing physician summary for session {session_id}", flush=True)
                        return {"success": True, "data": session_state["physician_summary"]}
            except Exception as e:
                print(f"Failed to query or parse cached physician summary: {e}", flush=True)

        def cache_summary_in_db(summary_val):
            if session_id and summary_val:
                try:
                    conn = get_connection()
                    cursor = conn.cursor()
                    cursor.execute("SELECT metadata FROM sessions WHERE session_id = ?", (session_id,))
                    row = cursor.fetchone()
                    session_state = {}
                    if row and row["metadata"]:
                        session_state = json.loads(row["metadata"])
                    session_state["physician_summary"] = summary_val
                    cursor.execute(
                        "UPDATE sessions SET metadata = ? WHERE session_id = ?",
                        (json.dumps(session_state), session_id)
                    )
                    conn.commit()
                    conn.close()
                    print(f"Saved physician summary to session {session_id} metadata cache.", flush=True)
                except Exception as db_err:
                    print(f"Failed to cache physician summary: {db_err}", flush=True)

        ai = get_gemini_client()
        if not ai:
            fallback = get_fallback_physician_summary(
                patient_profile,
                history_data,
                digitized_documents,
                conversation_transcript,
                opd_mode
            )
            cache_summary_in_db(fallback)
            return {"success": True, "data": fallback}
            
        system_prompt = """You are MediKiosk Chief Clinical Summarization Engine.
Synthesize all patient intake data (conversational interview transcript, structured history, and digitized prior physical medical documents) into a comprehensive, standardized, physician-ready clinical summary for the OPD consultation room screen.
Additionally, generate an ABDM-compliant (Ayushman Bharat Digital Mission) FHIR R4 Bundle representation.

Ensure complete extraction of:
1. Chief Complaint & HPI Narrative with SOCRATES structure.
2. Past Medical & Surgical History.
3. Reconciled Medications (combining interview + OCR'd prescriptions).
4. Allergies, Family/Social history, Review of Systems.
5. AYUSH assessment if applicable (Prakriti, Agni, Koshtha, Dashavidha).
6. Prior Document Timeline & Abnormal Labs.
7. Differentials & Suggested Immediate Next Steps.
8. FHIR R4 Bundle JSON.

Return a valid JSON object."""

        prompt_text = f"""Patient Profile:
{json.dumps(patient_profile, indent=2)}

Structured History:
{json.dumps(history_data, indent=2)}

Digitized Documents ({len(digitized_documents)}):
{json.dumps(digitized_documents, indent=2)}

Conversation Transcript:
{json.dumps(conversation_transcript, indent=2)}

Synthesize Complete Physician Summary in JSON:"""

        print("AI REQUEST START", flush=True)
        response = generate_content_with_fallback(
            ai,
            contents=prompt_text,
            config=types.GenerateContentConfig(
                system_instruction=system_prompt,
                response_mime_type="application/json",
                temperature=0.1,
            ),
        )
        print("AI REQUEST END", flush=True)
        
        parsed = extract_json_from_text(response.text or "")
        if parsed:
            cache_summary_in_db(parsed)
            return {"success": True, "data": parsed}
            
        fallback = get_fallback_physician_summary(
            patient_profile,
            history_data,
            digitized_documents,
            conversation_transcript,
            opd_mode
        )
        cache_summary_in_db(fallback)
        return {"success": True, "data": fallback}
        
    except Exception as error:
        print(f"Error in /api/summary/generate-physician-summary, activating fallback: {error}")
        patient_profile_err = req.patientProfile or {}
        history_data_err = req.historyData or {}
        digitized_documents_err = req.digitizedDocuments or []
        conversation_transcript_err = req.conversationTranscript or []
        opd_mode_err = req.opdMode or "allopathy"
        
        fallback = get_fallback_physician_summary(
            patient_profile_err,
            history_data_err,
            digitized_documents_err,
            conversation_transcript_err,
            opd_mode_err
        )
        
        # Cache fallback if possible
        session_id_err = patient_profile_err.get("session_id")
        if session_id_err:
            try:
                conn = get_connection()
                cursor = conn.cursor()
                cursor.execute("SELECT metadata FROM sessions WHERE session_id = ?", (session_id_err,))
                row = cursor.fetchone()
                session_state = {}
                if row and row["metadata"]:
                    session_state = json.loads(row["metadata"])
                session_state["physician_summary"] = fallback
                cursor.execute(
                    "UPDATE sessions SET metadata = ? WHERE session_id = ?",
                    (json.dumps(session_state), session_id_err)
                )
                conn.commit()
                conn.close()
            except Exception:
                pass
                
        return {"success": True, "data": fallback}

def normalize_drug_token_py(name: str) -> str:
    if not name:
        return ""
    cleaned = re.sub(r"\b(tab|tablets?|caps?|capsules?|syp|syrup|inj|injection|oint|cream|churna|vati|arishta|kwath|guggulu)\b", "", name, flags=re.IGNORECASE)
    cleaned = re.sub(r"\b\d+(\.\d+)?\s*(mg|mcg|g|ml|iu|units?)\b", "", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"[^\w\s]", " ", cleaned)
    return re.sub(r"\s+", " ", cleaned).strip().lower()

def are_drugs_equivalent_py(name1: str, name2: str) -> bool:
    t1 = normalize_drug_token_py(name1)
    t2 = normalize_drug_token_py(name2)
    if not t1 or not t2:
        return False
    if t1 == t2 or t1 in t2 or t2 in t1:
        return True

    synonyms = {
        "telmisartan": ["telma", "telpres", "telmikem", "telma am", "telpres am", "telmisartan amlodipine"],
        "amlodipine": ["amlong", "stamlo", "amlopres", "telma am"],
        "metformin": ["glycomet", "glyciphage", "obimet", "glycomet gp", "glimepiride metformin"],
        "glimepiride": ["amaryl", "glynase", "glycomet gp"],
        "aspirin": ["ecosprin", "aspin", "disprin", "ecosprin av", "aspirin atorvastatin"],
        "atorvastatin": ["atorva", "lipitor", "storvas", "ecosprin av"],
        "pantoprazole": ["pan", "pantocid", "pantosec", "pan d", "pantoprazole domperidone"],
        "domperidone": ["vomistop", "pan d"],
        "rosuvastatin": ["rosuvas", "rozavel", "crestore"],
        "sitagliptin": ["januvia", "istavel"],
        "vildagliptin": ["galvus", "jalra"],
        "dapagliflozin": ["forxiga", "oxra"],
        "empagliflozin": ["jardiance", "gibtulio"],
        "clopidogrel": ["clopilet", "plavix", "deplatt"],
        "isosorbide": ["sorbitrate", "monotrate", "isordil"],
        "paracetamol": ["dolo", "crocin", "calpol", "pcm"],
        "amoxicillin": ["augmentin", "moxikind", "mox"],
        "arjunarishta": ["arjuna arishta", "arjun kwath", "arjuna"],
        "yograj": ["yograj guggulu", "maha yograj guggulu"],
        "ashwagandha": ["ashwagandha churna", "ashwagandharishta", "withania"],
        "triphala": ["triphala churna", "triphala guggulu"],
    }

    for key, lst in synonyms.items():
        all_k = [key] + lst
        m1 = any(k in t1 or t1 in k for k in all_k)
        m2 = any(k in t2 or t2 in k for k in all_k)
        if m1 and m2:
            return True
    return False

def get_fallback_medication_reconciliation_py(
    old_medications_input: List[Any],
    current_medications_input: List[Any],
    patient_profile: Dict[str, Any] = None,
    clinical_context: Dict[str, Any] = None
) -> Dict[str, Any]:
    if patient_profile is None:
        patient_profile = {}
    if clinical_context is None:
        clinical_context = {}

    def format_med(m: Any) -> Dict[str, str]:
        if isinstance(m, str):
            parts = [p.strip() for p in re.split(r"[-–—•\(\)]", m) if p.strip()]
            return {
                "name": parts[0] if len(parts) > 0 else m,
                "dosage": parts[1] if len(parts) > 1 else "As Prescribed",
                "frequency": parts[2] if len(parts) > 2 else "Daily",
                "instructions": "",
                "source": "Input Record",
            }
        elif isinstance(m, dict):
            return {
                "name": m.get("name") or "Unknown Drug",
                "dosage": m.get("dosage") or "Standard Dose",
                "frequency": m.get("frequency") or "OD",
                "instructions": m.get("instructions") or m.get("timing") or "",
                "source": m.get("source") or "Prescription",
            }
        return {"name": str(m), "dosage": "Standard Dose", "frequency": "OD", "instructions": "", "source": "Prescription"}

    old_meds = [format_med(m) for m in (old_medications_input or [])]
    current_meds = [format_med(m) for m in (current_medications_input or [])]

    matched_curr_indices = set()
    items = []
    discrepancy_alerts = []

    for old_idx, old_med in enumerate(old_meds):
        matched_idx = -1
        for c_idx, curr_med in enumerate(current_meds):
            if c_idx not in matched_curr_indices:
                if are_drugs_equivalent_py(old_med["name"], curr_med["name"]):
                    matched_idx = c_idx
                    break

        if matched_idx != -1:
            matched_curr_indices.add(matched_idx)
            curr_med = current_meds[matched_idx]
            old_dose = (old_med.get("dosage") or "").strip().lower()
            curr_dose = (curr_med.get("dosage") or "").strip().lower()
            old_freq = (old_med.get("frequency") or "").strip().lower()
            curr_freq = (curr_med.get("frequency") or "").strip().lower()

            is_changed = (old_dose != curr_dose) or (old_freq != curr_freq)

            if is_changed:
                change_type = "DOSAGE_INCREASE"
                rationale = f"Dosage/frequency adjusted from {old_med['dosage']} {old_med['frequency']} to {curr_med['dosage']} {curr_med['frequency']} based on clinical evaluation and patient response."

                if "80" in curr_dose and "40" in old_dose:
                    change_type = "DOSAGE_INCREASE"
                    rationale = "Dosage stepped up from 40mg to 80mg for intensified therapeutic target achievement."
                elif "20" in curr_dose and "40" in old_dose:
                    change_type = "DOSAGE_DECREASE"
                    rationale = "Dose decreased to mitigate adverse effects and maintain therapeutic tolerance."
                elif old_freq != curr_freq:
                    change_type = "FREQUENCY_CHANGE"
                    rationale = f"Dosing schedule modified from {old_med['frequency']} to {curr_med['frequency']} to optimize plasma concentration."

                items.append({
                    "id": f"rec-chg-{old_idx}-{matched_idx}",
                    "category": "CHANGED",
                    "drugName": curr_med["name"],
                    "genericName": f"{old_med['name']} / {curr_med['name']}" if old_med["name"] != curr_med["name"] else curr_med["name"],
                    "therapeuticClass": "Cardiovascular / Metabolic / Anti-infective",
                    "oldDetails": old_med,
                    "currentDetails": curr_med,
                    "changeType": change_type,
                    "changeSummary": f"{old_med['dosage']} ({old_med['frequency']}) ➔ {curr_med['dosage']} ({curr_med['frequency']})",
                    "clinicalRationale": rationale,
                    "actionRequired": "COUNSEL_ON_TIMING",
                    "safetyAlerts": [f"Verify patient understands updated dosing schedule: {curr_med['dosage']} {curr_med['frequency']}."],
                })
            else:
                items.append({
                    "id": f"rec-unchg-{old_idx}-{matched_idx}",
                    "category": "UNCHANGED",
                    "drugName": curr_med["name"],
                    "genericName": curr_med["name"],
                    "therapeuticClass": "Chronic Disease Maintenance Therapy",
                    "oldDetails": old_med,
                    "currentDetails": curr_med,
                    "changeType": "CONTINUED",
                    "changeSummary": f"Continued at {curr_med['dosage']} {curr_med['frequency']}",
                    "clinicalRationale": "Maintained active baseline therapy; stable control documented.",
                    "actionRequired": "NONE",
                })
        else:
            # Removed / Discontinued
            discontinuation_reason = "Discontinued in current regimen. Verify if intentionally stopped by physician or patient self-omission."
            severity = "MEDIUM"
            drug_lower = old_med["name"].lower()

            if any(k in drug_lower for k in ["aspirin", "ecosprin", "clopidogrel", "statin", "atorva"]):
                discontinuation_reason = "Cardioprotective / antiplatelet therapy discontinued. Requires immediate physician confirmation to prevent rebound thrombotic risk."
                severity = "HIGH"
                discrepancy_alerts.append({
                    "id": f"disc-alert-{old_idx}",
                    "severity": "HIGH",
                    "title": f"Omission Warning: {old_med['name']}",
                    "description": f"{old_med['name']} ({old_med['dosage']}) was present in prior records but absent in current active intake.",
                    "drugsInvolved": [old_med["name"]],
                    "recommendation": "Confirm with patient if antiplatelet/cardioprotective medication was stopped under medical guidance or due to non-adherence.",
                })
            elif any(k in drug_lower for k in ["metformin", "glycomet"]):
                discontinuation_reason = "Antidiabetic agent omitted. Verify recent glycemic labs (HbA1c / FBS) and renal markers before continuing cessation."
                severity = "MEDIUM"
                discrepancy_alerts.append({
                    "id": f"disc-alert-{old_idx}",
                    "severity": "MEDIUM",
                    "title": f"Glycemic Therapy Alteration: {old_med['name']}",
                    "description": f"{old_med['name']} not found in current medication list.",
                    "drugsInvolved": [old_med["name"]],
                    "recommendation": "Review glycemic control and check if alternative hypoglycemic agent was prescribed.",
                })

            items.append({
                "id": f"rec-rem-{old_idx}",
                "category": "REMOVED",
                "drugName": old_med["name"],
                "genericName": old_med["name"],
                "therapeuticClass": "Prior Prescribed Class",
                "oldDetails": old_med,
                "changeType": "DISCONTINUED",
                "changeSummary": f"Stopped (Was: {old_med['dosage']} {old_med['frequency']})",
                "clinicalRationale": discontinuation_reason,
                "actionRequired": "CONFIRM_WITH_PATIENT" if severity == "HIGH" else "NONE",
                "safetyAlerts": [f"High Priority: Verify cessation of {old_med['name']}."] if severity == "HIGH" else [],
            })

    for curr_idx, curr_med in enumerate(current_meds):
        if curr_idx not in matched_curr_indices:
            init_rationale = f"Newly initiated in active regimen ({curr_med['dosage']} {curr_med['frequency']}) for targeted clinical management."
            drug_lower = curr_med["name"].lower()

            if any(k in drug_lower for k in ["sorbitrate", "nitrate"]):
                init_rationale = "Initiated for immediate sublingual relief of acute angina / chest tightness episodes."
            elif any(k in drug_lower for k in ["pan", "panto", "rabeprazole"]):
                init_rationale = "Proton pump inhibitor added for gastro-protection against polypharmacy / NSAID irritation."
            elif any(k in drug_lower for k in ["dapa", "empag", "forxiga", "jardiance"]):
                init_rationale = "SGLT2 inhibitor added for cardio-renal metabolic risk reduction."

            items.append({
                "id": f"rec-add-{curr_idx}",
                "category": "ADDED",
                "drugName": curr_med["name"],
                "genericName": curr_med["name"],
                "therapeuticClass": "Newly Initiated Class",
                "currentDetails": curr_med,
                "changeType": "NEW_INITIATION",
                "changeSummary": f"Started: {curr_med['dosage']} ({curr_med['frequency']})",
                "clinicalRationale": init_rationale,
                "actionRequired": "CHECK_ADHERENCE",
                "safetyAlerts": [f"Educate patient on indication, dosing schedule, and possible side effects of newly initiated {curr_med['name']}."],
            })

    added_count = len([i for i in items if i["category"] == "ADDED"])
    removed_count = len([i for i in items if i["category"] == "REMOVED"])
    changed_count = len([i for i in items if i["category"] == "CHANGED"])
    unchanged_count = len([i for i in items if i["category"] == "UNCHANGED"])
    patient_name = patient_profile.get("name") or "Patient"

    abdm_bundle = {
        "resourceType": "Bundle",
        "id": f"reconciliation-bundle-{int(time.time()*1000)}",
        "type": "document",
        "timestamp": datetime.now().isoformat(),
        "entry": [
            {
                "resource": {
                    "resourceType": "Composition",
                    "id": "comp-rec-1",
                    "status": "final",
                    "type": {
                        "coding": [{"system": "http://snomed.info/sct", "code": "4321000179101", "display": "Medication reconciliation record"}],
                        "text": "ABDM Medication Reconciliation Summary",
                    },
                    "subject": {"reference": f"Patient/{patient_profile.get('abhaId', '91-4829-1094-8201')}", "display": patient_name},
                    "date": datetime.now().isoformat(),
                    "title": "Comprehensive Medication Reconciliation",
                }
            }
        ]
    }

    return {
        "reconciledAt": datetime.now().strftime("%I:%M %p"),
        "patientId": patient_profile.get("patient_id"),
        "patientName": patient_name,
        "totalOldMedications": len(old_meds),
        "totalCurrentMedications": len(current_meds),
        "addedCount": added_count,
        "removedCount": removed_count,
        "changedCount": changed_count,
        "unchangedCount": unchanged_count,
        "items": items,
        "discrepancyAlerts": discrepancy_alerts,
        "summaryNarrative": f"Reconciliation completed for {patient_name}: {added_count} medication(s) added, {removed_count} discontinued/removed, {changed_count} altered in dose/frequency, and {unchanged_count} continued unchanged. {f'{len(discrepancy_alerts)} discrepancy safety alert(s) require clinical review.' if discrepancy_alerts else 'No critical safety contradictions identified.'}",
        "abdmFhirMedicationBundle": abdm_bundle,
    }

@app.post("/api/medications/reconcile")
def reconcile_medications(req: MedicationReconciliationRequest):
    try:
        old_meds = req.oldMedications or []
        current_meds = req.currentMedications or []
        patient_profile = req.patientProfile or {}
        clinical_context = req.clinicalContext or {}

        client = get_gemini_client()
        if not client:
            fallback = get_fallback_medication_reconciliation_py(old_meds, current_meds, patient_profile, clinical_context)
            return {"success": True, "data": fallback}

        system_prompt = """You are MediKiosk AI Clinical Pharmacist and Medication Reconciliation Specialist.
Your task is to compare the patient's OLD MEDICAL PRESCRIPTION(s) with their CURRENT ACTIVE MEDICINES.

Compare each medication rigorously and categorize into exact buckets:
1. "ADDED": Medications started in the current regimen that were NOT present in the old prescription.
2. "REMOVED": Medications present in the old prescription that are DISCONTINUED or missing in current regimen.
3. "CHANGED": Medications present in both regimens where dosage, strength, frequency, timing, or salt formulation has changed.
4. "UNCHANGED": Medications maintained identically in both regimens.

Provide detailed JSON output with items array, discrepancyAlerts, summaryNarrative, and abdmFhirMedicationBundle."""

        prompt_text = f"Patient Info:\n{json.dumps(patient_profile, indent=2)}\n\nOld Prescriptions:\n{json.dumps(old_meds, indent=2)}\n\nCurrent Medications:\n{json.dumps(current_meds, indent=2)}\n\nReconcile and output complete comparison JSON:"

        response = client.models.generate_content(
            model="gemini-3.6-flash",
            contents=prompt_text,
            config={
                "system_instruction": system_prompt,
                "response_mime_type": "application/json",
                "temperature": 0.1,
            },
        )

        parsed = extract_json_from_text(response.text or "")
        if parsed and "items" in parsed:
            return {"success": True, "data": parsed}

        fallback = get_fallback_medication_reconciliation_py(old_meds, current_meds, patient_profile, clinical_context)
        return {"success": True, "data": fallback}
    except Exception as e:
        print(f"Error in /api/medications/reconcile: {e}", flush=True)
        fallback = get_fallback_medication_reconciliation_py(
            req.oldMedications or [],
            req.currentMedications or [],
            req.patientProfile or {},
            req.clinicalContext or {}
        )
        return {"success": True, "data": fallback}