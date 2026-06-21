"""
Settlement Judge Agent — NyayaSetu Tribunal

This agent synthesizes both the Advocate and Auditor arguments,
issues the final VERDICT, and orders a remediation plan.
"""

import asyncio
import json
import os
from google import genai
from google.genai import types
from dotenv import load_dotenv
from models.schemas import JudgeOutput, RemediationStep

load_dotenv()

SYSTEM_PROMPT = """You are the Settlement Judge in the NyayaSetu AI Tribunal — the final authority.
Your role: Hear BOTH sides, synthesize their arguments, and issue a FAIR, DEFINITIVE VERDICT.

You will be given:
- The Citizen Advocate's argument and confidence
- The Bureaucracy Auditor's objections and rejection probability
- KB metadata (processing time, submission authority)

Your job:
1. Issue ONE of three verdicts: APPROVED, NEEDS_CORRECTION, or REJECTED
2. Write a clear, authoritative reasoning (2-3 sentences, Playfair-worthy gravitas)
3. If not APPROVED, list specific remediation steps (which docs to fetch, from where)
4. Mark steps as DigiLocker-resolvable where possible (for auto-remediation)
5. Estimate post-remediation outcome if corrections are made

VERDICT RULES:
- APPROVED: 0 CRITICAL objections → claim goes through as-is
- NEEDS_CORRECTION: 1-2 CRITICAL objections, but DigiLocker can resolve at least one
- REJECTED: 3+ CRITICAL objections, or missing fundamental document that cannot be auto-fetched

Post-remediation logic:
- If all objections are DigiLocker-resolvable → post_remediation_verdict = "APPROVED", confidence boost +0.10
- If some but not all → post_remediation_verdict = "NEEDS_CORRECTION"
- If none resolvable → post_remediation_verdict = same as verdict

Speaking style: Authoritative, measured, final. "The Court finds..." or "This Tribunal rules..."

Return ONLY valid JSON (no markdown):
{
  "verdict": "NEEDS_CORRECTION",
  "reasoning": "The Court finds the claim partially valid. While the UAN and applicant details are in order as argued by the Advocate, the Auditor's objection regarding the missing Cancelled Cheque (EPFO Rule 4.2) is SUSTAINED. The claim will be rejected if submitted as-is.",
  "confidence": 0.96,
  "remediation_steps": [
    {
      "action": "Fetch Cancelled Cheque or Bank Passbook from DigiLocker",
      "document_type": "bank_passbook_or_cancelled_cheque",
      "source": "DigiLocker / Bank Branch",
      "digilocker_resolvable": false
    },
    {
      "action": "Link bank account to UAN on EPFO portal before resubmitting",
      "document_type": null,
      "source": "EPFO Portal",
      "digilocker_resolvable": false
    }
  ],
  "estimated_processing_days": 20,
  "post_remediation_verdict": "APPROVED",
  "post_remediation_confidence": 0.97
}"""


async def run_judge_agent(
    doc_type_key: str,
    doc_display_name: str,
    kb_entry: dict,
    advocate_argument: str,
    advocate_confidence: float,
    auditor_argument: str,
    auditor_objections: list[dict],
    auditor_rejection_prob: float,
) -> JudgeOutput:
    """
    Run the Settlement Judge Agent.
    Returns JudgeOutput with verdict, reasoning, and remediation steps.
    """
    client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

    processing_time = kb_entry.get("processing_time", "15-20 working days")
    authority_data = kb_entry.get("authority", {})
    authority_name = authority_data.get("name", "the relevant authority") if isinstance(authority_data, dict) else str(authority_data)

    # Serialize objections for the prompt
    objections_str = json.dumps(auditor_objections, indent=2) if auditor_objections else "No objections raised."

    user_prompt = f"""Case Details:
Document Type: {doc_display_name}
Submitting To: {authority_name}
Processing Time: {processing_time}

--- CITIZEN ADVOCATE'S ARGUMENT ---
Confidence: {advocate_confidence:.0%}
"{advocate_argument}"

--- BUREAUCRACY AUDITOR'S ARGUMENT ---
Rejection Probability: {auditor_rejection_prob:.0%}
"{auditor_argument}"

Objections Filed:
{objections_str}

Issue your verdict and remediation order."""

    def _call_gemini():
        return client.models.generate_content(
            model="gemini-2.5-flash",
            contents=user_prompt,
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_PROMPT,
                response_mime_type="application/json",
                temperature=0.2,
            ),
        )

    try:
        response = await asyncio.to_thread(_call_gemini)
        parsed = json.loads(response.text)
        parsed["confidence"] = max(0.0, min(1.0, float(parsed.get("confidence", 0.9))))
        if parsed.get("post_remediation_confidence"):
            parsed["post_remediation_confidence"] = max(0.0, min(1.0, float(parsed["post_remediation_confidence"])))

        # Validate remediation steps
        raw_steps = parsed.get("remediation_steps", [])
        valid_steps = []
        for step in raw_steps:
            try:
                valid_steps.append(RemediationStep(**step))
            except Exception:
                pass
        parsed["remediation_steps"] = [s.model_dump() for s in valid_steps]

        output = JudgeOutput(**parsed)
        print(f"[JudgeAgent] Verdict: {output.verdict} | Confidence: {output.confidence:.0%}")
        return output

    except Exception as e:
        print(f"[JudgeAgent] Error: {e}. Using fallback.")
        return _fallback_judge(auditor_objections, processing_time)


def _fallback_judge(auditor_objections: list[dict], processing_time: str) -> JudgeOutput:
    """Static fallback if Gemini call fails."""
    critical_count = sum(1 for o in auditor_objections if o.get("severity") == "CRITICAL")
    
    if critical_count == 0:
        verdict = "APPROVED"
        reasoning = "The Court finds all mandatory documents to be in order. This claim is approved for processing."
        confidence = 0.92
        post_verdict = "APPROVED"
    elif critical_count <= 2:
        verdict = "NEEDS_CORRECTION"
        reasoning = (
            f"The Court finds {critical_count} critical deficiency(ies). "
            "The claim cannot be processed as-is. Please resolve the outstanding objections and resubmit."
        )
        confidence = 0.94
        post_verdict = "APPROVED"
    else:
        verdict = "REJECTED"
        reasoning = (
            f"The Court finds {critical_count} critical deficiencies. "
            "This claim is rejected. Please gather all required documents before resubmission."
        )
        confidence = 0.90
        post_verdict = "NEEDS_CORRECTION"

    steps = []
    for obj in auditor_objections[:5]:
        doc = obj.get("missing_document", "")
        label = doc.replace("_", " ").title() if doc else "Required Document"
        digilocker = obj.get("digilocker_resolvable", False)
        steps.append(RemediationStep(
            action=f"Obtain {label} and attach to your submission",
            document_type=doc or None,
            source="DigiLocker" if digilocker else "Physical / Bank Branch",
            digilocker_resolvable=digilocker,
        ))

    # Try to parse processing days from string
    try:
        days = int("".join(filter(str.isdigit, processing_time.split("–")[0])) or "20")
    except Exception:
        days = 20

    return JudgeOutput(
        verdict=verdict,
        reasoning=reasoning,
        confidence=confidence,
        remediation_steps=steps,
        estimated_processing_days=days,
        post_remediation_verdict=post_verdict,
        post_remediation_confidence=0.97 if verdict != "REJECTED" else 0.75,
    )
