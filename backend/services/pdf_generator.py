"""
PDF Generator — creates professionally formatted PDF reports using ReportLab.
Returns PDF as bytes (no file saved to disk).

Two entry points:
  generate_tribunal_pdf(verdict: dict) -> bytes   ← NyayaSetu Tribunal (primary)
  generate_pdf(analysis_result: dict) -> bytes     ← Legacy ClaimPilot (kept for compat)
"""

from datetime import datetime
from io import BytesIO
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
    HRFlowable,
)


# ──────────────────────────────────────────────────────────────────────────── #
# Color palette (NyayaSetu Dark Tribunal — adapted for print)
# ──────────────────────────────────────────────────────────────────────────── #
ADVOCATE_COLOR = colors.HexColor("#10B981")   # Emerald
AUDITOR_COLOR  = colors.HexColor("#EF4444")   # Crimson
JUDGE_COLOR    = colors.HexColor("#D97706")   # Amber (darkened for print)
APPROVED_BG    = colors.HexColor("#ECFDF5")   # Emerald-50
CORRECTION_BG  = colors.HexColor("#FFFBEB")   # Amber-50
REJECTED_BG    = colors.HexColor("#FEF2F2")   # Red-50
DARK           = colors.HexColor("#1E293B")   # Slate-800
MUTED          = colors.HexColor("#64748B")   # Slate-500
LIGHT_BG       = colors.HexColor("#F8FAFC")   # Slate-50
BORDER         = colors.HexColor("#E2E8F0")   # Slate-200
PRIMARY        = colors.HexColor("#4338CA")   # Indigo-700
SUCCESS        = colors.HexColor("#10B981")
DANGER         = colors.HexColor("#EF4444")


def _build_styles():
    base = getSampleStyleSheet()
    return {
        "title": ParagraphStyle(
            "Title", parent=base["Normal"],
            fontSize=20, textColor=DARK, spaceAfter=4, fontName="Helvetica-Bold",
        ),
        "subtitle": ParagraphStyle(
            "Subtitle", parent=base["Normal"],
            fontSize=9, textColor=MUTED, spaceAfter=2, fontName="Helvetica",
        ),
        "case_label": ParagraphStyle(
            "CaseLabel", parent=base["Normal"],
            fontSize=9, textColor=MUTED, spaceBefore=2, fontName="Helvetica",
        ),
        "section_header": ParagraphStyle(
            "SectionHeader", parent=base["Normal"],
            fontSize=11, textColor=PRIMARY, spaceBefore=14, spaceAfter=5,
            fontName="Helvetica-Bold",
        ),
        "agent_header": ParagraphStyle(
            "AgentHeader", parent=base["Normal"],
            fontSize=10, textColor=DARK, spaceBefore=6, spaceAfter=3,
            fontName="Helvetica-Bold",
        ),
        "body": ParagraphStyle(
            "Body", parent=base["Normal"],
            fontSize=9, textColor=DARK, spaceAfter=4, fontName="Helvetica", leading=14,
        ),
        "body_italic": ParagraphStyle(
            "BodyItalic", parent=base["Normal"],
            fontSize=9, textColor=DARK, spaceAfter=4, fontName="Helvetica-Oblique", leading=14,
        ),
        "approved": ParagraphStyle(
            "Approved", parent=base["Normal"],
            fontSize=14, textColor=ADVOCATE_COLOR, spaceAfter=4, fontName="Helvetica-Bold",
        ),
        "correction": ParagraphStyle(
            "Correction", parent=base["Normal"],
            fontSize=14, textColor=JUDGE_COLOR, spaceAfter=4, fontName="Helvetica-Bold",
        ),
        "rejected": ParagraphStyle(
            "Rejected", parent=base["Normal"],
            fontSize=14, textColor=AUDITOR_COLOR, spaceAfter=4, fontName="Helvetica-Bold",
        ),
        "present": ParagraphStyle(
            "Present", parent=base["Normal"],
            fontSize=9, textColor=ADVOCATE_COLOR, spaceAfter=3, fontName="Helvetica",
        ),
        "missing": ParagraphStyle(
            "Missing", parent=base["Normal"],
            fontSize=9, textColor=AUDITOR_COLOR, spaceAfter=3, fontName="Helvetica-Bold",
        ),
        "step": ParagraphStyle(
            "Step", parent=base["Normal"],
            fontSize=9, textColor=DARK, spaceAfter=5, fontName="Helvetica", leading=14,
        ),
        "tip": ParagraphStyle(
            "Tip", parent=base["Normal"],
            fontSize=8, textColor=MUTED, spaceAfter=4, fontName="Helvetica", leading=13,
        ),
        "footer": ParagraphStyle(
            "Footer", parent=base["Normal"],
            fontSize=7, textColor=MUTED, alignment=1, fontName="Helvetica",
        ),
    }


