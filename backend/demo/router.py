"""
Demo Router — NyayaSetu

Provides shortcut endpoints to load a demo case directly into the tribunal
without needing a real file upload + OCR. Perfect for hackathon demos.

POST /demo/{case_id}  → Creates a session pre-loaded with demo OCR text,
                        runs the full tribunal pipeline, returns TribunalVerdict.
GET  /demo/           → List available demo cases
"""

import json
import uuid
from fastapi import APIRouter, HTTPException
from models.schemas import TribunalVerdict
from demo.demo_cases import get_demo_case, list_demo_cases
from services.advocate_agent import run_advocate_agent
from services.auditor_agent import run_auditor_agent
from services.judge_agent import run_judge_agent
from services.gap_analyzer import run_gap_analysis
from services.knowledge_base import knowledge_base

router = APIRouter(prefix="/demo", tags=["Demo Cases"])


def _make_case_number(prefix: str) -> str:
    import uuid as _uuid
    uid = _uuid.uuid4().hex[:4].upper()
    return f"{prefix[:3].upper()}-2026-{uid}"


@router.get("/")
async def list_cases():
    """List all available demo cases (A, B, C) with their names."""
    return {"cases": list_demo_cases()}


@router.post("/{case_id}", response_model=TribunalVerdict)
async def run_demo_case(case_id: str):
    """
    Run the full 3-agent tribunal on a pre-loaded demo case (A, B, or C).

    Bypasses OCR — uses hardcoded EPF Form 19 document text.
    Perfect for live hackathon demos without needing a physical file upload.
    """
    case = get_demo_case(case_id)
    if not case:
        raise HTTPException(
            status_code=404,
            detail=f"Demo case '{case_id.upper()}' not found. Available: A, B, C."
        )

    doc_type_key = case["doc_type_key"]
    session_id = str(uuid.uuid4())

    print(f"[Demo] Starting case {case_id.upper()}: {case['name']}")

    # ── Gap Analysis ──────────────────────────────────────────────────────── #
    checklist, missing_documents = run_gap_analysis(
        document_type_key=doc_type_key,
        extracted_documents=case["provided_documents"],
    )
    print(f"[Demo] Gap analysis complete. Missing: {missing_documents}")

    # ── Citizen Advocate ──────────────────────────────────────────────────── #
    print("[Demo] Running Citizen Advocate...")
    advocate = run_advocate_agent(
        doc_type_key=doc_type_key,
        doc_display_name=case["doc_display_name"],
        ocr_text=case["ocr_text"],
        provided_documents=case["provided_documents"],
        applicant_name=case["applicant_name"],
    )

    # ── Bureaucracy Auditor ───────────────────────────────────────────────── #
    kb_entry = knowledge_base.get(doc_type_key)
    print("[Demo] Running Bureaucracy Auditor...")
    auditor = run_auditor_agent(
        doc_type_key=doc_type_key,
        doc_display_name=case["doc_display_name"],
        kb_entry=kb_entry,
        missing_documents=missing_documents,
        provided_documents=case["provided_documents"],
        advocate_argument=advocate.argument,
    )

    # ── Settlement Judge ──────────────────────────────────────────────────── #
    print("[Demo] Running Settlement Judge...")
    judge = run_judge_agent(
        doc_type_key=doc_type_key,
        doc_display_name=case["doc_display_name"],
        kb_entry=kb_entry,
        advocate_argument=advocate.argument,
        advocate_confidence=advocate.confidence,
        auditor_argument=auditor.argument,
        auditor_objections=[o.model_dump() for o in auditor.objections],
        auditor_rejection_prob=auditor.rejection_probability,
    )

    verdict = TribunalVerdict(
        session_id=session_id,
        case_number=case["case_number"],
        document_type_key=doc_type_key,
        document_display_name=case["doc_display_name"],
        applicant_name=case["applicant_name"],
        checklist=checklist,
        missing_documents=missing_documents,
        advocate=advocate,
        auditor=auditor,
        judge=judge,
    )

    print(f"[Demo] DONE Case {case_id.upper()} - Verdict: {verdict.judge.verdict}")
    return verdict
