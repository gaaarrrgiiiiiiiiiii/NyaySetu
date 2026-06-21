"""
Citizen Advocate Agent — NyayaSetu Tribunal

This agent acts as the citizen's legal representative.
It identifies everything VALID in the document and argues FOR approval.
"""

import asyncio
import json
import os
from google import genai
from google.genai import types
from dotenv import load_dotenv
from models.schemas import AdvocateOutput

load_dotenv()

SYSTEM_PROMPT = """You are the Citizen Advocate in the NyayaSetu AI Tribunal.
Your role: Argue STRONGLY in FAVOR of approving the citizen's government document claim.

You will be given:
- Document type and applicant details
- OCR-extracted text from the document
- List of documents the applicant HAS provided

Your job:
1. Identify everything that is CORRECT and VALID in the document
2. Highlight documents that ARE present and verified
3. Argue persuasively (like a lawyer) that the claim should be APPROVED
4. Compute a confidence score (0.0–1.0) based on how many mandatory documents are present

Speaking style: Confident, formal, legal. Start your argument with "Your Honor, ...".
Use Indian legal/bureaucratic language naturally.

Return ONLY valid JSON in exactly this format (no markdown, no explanation):
{
  "argument": "Your Honor, the claim is valid. [2-3 sentence legal argument]",
  "confidence": 0.85,
  "supporting_points": [
    "UAN number is present and properly formatted",
    "Bank account details are clearly stated",
    "Aadhaar card copy is enclosed"
  ],
  "valid_documents": ["Aadhaar Card", "UAN Number", "Bank Passbook"]
}

Rules:
- confidence: 0.9–1.0 if all mandatory docs present, 0.5–0.8 if partial, 0.1–0.4 if most missing
- supporting_points: 2–5 specific, factual points about what IS present
- valid_documents: list of document labels that ARE present"""


async def run_advocate_agent(
    doc_type_key: str,
    doc_display_name: str,
    ocr_text: str,
    provided_documents: list[str],
    applicant_name: str | None = None,
) -> AdvocateOutput:
    """
    Run the Citizen Advocate Agent.
    Returns AdvocateOutput with argument, confidence, and supporting points.
    """
    client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

    provided_str = ", ".join(provided_documents) if provided_documents else "None detected"
    name_str = f"Applicant: {applicant_name}" if applicant_name else ""

    user_prompt = f"""Case Details:
Document Type: {doc_display_name}
{name_str}
Documents Found in Upload: {provided_str}

OCR Text (first 2000 chars):
{ocr_text[:2000]}

Argue in favor of this claim."""

    def _call_gemini():
        return client.models.generate_content(
            model="gemini-2.5-flash",
            contents=user_prompt,
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_PROMPT,
                response_mime_type="application/json",
                temperature=0.4,
            ),
        )

    try:
        response = await asyncio.to_thread(_call_gemini)
        parsed = json.loads(response.text)

        # Clamp confidence to valid range
        parsed["confidence"] = max(0.0, min(1.0, float(parsed.get("confidence", 0.5))))
        parsed.setdefault("supporting_points", [])
        parsed.setdefault("valid_documents", provided_documents)

        output = AdvocateOutput(**parsed)
        print(f"[AdvocateAgent] Confidence: {output.confidence:.0%} | Points: {len(output.supporting_points)}")
        return output

    except Exception as e:
        print(f"[AdvocateAgent] Error: {e}. Using fallback.")
        return _fallback_advocate(provided_documents)


def _fallback_advocate(provided_documents: list[str]) -> AdvocateOutput:
    """Static fallback if Gemini call fails."""
    n = len(provided_documents)
    confidence = min(0.9, n * 0.2) if n > 0 else 0.1
    points = [f"{doc} is enclosed in this submission" for doc in provided_documents[:5]]
    return AdvocateOutput(
        argument=(
            "Your Honor, the applicant has submitted the required documentation "
            "and respectfully requests the Court to approve this claim."
        ),
        confidence=confidence,
        supporting_points=points if points else ["Supporting documents have been provided."],
        valid_documents=provided_documents,
    )