# ──────────────────────────────────────────────────────────────────────────── #
# NyayaSetu Tribunal PDF  (primary)
# ──────────────────────────────────────────────────────────────────────────── #

def generate_tribunal_pdf(verdict: dict) -> bytes:
    """
    Generate a PDF from a TribunalVerdict dict.
    Returns raw PDF bytes.
    """
    buffer = BytesIO()
    doc = SimpleDocTemplate(
        buffer, pagesize=A4,
        leftMargin=20 * mm, rightMargin=20 * mm,
        topMargin=20 * mm, bottomMargin=20 * mm,
    )
    styles = _build_styles()
    story = []

    judge   = verdict.get("judge", {})
    advocate = verdict.get("advocate", {})
    auditor  = verdict.get("auditor", {})
    checklist = verdict.get("checklist", [])
    session_id = verdict.get("session_id", "N/A")
    case_number = verdict.get("case_number", "N/A")
    doc_name    = verdict.get("document_display_name", "Government Document")
    applicant   = verdict.get("applicant_name") or "—"
    verdict_value = judge.get("verdict", "UNKNOWN")

    # ── Header ──────────────────────────────────────────────────────────── #
    story.append(Paragraph("⚖ NyayaSetu", styles["title"]))
    story.append(Paragraph("AI Tribunal for Government Documents — Official Verdict", styles["subtitle"]))
    story.append(
        Paragraph(
            f"Case No: {case_number}  ·  Generated: {datetime.utcnow().strftime('%d %b %Y, %H:%M UTC')}  ·  Session: {session_id[:8]}...",
            styles["case_label"],
        )
    )
    story.append(HRFlowable(width="100%", thickness=1.5, color=PRIMARY, spaceAfter=10))

    # ── Case Summary table ───────────────────────────────────────────────── #
    story.append(Paragraph("CASE SUMMARY", styles["section_header"]))
    summary_data = [
        ["Document Type", doc_name],
        ["Applicant", applicant],
        ["Verdict", verdict_value],
        ["Judge Confidence", f"{judge.get('confidence', 0):.0%}"],
        ["Est. Processing Time", f"{judge.get('estimated_processing_days', '—')} working days"],
    ]
    summary_table = Table(summary_data, colWidths=[50 * mm, 120 * mm])
    verdict_colors = {
        "APPROVED": APPROVED_BG,
        "NEEDS_CORRECTION": CORRECTION_BG,
        "REJECTED": REJECTED_BG,
    }
    verdict_text_colors = {
        "APPROVED": ADVOCATE_COLOR,
        "NEEDS_CORRECTION": JUDGE_COLOR,
        "REJECTED": AUDITOR_COLOR,
    }
    summary_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (0, -1), LIGHT_BG),
        ("BACKGROUND", (0, 2), (-1, 2), verdict_colors.get(verdict_value, LIGHT_BG)),
        ("TEXTCOLOR", (1, 2), (1, 2), verdict_text_colors.get(verdict_value, DARK)),
        ("FONTNAME", (0, 2), (-1, 2), "Helvetica-Bold"),
        ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
        ("FONTNAME", (1, 0), (1, -1), "Helvetica"),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
        ("LEFTPADDING", (0, 0), (-1, -1), 8),
        ("RIGHTPADDING", (0, 0), (-1, -1), 8),
        ("GRID", (0, 0), (-1, -1), 0.5, BORDER),
        ("ROWBACKGROUNDS", (0, 0), (-1, -1), [colors.white, LIGHT_BG]),
    ]))
    story.append(summary_table)
    story.append(Spacer(1, 6))

    # ── Judge Reasoning ──────────────────────────────────────────────────── #
    story.append(Paragraph("JUDGE'S REASONING", styles["section_header"]))
    story.append(Paragraph(judge.get("reasoning", "—"), styles["body_italic"]))

    # ── Remediation Steps ────────────────────────────────────────────────── #
    rem_steps = judge.get("remediation_steps", [])
    if rem_steps:
        story.append(Paragraph("REMEDIATION ORDER", styles["section_header"]))
        for i, step in enumerate(rem_steps, 1):
            action = step.get("action", "")
            source = step.get("source", "")
            digilocker = "🔗 DigiLocker" if step.get("digilocker_resolvable") else ""
            story.append(
                Paragraph(
                    f"<b>Step {i}.</b>  {action}  "
                    f"<font color='#64748B'>({source})</font>  {digilocker}",
                    styles["step"],
                )
            )

    # ── Document Checklist ───────────────────────────────────────────────── #
    if checklist:
        story.append(Paragraph("DOCUMENT CHECKLIST", styles["section_header"]))
        present = sum(1 for item in checklist if item.get("status") == "present")
        story.append(
            Paragraph(f"{present} of {len(checklist)} documents present.", styles["body"])
        )
        story.append(Spacer(1, 4))
        for item in checklist:
            label = item.get("item", "—")
            if item.get("status") == "present":
                story.append(Paragraph(f"✓  {label}", styles["present"]))
            else:
                story.append(Paragraph(f"✗  {label}  — MISSING", styles["missing"]))

    # ── Tribunal Proceedings ─────────────────────────────────────────────── #
    story.append(Paragraph("TRIBUNAL PROCEEDINGS", styles["section_header"]))

    # Advocate
    story.append(Paragraph(f"⚖ Citizen Advocate  (Confidence: {advocate.get('confidence', 0):.0%})", styles["agent_header"]))
    story.append(Paragraph(advocate.get("argument", "—"), styles["body_italic"]))
    for pt in advocate.get("supporting_points", [])[:5]:
        story.append(Paragraph(f"  • {pt}", styles["body"]))
    story.append(Spacer(1, 4))

    # Auditor
    story.append(
        Paragraph(
            f"🔴 Bureaucracy Auditor  (Rejection Probability: {auditor.get('rejection_probability', 0):.0%})",
            styles["agent_header"],
        )
    )
    story.append(Paragraph(auditor.get("argument", "—"), styles["body_italic"]))
    for obj in auditor.get("objections", [])[:5]:
        sev = obj.get("severity", "INFO")
        ref = obj.get("rule_reference", "")
        desc = obj.get("description", "")
        story.append(
            Paragraph(f"  [{sev}] {ref}: {desc}", styles["body"])
        )
    story.append(Spacer(1, 4))

    # Post-remediation
    post_verdict = judge.get("post_remediation_verdict")
    if post_verdict:
        story.append(Paragraph("POST-REMEDIATION OUTLOOK", styles["section_header"]))
        post_conf = judge.get("post_remediation_confidence", 0)
        story.append(
            Paragraph(
                f"If all remediation steps are completed, expected outcome: "
                f"<b>{post_verdict}</b> (confidence: {post_conf:.0%})",
                styles["body"],
            )
        )

    # ── Footer ───────────────────────────────────────────────────────────── #
    story.append(Spacer(1, 16))
    story.append(HRFlowable(width="100%", thickness=0.5, color=BORDER, spaceAfter=6))
    story.append(
        Paragraph(
            "Generated by <b>NyayaSetu (न्यायसेतु)</b> — AI Tribunal for Government Documents · Built for Bharat",
            styles["footer"],
        )
    )
    story.append(
        Paragraph(
            "This verdict is AI-generated and advisory in nature. "
            "Always verify requirements with the relevant authority before submission.",
            styles["footer"],
        )
    )

    doc.build(story)
    buffer.seek(0)
    return buffer.read()


