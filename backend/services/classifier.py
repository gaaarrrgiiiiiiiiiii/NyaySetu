"""
Document Classifier — classifies OCR text into one of 6 document types.
Returns a string key matching a knowledge base entry.
"""

import json
import os
from google import genai
from google.genai import types
from dotenv import load_dotenv

load_dotenv()

VALID_TYPES = {
    "epf_claim",
    "estate_claim",
    "insurance_claim",
    "scholarship",
    "medical_reimbursement",
    "government_scheme",
    "unknown",
}

SYSTEM_PROMPT = """You are a document classifier specializing in Indian government and financial forms.

Given the OCR text of a form or document, classify it into EXACTLY ONE of these categories:
- epf_claim          → EPF/PF withdrawal or advance form (living employee)
- estate_claim       → Death benefit, nominee claim, inheritance succession, unclaimed estate/asset recovery (EPF death claim, LIC death claim, bank nominee claim, legal heir certificate, succession certificate, IEPF unclaimed asset recovery)
- insurance_claim    → Health, life, vehicle, or property insurance claims (non-death / non-inheritance)
- scholarship        → Scholarship applications, educational grants
- medical_reimbursement → Medical bill reimbursement, hospital expense claims
- government_scheme  → Government welfare schemes, ration card, subsidy forms
- unknown            → Cannot be classified into any of the above

Return ONLY valid JSON in this exact format: {"type": "<label>"}
No explanation. No markdown. Just JSON."""


def classify_document(ocr_text: str) -> str:
    """
    Classify an OCR text into one of the known document types.
    Returns the type key string. Falls back to "unknown" on any error.
    """
    client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

    # Truncate OCR text to avoid token limits (first 3000 chars is usually enough)
    truncated_text = ocr_text[:3000] if len(ocr_text) > 3000 else ocr_text

    try:
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=f"Classify this document:\n\n{truncated_text}",
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_PROMPT,
                response_mime_type="application/json",
                temperature=0,
            ),
        )

        raw = response.text
        parsed = json.loads(raw)
        doc_type = parsed.get("type", "unknown").strip().lower()

        if doc_type not in VALID_TYPES:
            print(f"[Classifier] Unknown type returned: {doc_type}. Defaulting to 'unknown'.")
            return "unknown"

        print(f"[Classifier] Classified as: {doc_type}")
        return doc_type

    except Exception as e:
        print(f"[Classifier] Error: {e}. Defaulting to 'unknown'.")
        return "unknown"
