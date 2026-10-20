import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).parent / "medikiosk.db"

def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_connection()

    conn.execute("""
        CREATE TABLE IF NOT EXISTS patients (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            patient_id TEXT UNIQUE,
            abha_id TEXT,
            name TEXT,
            age INTEGER,
            gender TEXT,
            phone TEXT,
            mobile TEXT,
            state TEXT,
            department TEXT,
            token_number TEXT,
            registered_at TEXT,
            consent_granted INTEGER DEFAULT 0,
            language TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # Check if columns exist (for backward compatibility if database already existed)
    cursor = conn.execute("PRAGMA table_info(patients)")
    columns = [row[1] for row in cursor.fetchall()]
    
    new_cols = {
        "patient_id": "TEXT",
        "abha_id": "TEXT",
        "mobile": "TEXT",
        "state": "TEXT",
        "department": "TEXT",
        "token_number": "TEXT",
        "registered_at": "TEXT",
        "consent_granted": "INTEGER DEFAULT 0"
    }
    
    for col, col_type in new_cols.items():
        if col not in columns:
            if col == "patient_id":
                conn.execute("ALTER TABLE patients ADD COLUMN patient_id TEXT")
                conn.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_patients_patient_id ON patients(patient_id)")
            else:
                conn.execute(f"ALTER TABLE patients ADD COLUMN {col} {col_type}")

    # Create sessions table
    conn.execute("""
        CREATE TABLE IF NOT EXISTS sessions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_id TEXT UNIQUE NOT NULL,
            patient_id TEXT NOT NULL,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            status TEXT DEFAULT 'active',
            metadata TEXT,
            FOREIGN KEY (patient_id) REFERENCES patients(patient_id)
        )
    """)

    # Recreate conversations table if it is outdated (e.g. lacks session_id column)
    cursor = conn.execute("PRAGMA table_info(conversations)")
    columns = [row[1] for row in cursor.fetchall()]
    if "session_id" not in columns:
        conn.execute("DROP TABLE IF EXISTS conversations")

    conn.execute("""
        CREATE TABLE IF NOT EXISTS conversations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            patient_id TEXT NOT NULL,
            session_id TEXT NOT NULL,
            role TEXT NOT NULL,
            message TEXT NOT NULL,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (patient_id) REFERENCES patients(patient_id),
            FOREIGN KEY (session_id) REFERENCES sessions(session_id)
        )
    """)

    # Create clinical histories table
    conn.execute("""
        CREATE TABLE IF NOT EXISTS clinical_histories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            patient_id TEXT NOT NULL,
            session_id TEXT UNIQUE NOT NULL,
            chief_complaint TEXT,
            hpi TEXT,
            past_medical_history TEXT,
            surgical_history TEXT,
            medications TEXT,
            allergies TEXT,
            family_history TEXT,
            social_history TEXT,
            review_of_systems TEXT,
            red_flags TEXT,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (patient_id) REFERENCES patients(patient_id),
            FOREIGN KEY (session_id) REFERENCES sessions(session_id)
        )
    """)

    # Create medical_documents table
    conn.execute("""
        CREATE TABLE IF NOT EXISTS medical_documents (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            document_id TEXT UNIQUE NOT NULL,
            patient_id TEXT NOT NULL,
            session_id TEXT NOT NULL,
            file_name TEXT NOT NULL,
            document_type TEXT NOT NULL,
            file_path TEXT NOT NULL,
            upload_timestamp TEXT DEFAULT CURRENT_TIMESTAMP,
            processing_status TEXT DEFAULT 'pending',
            ocr_text TEXT,
            extraction_result TEXT,
            FOREIGN KEY (patient_id) REFERENCES patients(patient_id),
            FOREIGN KEY (session_id) REFERENCES sessions(session_id)
        )
    """)

    conn.commit()
    conn.close()

    print(f"Database created/connected at: {DB_PATH}", flush=True)