# ──────────────────────────────────────────────────────────────────────────── #
# Legacy ClaimPilot PDF  (kept for backward compat)
# ──────────────────────────────────────────────────────────────────────────── #

def generate_pdf(analysis_result: dict) -> bytes:
    """
    Generate a PDF report from an AnalysisResult dict (legacy schema).
    Returns raw PDF bytes.
    """
    buffer = BytesIO()
    doc = SimpleDocTemplate(
        buffer, pagesize=A4,
        leftMargin=20 * mm, rightMargin=20 * mm,
        topMargin=20 * mm, bottomMargin=20 * mm,
    )
    styles = _build_styles()
    story = []

    extracted = analysis_result.get("extracted_info", {})
    checklist = analysis_result.get("checklist", [])
    action_plan = analysis_result.get("action_plan", [])
    session_id = analysis_result.get("session_id", "N/A")
    kb_key = analysis_result.get("document_type_key", "unknown")

    story.append(Paragraph("NyayaSetu", styles["title"]))
    story.append(Paragraph("Document Analysis Report", styles["subtitle"]))
    story.append(
        Paragraph(
            f"Generated: {datetime.utcnow().strftime('%d %b %Y, %H:%M UTC')}  ·  Session: {session_id[:8]}...",
            styles["subtitle"],
        )
    )
    story.append(HRFlowable(width="100%", thickness=1, color=PRIMARY, spaceAfter=10))

    story.append(Paragraph("DOCUMENT SUMMARY", styles["section_header"]))
    summary_data = [
        ["Document Type", extracted.get("document_type", "—")],
        ["Purpose", extracted.get("purpose", "—")],
        ["Authority", extracted.get("authority", "—") or "—"],
        ["Processing Time", extracted.get("processing_time", "—") or "—"],
        ["Deadline", extracted.get("deadline", "Not specified") or "Not specified"],
    ]
    summary_table = Table(summary_data, colWidths=[50 * mm, 120 * mm])
    summary_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (0, -1), LIGHT_BG),
        ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
        ("FONTNAME", (1, 0), (1, -1), "Helvetica"),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
        ("LEFTPADDING", (0, 0), (-1, -1), 8),
        ("RIGHTPADDING", (0, 0), (-1, -1), 8),
        ("GRID", (0, 0), (-1, -1), 0.5, BORDER),
        ("ROWBACKGROUNDS", (0, 0), (-1, -1), [colors.white, LIGHT_BG]),
    ]))
    story.append(summary_table)
    story.append(Spacer(1, 8))

    story.append(Paragraph("DOCUMENT CHECKLIST", styles["section_header"]))
    present_count = sum(1 for item in checklist if item.get("status") == "present")
    story.append(
        Paragraph(f"{present_count} of {len(checklist)} documents ready.", styles["body"])
    )
    story.append(Spacer(1, 4))
    for item in checklist:
        if item.get("status") == "present":
            story.append(Paragraph(f"✓  {item.get('item', '')}", styles["present"]))
        else:
            story.append(Paragraph(f"✗  {item.get('item', '')}  — MISSING (obtain before submitting)", styles["missing"]))

    story.append(Spacer(1, 8))
    story.append(Paragraph("YOUR ACTION PLAN", styles["section_header"]))
    for i, step in enumerate(action_plan, start=1):
        story.append(Paragraph(f"<b>Step {i}.</b>  {step}", styles["step"]))

    story.append(Spacer(1, 8))
    from services.knowledge_base import knowledge_base
    kb_entry = knowledge_base.get(kb_key)
    tips = kb_entry.get("tips", [])
    if tips:
        story.append(Paragraph("IMPORTANT TIPS", styles["section_header"]))
        for tip in tips:
            story.append(Paragraph(f"•  {tip}", styles["tip"]))

    story.append(Spacer(1, 16))
    story.append(HRFlowable(width="100%", thickness=0.5, color=BORDER, spaceAfter=6))
    story.append(
        Paragraph(
            "Generated by <b>NyayaSetu</b> — AI-powered document action assistant",
            styles["footer"],
        )
    )

    doc.build(story)
    buffer.seek(0)
    return buffer.read()
