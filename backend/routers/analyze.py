"""
Analyze Router — runs the complete AI pipeline on an uploaded document.
POST /analyze/{session_id}
GET  /session/{session_id}
"""

import json
from fastapi import APIRouter, HTTPException
from db.database import get_session, update_session, get_analysis_result
from models.schemas import AnalysisResult
from services.ocr_service import ocr_service
from services.classifier import classify_document
from services.extractor import extract_information
from services.knowledge_base import knowledge_base
from services.gap_analyzer import run_gap_analysis
from services.action_planner import generate_action_plan

router = APIRouter()


@router.post("/analyze/{session_id}", response_model=AnalysisResult)
async def analyze_document(session_id: str):
    """
    Run the full AI pipeline on an uploaded document:
    1. OCR — extract text from the file
    2. Classify — determine document type
    3. Extract — pull structured info via LLM
    4. Knowledge Base — load ground-truth requirements
    5. Gap Analysis — find missing documents
    6. Action Plan — generate personalized steps

    Returns the complete AnalysisResult.
    """
    # ── Load session ─────────────────────────────────────────────────────── #
    session = get_session(session_id)
    if session is None:
        raise HTTPException(status_code=404, detail=f"Session '{session_id}' not found.")

    # ── Check cache ───────────────────────────────────────────────────────── #
    if session.get("extracted_json"):
        cached = get_analysis_result(session_id)
        if cached:
            return AnalysisResult(**cached)

    file_path = session.get("file_path")
    if not file_path:
        raise HTTPException(status_code=400, detail="No file associated with this session.")

    # ── Step 1: OCR ────────────────────────────────────────────────────────  #
    try:
        ocr_text = ocr_service.extract_text(file_path)
    except Exception as e:
        raise HTTPException(
            status_code=422,
            detail=f"OCR extraction failed: {str(e)}. Try a clearer scan.",
        )

    if not ocr_text or len(ocr_text.strip()) < 20:
        raise HTTPException(
            status_code=422,
            detail="Could not extract enough text from the document. Try a higher quality scan.",
        )

    update_session(session_id, "ocr_text", ocr_text)

    # ── Step 2: Classify ──────────────────────────────────────────────────── #
    doc_type_key = classify_document(ocr_text)

    # ── Step 3: Extract ───────────────────────────────────────────────────── #
    extracted_info = extract_information(ocr_text, doc_type_key)

    # ── Step 4: Knowledge Base ────────────────────────────────────────────── #
    kb_entry = knowledge_base.get(doc_type_key)
    required_from_kb = knowledge_base.get_required_documents(doc_type_key)

    # ── Step 5: Gap Analysis ──────────────────────────────────────────────── #
    checklist, missing_documents = run_gap_analysis(
        document_type_key=doc_type_key,
        extracted_documents=extracted_info.required_documents,
    )

    # ── Step 6: Action Plan ───────────────────────────────────────────────── #
    action_plan = generate_action_plan(
        document_type_key=doc_type_key,
        document_display_name=extracted_info.document_type,
        missing_documents=missing_documents,
        kb_entry=kb_entry,
    )

    # ── Assemble result ───────────────────────────────────────────────────── #
    result = AnalysisResult(
        session_id=session_id,
        document_type_key=doc_type_key,
        extracted_info=extracted_info,
        required_from_kb=required_from_kb,
        provided_documents=extracted_info.required_documents,
        missing_documents=missing_documents,
        action_plan=action_plan,
        checklist=checklist,
    )

    # ── Cache in SQLite ───────────────────────────────────────────────────── #
    update_session(session_id, "extracted_json", result.model_dump_json())

    return result


@router.get("/session/{session_id}", response_model=AnalysisResult)
async def get_cached_result(session_id: str):
    """Retrieve a previously computed analysis result from cache."""
    cached = get_analysis_result(session_id)
    if cached is None:
        raise HTTPException(
            status_code=404,
            detail=f"No analysis found for session '{session_id}'. Run POST /analyze/{session_id} first.",
        )
    return AnalysisResult(**cached)


@router.get("/sessions/recent")
async def get_recent_sessions(limit: int = 10):
    """
    Return the most recent N sessions with verdict summary for the dashboard.
    Extracts verdict, document_display_name, and case_number from cached tribunal_json.
    """
    import sqlite3
    from db.database import get_connection

    conn = get_connection()
    rows = conn.execute(
        "SELECT id, filename, tribunal_json, created_at FROM sessions ORDER BY created_at DESC LIMIT ?",
        (limit,)
    ).fetchall()
    conn.close()

    sessions = []
    for row in rows:
        item = {
            "id": row["id"],
            "filename": row["filename"],
            "created_at": row["created_at"],
        }
        # Extract verdict metadata from tribunal_json cache if present
        if row["tribunal_json"]:
            try:
                tribunal = json.loads(row["tribunal_json"])
                item["verdict"] = tribunal.get("judge", {}).get("verdict")
                item["document_display_name"] = tribunal.get("document_display_name")
                item["case_number"] = tribunal.get("case_number")
            except Exception:
                pass
        sessions.append(item)

    return {"sessions": sessions}
