"""
Tribunal Orchestrator — NyayaSetu

Coordinates the async 3-agent pipeline:
  1. Prepare (OCR + Classify + Extract + Gap Analysis)  — sync, fast
  2. Citizen Advocate + Bureaucracy Auditor             — run CONCURRENTLY via asyncio.gather
  3. Settlement Judge                                    — runs after both are done

Returns a TribunalVerdict.
"""

import asyncio
import uuid
from models.schemas import (
    TribunalVerdict,
    AdvocateOutput,
    AuditorOutput,
    JudgeOutput,
    ChecklistItem,
)
from services.ocr_service import ocr_service
from services.classifier import classify_document
from services.extractor import extract_information
from services.knowledge_base import knowledge_base
from services.gap_analyzer import run_gap_analysis
from services.advocate_agent import run_advocate_agent
from services.auditor_agent import run_auditor_agent
from services.judge_agent import run_judge_agent


def _make_case_number(doc_type_key: str) -> str:
    """Generate a case number like EPF-2026-A3F7."""
    prefix = doc_type_key.split("_")[0].upper()[:3]
    uid = uuid.uuid4().hex[:4].upper()
    return f"{prefix}-2026-{uid}"


async def run_tribunal(session_id: str, file_path: str) -> TribunalVerdict:
    """
    Full async tribunal pipeline. Takes a session_id and file path.
    Returns a TribunalVerdict or raises RuntimeError on fatal failure.

    Advocate and Auditor Gemini calls run CONCURRENTLY (asyncio.gather),
    cutting ~40% off total latency vs. sequential execution.
    """
    print(f"[Tribunal] Starting for session: {session_id}")

    # ── Step 1: OCR ────────────────────────────────────────────────────────── #
    try:
        ocr_text = await asyncio.to_thread(ocr_service.extract_text, file_path)
    except Exception as e:
        raise RuntimeError(f"OCR failed: {e}")

    if not ocr_text or len(ocr_text.strip()) < 20:
        raise RuntimeError(
            "Could not extract enough text from the document. "
            "Try a higher quality scan or a text-based PDF."
        )

    print(f"[Tribunal] OCR complete: {len(ocr_text)} chars")

    # ── Step 2: Classify ───────────────────────────────────────────────────── #
    doc_type_key = await asyncio.to_thread(classify_document, ocr_text)
    print(f"[Tribunal] Classified as: {doc_type_key}")

    # ── Step 3: Extract ────────────────────────────────────────────────────── #
    extracted_info = await asyncio.to_thread(extract_information, ocr_text, doc_type_key)
    print(f"[Tribunal] Extracted info. Docs found: {extracted_info.required_documents}")

    # ── Step 4: Knowledge Base + Gap Analysis ──────────────────────────────── #
    kb_entry = knowledge_base.get(doc_type_key)
    checklist, missing_documents = run_gap_analysis(
        document_type_key=doc_type_key,
        extracted_documents=extracted_info.required_documents,
    )
    print(f"[Tribunal] Gap analysis complete. Missing: {missing_documents}")

    # ── Steps 5 + 6: Advocate + Auditor — CONCURRENT ──────────────────────── #
    print("[Tribunal] Running Citizen Advocate + Bureaucracy Auditor CONCURRENTLY...")

    advocate_coro = run_advocate_agent(
        doc_type_key=doc_type_key,
        doc_display_name=extracted_info.document_type,
        ocr_text=ocr_text,
        provided_documents=extracted_info.required_documents,
        applicant_name=extracted_info.applicant_name,
    )
    auditor_coro = run_auditor_agent(
        doc_type_key=doc_type_key,
        doc_display_name=extracted_info.document_type,
        kb_entry=kb_entry,
        missing_documents=missing_documents,
        provided_documents=extracted_info.required_documents,
        advocate_argument="[Pending — running concurrently]",  # Auditor doesn't need it for objections
    )

    advocate_output, auditor_output = await asyncio.gather(advocate_coro, auditor_coro)
    print(
        f"[Tribunal] Advocate confidence: {advocate_output.confidence:.0%} | "
        f"Auditor rejection prob: {auditor_output.rejection_probability:.0%}"
    )

    # ── Step 7: Judge Agent ────────────────────────────────────────────────── #
    print("[Tribunal] Running Settlement Judge Agent...")
    judge_output: JudgeOutput = await run_judge_agent(
        doc_type_key=doc_type_key,
        doc_display_name=extracted_info.document_type,
        kb_entry=kb_entry,
        advocate_argument=advocate_output.argument,
        advocate_confidence=advocate_output.confidence,
        auditor_argument=auditor_output.argument,
        auditor_objections=[o.model_dump() for o in auditor_output.objections],
        auditor_rejection_prob=auditor_output.rejection_probability,
    )

    # ── Assemble TribunalVerdict ───────────────────────────────────────────── #
    verdict = TribunalVerdict(
        session_id=session_id,
        case_number=_make_case_number(doc_type_key),
        document_type_key=doc_type_key,
        document_display_name=extracted_info.document_type,
        applicant_name=extracted_info.applicant_name,
        checklist=checklist,
        missing_documents=missing_documents,
        advocate=advocate_output,
        auditor=auditor_output,
        judge=judge_output,
    )

    # ── Step 8: Write Audit Logs for Transparency ──────────────────────────── #
    from db.database import log_audit
    try:
        log_audit(
            session_id=session_id,
            agent_name="Citizen Advocate",
            prompt_snippet=f"Task: Argue FOR approval.\nInput Docs: {', '.join(extracted_info.required_documents)}",
            reasoning=advocate_output.argument
        )
        log_audit(
            session_id=session_id,
            agent_name="Bureaucracy Auditor",
            prompt_snippet=f"Task: Find missing docs & rule violations.\nMissing: {', '.join(missing_documents)}",
            reasoning=auditor_output.argument
        )
        log_audit(
            session_id=session_id,
            agent_name="Settlement Judge",
            prompt_snippet=f"Task: Synthesize both sides into final verdict.",
            reasoning=f"Verdict: {judge_output.verdict}\n\n{judge_output.reasoning}"
        )
        print(f"[Tribunal] Audit logs written successfully.")
    except Exception as e:
        print(f"[Tribunal] Failed to write audit logs: {e}")

    print(
        f"[Tribunal] [SUCCESS] Complete. Verdict: {verdict.judge.verdict} | "
        f"Case: {verdict.case_number}"
    )
    return verdict
