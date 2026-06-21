import sqlite3
import uuid
import json
from datetime import datetime
from pathlib import Path
from dotenv import load_dotenv
import os

load_dotenv()

DB_PATH = os.getenv("SQLITE_DB_PATH", "./claimpilot.db")


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """Create tables if they don't exist."""
    conn = get_connection()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS sessions (
            id TEXT PRIMARY KEY,
            filename TEXT,
            file_path TEXT,
            ocr_text TEXT,
            extracted_json TEXT,
            tribunal_json TEXT,
            created_at TEXT
        )
    """)
    conn.execute("""
        CREATE TABLE IF NOT EXISTS audit_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_id TEXT,
            agent_name TEXT,
            prompt_snippet TEXT,
            reasoning TEXT,
            created_at TEXT,
            FOREIGN KEY(session_id) REFERENCES sessions(id)
        )
    """)
    conn.commit()
    # Migration: add tribunal_json column if upgrading from older schema
    try:
        conn.execute("ALTER TABLE sessions ADD COLUMN tribunal_json TEXT")
        conn.commit()
    except sqlite3.OperationalError:
        pass  # Column already exists
    conn.close()


def create_session(filename: str, file_path: str) -> str:
    """Insert a new session row and return the session ID."""
    session_id = str(uuid.uuid4())
    conn = get_connection()
    conn.execute(
        "INSERT INTO sessions (id, filename, file_path, created_at) VALUES (?, ?, ?, ?)",
        (session_id, filename, file_path, datetime.utcnow().isoformat()),
    )
    conn.commit()
    conn.close()
    return session_id


def get_session(session_id: str) -> dict | None:
    """Retrieve a session by ID. Returns None if not found."""
    conn = get_connection()
    row = conn.execute("SELECT * FROM sessions WHERE id = ?", (session_id,)).fetchone()
    conn.close()
    if row is None:
        return None
    return dict(row)


def update_session(session_id: str, field: str, value: str):
    """Update a single field in a session row."""
    allowed = {"ocr_text", "extracted_json", "tribunal_json", "filename", "file_path"}
    if field not in allowed:
        raise ValueError(f"Field '{field}' is not allowed for update.")
    conn = get_connection()
    conn.execute(f"UPDATE sessions SET {field} = ? WHERE id = ?", (value, session_id))
    conn.commit()
    conn.close()


def get_analysis_result(session_id: str) -> dict | None:
    """Return the parsed analysis result JSON for a session, or None."""
    session = get_session(session_id)
    if session is None or not session.get("extracted_json"):
        return None
    return json.loads(session["extracted_json"])


def log_audit(session_id: str, agent_name: str, prompt_snippet: str, reasoning: str):
    """Insert a new audit log entry."""
    conn = get_connection()
    conn.execute(
        "INSERT INTO audit_logs (session_id, agent_name, prompt_snippet, reasoning, created_at) VALUES (?, ?, ?, ?, ?)",
        (session_id, agent_name, prompt_snippet, reasoning, datetime.utcnow().isoformat()),
    )
    conn.commit()
    conn.close()


def get_audit_logs(session_id: str) -> list[dict]:
    """Retrieve audit logs for a session."""
    conn = get_connection()
    rows = conn.execute("SELECT * FROM audit_logs WHERE session_id = ? ORDER BY created_at ASC", (session_id,)).fetchall()
    conn.close()
    return [dict(row) for row in rows]
