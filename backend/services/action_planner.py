"""
Action Plan Generator — uses GPT-4o-mini to create a personalized,
numbered action plan based on missing documents and KB metadata.
"""

import json
import os
from google import genai
from google.genai import types
from dotenv import load_dotenv

load_dotenv()

SYSTEM_PROMPT = """You are a helpful action plan generator for Indian government and financial document claims.

You will be given:
- Document Type
- Missing Documents (if any)
- Submission Authority (Name and Website)
- Processing Time
- Helpful Tips

Generate a clear, numbered action plan in simple language. Maximum 6 steps.
Each step must be a short, specific, actionable sentence starting with a verb.

CRITICAL REQUIREMENTS:
1. If there is an Authority Website provided, one of your final steps MUST be to submit the application online, and it MUST include the website formatted as a markdown link: [Website Name](URL).
2. Detect the language of the uploaded document (based on the context or your understanding). Write the action plan in the SAME NATIVE LANGUAGE as the user's implicit context or simply in English if no specific Indian language is heavily implied.
3. If there are no missing documents, generate a "ready to submit" plan with submission steps.

Return ONLY this JSON format:
{"steps": ["Step text here", "Another step here", ...]}

No markdown outside of the JSON string values. No explanation. Just JSON."""

def generate_action_plan(
    document_type_key: str,
    document_display_name: str,
    missing_documents: list[str],
    kb_entry: dict,
) -> list[str]:
    """
    Generate a numbered action plan using Gemini.
    """
    client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

    # Schema 2.0 support for authority
    authority_data = kb_entry.get("authority", {})
    if isinstance(authority_data, dict):
        authority_name = authority_data.get("name", "the relevant authority")
        authority_website = authority_data.get("website", "")
        authority_str = f"{authority_name} ({authority_website})" if authority_website else authority_name
    else:
        authority_str = str(authority_data)

    processing_time = kb_entry.get("processing_time", "varies")
    tips = kb_entry.get("tips", [])
    
    # We don't need to pass labels here since missing_documents already comes in as keys,
    # but we should resolve them.
    from services.knowledge_base import knowledge_base
    missing_readable = [
        knowledge_base.get_label(document_type_key, key)
        for key in missing_documents
    ]

    user_prompt = f"""Document Type: {document_display_name}
Missing Documents: {", ".join(missing_readable) if missing_readable else "None — all documents are present"}
Submission Authority: {authority_str}
Processing Time: {processing_time}
Tips:
{chr(10).join(f"- {tip}" for tip in tips)}

Generate the action plan."""

    try:
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=user_prompt,
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_PROMPT,
                response_mime_type="application/json",
                temperature=0.3,
            ),
        )

        raw = response.text
        parsed = json.loads(raw)
        steps = parsed.get("steps", [])

        if not isinstance(steps, list) or not steps:
            raise ValueError("Empty steps returned")

        print(f"[ActionPlanner] Generated {len(steps)} action steps.")
        return [str(s) for s in steps]

    except Exception as e:
        print(f"[ActionPlanner] Error: {e}. Using fallback plan.")
        return _fallback_plan(document_display_name, missing_readable, authority)


def _fallback_plan(
    document_display_name: str,
    missing_readable: list[str],
    authority: str,
) -> list[str]:
    """Static fallback action plan if GPT call fails."""
    steps = []

    if missing_readable:
        steps.append(
            f"Collect the following missing documents: {', '.join(missing_readable)}."
        )
        steps.append("Make self-attested photocopies of all required documents.")
    else:
        steps.append("Verify that all required documents are complete and up to date.")

    steps.append(f"Fill out the {document_display_name} completely and accurately.")
    steps.append(f"Submit the completed form to {authority}.")
    steps.append("Keep copies of all submitted documents for your records.")
    steps.append("Note your submission reference number and track the status.")

    return steps
