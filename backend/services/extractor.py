"""
Information Extractor — uses GPT-4o-mini to extract structured data from OCR text.
Returns a validated ExtractedInfo dict.
"""

import json
import os
from google import genai
from google.genai import types
from dotenv import load_dotenv
from models.schemas import ExtractedInfo

load_dotenv()

SYSTEM_PROMPT = """You are a document analysis assistant specializing in Indian government and financial forms.

Given OCR text from a form, extract key information and return ONLY a valid JSON object.

Required JSON format:
{
  "document_type": "human readable document name (e.g. 'EPF Death Claim Form 10D')",
  "purpose": "one clear sentence explaining what this form is for",
  "required_documents": ["list", "of", "documents", "attached", "provided", "or", "mentioned", "in", "the", "upload"],
  "deadline": "submission deadline if mentioned, otherwise null",
  "authority": "organization to submit to if mentioned, otherwise null",
  "processing_time": "estimated processing time if mentioned, otherwise null",
  "applicant_name": "applicant's name if mentioned in the form, otherwise null"
}

Rules:
- required_documents: extract ALL documents that are attached, enclosed, provided, or explicitly mentioned as being included in the upload. Look for attachments like Aadhaar, PAN, Passbook, etc.
- If a field is not present, use null (not empty string)
- Return ONLY the JSON object. No markdown. No explanation."""


def extract_information(ocr_text: str, document_type: str) -> ExtractedInfo:
    """
    Extract structured information from OCR text.
    Returns a validated ExtractedInfo Pydantic model.
    """
    client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

    # Truncate to avoid token limits
    truncated_text = ocr_text[:4000] if len(ocr_text) > 4000 else ocr_text

    user_prompt = f"""Document Category: {document_type}

OCR Text:
{truncated_text}

Extract the information as instructed."""

    try:
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=user_prompt,
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_PROMPT,
                response_mime_type="application/json",
                temperature=0,
            ),
        )

        raw = response.text.strip()
        if raw.startswith("```json"):
            raw = raw[7:]
        elif raw.startswith("```"):
            raw = raw[3:]
        if raw.endswith("```"):
            raw = raw[:-3]
        raw = raw.strip()
        
        parsed = json.loads(raw)

        # Normalize required_documents — ensure it's a list of strings
        docs = parsed.get("required_documents", [])
        if not isinstance(docs, list):
            docs = []
        parsed["required_documents"] = [str(d) for d in docs if d]

        info = ExtractedInfo(**parsed)
        print(f"[Extractor] Extracted {len(info.required_documents)} required documents.")
        return info

    except Exception as e:
        print(f"[Extractor] Error: {e}. Returning minimal fallback.")
        return ExtractedInfo(
            document_type=document_type.replace("_", " ").title(),
            purpose="Could not extract purpose from document.",
            required_documents=[],
        )
