"""
Export Router — generates and returns a PDF report for a completed tribunal verdict.
GET /export/{session_id}

Reads the tribunal_json field written by the tribunal pipeline.
Falls back to the legacy AnalysisResult schema for backward compatibility.
"""

import json
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from io import BytesIO
from db.database import get_session, get_analysis_result
from services.pdf_generator import generate_tribunal_pdf, generate_pdf

router = APIRouter()


@router.get("/export/{session_id}")
async def export_pdf(session_id: str):
    """
    Generate and stream a PDF report for a completed NyayaSetu tribunal verdict.
    Returns Content-Type: application/pdf with download header.
    """
    # ── Try tribunal verdict first (NyayaSetu) ───────────────────────────── #
    session = get_session(session_id)
    if session and session.get("tribunal_json"):
        try:
            verdict = json.loads(session["tribunal_json"])
            pdf_bytes = generate_tribunal_pdf(verdict)
            return StreamingResponse(
                content=BytesIO(pdf_bytes),
                media_type="application/pdf",
                headers={
                    "Content-Disposition": (
                        f"attachment; filename=nyayasetu_verdict_{session_id[:8]}.pdf"
                    )
                },
            )
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"PDF generation failed: {e}")

    # ── Fall back to legacy AnalysisResult schema ────────────────────────── #
    result = get_analysis_result(session_id)
    if result is None:
        raise HTTPException(
            status_code=404,
            detail=(
                f"No verdict found for session '{session_id}'. "
                "Run POST /tribunal/{session_id} first."
            ),
        )

    try:
        pdf_bytes = generate_pdf(result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"PDF generation failed: {e}")

    return StreamingResponse(
        content=BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={
            "Content-Disposition": (
                f"attachment; filename=nyayasetu_report_{session_id[:8]}.pdf"
            )
        },
    )
