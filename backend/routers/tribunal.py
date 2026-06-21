"""
Tribunal Router — NyayaSetu

POST /tribunal/{session_id}   → Run the full 3-agent tribunal pipeline
GET  /tribunal/{session_id}   → Retrieve cached verdict

The tribunal replaces the old /analyze endpoint for the new NyayaSetu UI.
The old /analyze route is kept for backward compatibility.
"""

import json
from fastapi import APIRouter, HTTPException
from db.database import get_session, update_session
from models.schemas import TribunalVerdict
from services.tribunal_orchestrator import run_tribunal

router = APIRouter(prefix="/tribunal", tags=["NyayaSetu Tribunal"])


@router.post("/{session_id}", response_model=TribunalVerdict)
async def run_tribunal_endpoint(session_id: str):
    """
    Run the full NyayaSetu Tribunal pipeline on an uploaded document.

    Pipeline:
      OCR → Classify → Extract → Gap Analysis →
      Advocate Agent → Auditor Agent → Judge Agent

    Returns a TribunalVerdict with:
    - 3 agent outputs (advocate, auditor, judge)
    - Final verdict (APPROVED / NEEDS_CORRECTION / REJECTED)
    - Confidence scores and remediation steps
    """
    # ── Load session ──────────────────────────────────────────────────────── #
    session = get_session(session_id)
    if session is None:
        raise HTTPException(status_code=404, detail=f"Session '{session_id}' not found.")

    # ── Check cache ───────────────────────────────────────────────────────── #
    cached_tribunal = session.get("tribunal_json")
    if cached_tribunal:
        try:
            data = json.loads(cached_tribunal)
            return TribunalVerdict(**data)
        except Exception:
            pass  # Cache corrupted — re-run

    file_path = session.get("file_path")
    if not file_path:
        raise HTTPException(status_code=400, detail="No file associated with this session.")

    # ── Run tribunal ──────────────────────────────────────────────────────── #
    try:
        verdict = await run_tribunal(session_id=session_id, file_path=file_path)
    except RuntimeError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Tribunal failed unexpectedly: {str(e)}"
        )

    # ── Cache verdict ─────────────────────────────────────────────────────── #
    update_session(session_id, "tribunal_json", verdict.model_dump_json())

    return verdict


@router.get("/{session_id}", response_model=TribunalVerdict)
async def get_cached_tribunal(session_id: str):
    """Retrieve a previously computed tribunal verdict from cache."""
    session = get_session(session_id)
    if session is None:
        raise HTTPException(status_code=404, detail=f"Session '{session_id}' not found.")

    cached_tribunal = session.get("tribunal_json")
    if not cached_tribunal:
        raise HTTPException(
            status_code=404,
            detail=f"No tribunal verdict for session '{session_id}'. Run POST /tribunal/{session_id} first.",
        )

    try:
        data = json.loads(cached_tribunal)
        return TribunalVerdict(**data)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to parse cached verdict: {e}")


@router.get("/{session_id}/audit")
async def get_session_audit_logs(session_id: str):
    """Retrieve audit logs for transparency."""
    from db.database import get_audit_logs
    session = get_session(session_id)
    if session is None:
        raise HTTPException(status_code=404, detail=f"Session '{session_id}' not found.")
    
    logs = get_audit_logs(session_id)
    return {"session_id": session_id, "logs": logs}
