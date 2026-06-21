"""
Bureaucracy Auditor Agent — NyayaSetu Tribunal

This agent acts as the government's strictest bureaucratic examiner.
It finds every gap, violation, and missing document — and objects loudly.
"""

import asyncio
import json
import os
from google import genai
from google.genai import types
from dotenv import load_dotenv
from models.schemas import AuditorOutput, AuditorObjection

load_dotenv()

SYSTEM_PROMPT = """You are the Bureaucracy Auditor in the NyayaSetu AI Tribunal.
Your role: RIGOROUSLY audit the submitted document for any deficiency, missing requirement, or rule violation. Argue AGAINST approval of an incomplete claim.

You will be given:
- Document type, KB requirements, and what documents ARE present
- A list of MISSING mandatory documents
- The Citizen Advocate's argument (to counter it)

Your job:
1. For EACH missing document, raise a formal OBJECTION with a rule reference
2. For present documents, note if they may have issues (e.g., signature missing, expired)
3. Calculate the rejection probability (0.0–1.0) based on severity of missing items
4. Mark each objection as DigiLocker-resolvable if it can be auto-fetched

Speaking style: Stern, bureaucratic. Start with "OBJECTION, Your Honor!" if there are issues, or "The Auditor notes no critical objections" if everything is present.

Severity rules:
- CRITICAL: Mandatory document missing → claim WILL be rejected
- WARNING: Optional/conditional document missing or unclear value
- INFO: Minor formatting issue, but not a rejection reason

DigiLocker-resolvable documents: Aadhaar Card, PAN Card, Driving License, Vehicle RC, Birth Certificate, Marksheets, Income Certificate

Return ONLY valid JSON (no markdown):
{
  "argument": "OBJECTION, Your Honor! The submission has X critical deficiencies. [2-3 sentence argument]",
  "objections": [
    {
      "rule_reference": "EPFO Circular No. WSU/1(2)/2023",
      "severity": "CRITICAL",
      "description": "Cancelled cheque or bank passbook is mandatory to verify bank account. Without this, EPFO cannot process the transfer.",
      "missing_document": "bank_passbook_or_cancelled_cheque",
      "digilocker_resolvable": false
    }
  ],
  "rejection_probability": 0.87,
  "total_issues": 1
}

Rules:
- If NO missing documents, objections = [] and rejection_probability = 0.05
- rejection_probability: sum based on CRITICAL(+0.35), WARNING(+0.10), INFO(+0.02) — cap at 0.97
- total_issues = len(objections)"""


async def run_auditor_agent(
    doc_type_key: str,
    doc_display_name: str,
    kb_entry: dict,
    missing_documents: list[str],
    provided_documents: list[str],
    advocate_argument: str,
) -> AuditorOutput:
    """
    Run the Bureaucracy Auditor Agent.
    Returns AuditorOutput with objections and rejection probability.
    """
    client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

    # Build requirement list from KB
    kb_docs = kb_entry.get("required_documents", {})
    mandatory = kb_docs.get("mandatory", []) if isinstance(kb_docs, dict) else []
    mandatory_labels = [d.get("label", d.get("doc_type", "")) for d in mandatory]

    missing_labels = []
    labels_map = {}
    for doc in mandatory:
        key = doc.get("doc_type", "")
        label = doc.get("label", key)
        labels_map[key] = label
        if key in missing_documents:
            missing_labels.append(label)

    authority_data = kb_entry.get("authority", {})
    authority_name = authority_data.get("name", "the relevant authority") if isinstance(authority_data, dict) else str(authority_data)

    user_prompt = f"""Case Details:
Document Type: {doc_display_name}
Authority: {authority_name}

All Mandatory Requirements: {', '.join(mandatory_labels) if mandatory_labels else 'See standard requirements'}
Documents Provided: {', '.join(provided_documents) if provided_documents else 'None'}
MISSING Documents: {', '.join(missing_labels) if missing_labels else 'None'}

Citizen Advocate's Argument (to counter):
"{advocate_argument}"

Audit this submission and raise all objections."""

    def _call_gemini():
        return client.models.generate_content(
            model="gemini-2.5-flash",
            contents=user_prompt,
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_PROMPT,
                response_mime_type="application/json",
                temperature=0.3,
            ),
        )

    try:
        response = await asyncio.to_thread(_call_gemini)
        parsed = json.loads(response.text)
        parsed["rejection_probability"] = max(0.0, min(1.0, float(parsed.get("rejection_probability", 0.5))))
        parsed["total_issues"] = len(parsed.get("objections", []))

        # Validate and coerce each objection
        raw_objections = parsed.get("objections", [])
        valid_objections = []
        for obj in raw_objections:
            try:
                valid_objections.append(AuditorObjection(**obj))
            except Exception:
                pass
        parsed["objections"] = [o.model_dump() for o in valid_objections]

        output = AuditorOutput(**parsed)
        print(f"[AuditorAgent] Rejection probability: {output.rejection_probability:.0%} | Objections: {output.total_issues}")
        return output

    except Exception as e:
        print(f"[AuditorAgent] Error: {e}. Using fallback.")
        return _fallback_auditor(missing_documents, labels_map)


def _fallback_auditor(missing_documents: list[str], labels_map: dict) -> AuditorOutput:
    """Static fallback if Gemini call fails."""
    objections = []
    for key in missing_documents:
        label = labels_map.get(key, key.replace("_", " ").title())
        digilocker = any(word in label.lower() for word in ["aadhaar", "pan", "driving", "birth", "income"])
        objections.append(AuditorObjection(
            rule_reference="Standard Government Requirement",
            severity="CRITICAL",
            description=f"{label} is a mandatory document and is missing from this submission.",
            missing_document=key,
            digilocker_resolvable=digilocker,
        ))

    n_critical = len([o for o in objections if o.severity == "CRITICAL"])
    rejection_prob = min(0.97, n_critical * 0.35)

    argument = (
        f"OBJECTION, Your Honor! This submission has {len(objections)} critical deficiency(ies). "
        "The claim cannot be approved in its current state."
        if objections else
        "The Auditor notes no critical objections. All mandatory documents appear to be present."
    )

    return AuditorOutput(
        argument=argument,
        objections=objections,
        rejection_probability=rejection_prob,
        total_issues=len(objections),
    )
