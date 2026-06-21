"""
Demo Cases — NyayaSetu

Hardcoded EPF Form 19 cases with known outcomes for hackathon demo.

3 cases:
  Case A: Missing cancelled cheque → NEEDS_CORRECTION → DigiLocker fixes → APPROVED
  Case B: All docs present → APPROVED immediately
  Case C: Multiple critical gaps → REJECTED
"""

DEMO_CASES = {
    "A": {
        "name": "Demo Case A — Missing Bank Document",
        "doc_type_key": "epf_claim",
        "doc_display_name": "EPF Form 19 — Final Settlement",
        "case_number": "EPF-2026-DEMO1",
        "applicant_name": "Ramesh Kumar",
        "ocr_text": """
EMPLOYEES' PROVIDENT FUND ORGANISATION
Form 19 — For Final Settlement of Provident Fund Account

Member Name: RAMESH KUMAR
Universal Account Number (UAN): 101234567890
PF Account Number: MH/BAN/001/0000234
Date of Joining: 15-03-2019
Date of Leaving: 28-02-2026
Reason for Leaving: Resignation

Bank Account Details:
Account Number: 001234567890
IFSC Code: SBIN0001234
Bank Name: State Bank of India

Documents Attached:
✓ Aadhaar Card Copy — XXXX-XXXX-1234
✓ UAN Card
✓ PAN Card — ABCDE1234F
✗ Cancelled Cheque / Bank Passbook — NOT ATTACHED

Signature: R. Kumar
Date: 17-06-2026
""",
        "provided_documents": ["Aadhaar Card", "UAN Card", "PAN Card"],
        "missing_documents": ["bank_passbook_or_cancelled_cheque"],
    },
    "B": {
        "name": "Demo Case B — All Documents Present",
        "doc_type_key": "epf_claim",
        "doc_display_name": "EPF Form 19 — Final Settlement",
        "case_number": "EPF-2026-DEMO2",
        "applicant_name": "Priya Sharma",
        "ocr_text": """
EMPLOYEES' PROVIDENT FUND ORGANISATION
Form 19 — For Final Settlement of Provident Fund Account

Member Name: PRIYA SHARMA
Universal Account Number (UAN): 100987654321
PF Account Number: DL/DEL/002/0009876
Date of Joining: 01-07-2021
Date of Leaving: 31-05-2026
Reason for Leaving: Better opportunity

Bank Account Details:
Account Number: 009876543210
IFSC Code: HDFC0001234
Bank Name: HDFC Bank

Documents Attached:
✓ Aadhaar Card — XXXX-XXXX-5678
✓ PAN Card — PQRST5678G
✓ UAN Card / Number
✓ Cancelled Cheque — Account ending 3210
✓ Date of Exit Certificate from Employer — 31-05-2026

Signature: P. Sharma
Date: 17-06-2026
""",
        "provided_documents": [
            "Aadhaar Card",
            "PAN Card",
            "UAN Card",
            "Cancelled Cheque",
            "Date of Exit Certificate",
        ],
        "missing_documents": [],
    },
    "C": {
        "name": "Demo Case C — Multiple Critical Gaps",
        "doc_type_key": "epf_claim",
        "doc_display_name": "EPF Form 19 — Final Settlement",
        "case_number": "EPF-2026-DEMO3",
        "applicant_name": "Suresh Patel",
        "ocr_text": """
EMPLOYEES' PROVIDENT FUND ORGANISATION
Form 19 — For Final Settlement of Provident Fund Account

Member Name: SURESH PATEL
Universal Account Number (UAN): (NOT FILLED)
PF Account Number: GJ/AHD/003/0001122
Date of Joining: 10-01-2020
Date of Leaving: 15-04-2026

Bank Account Details:
Account Number: (NOT PROVIDED)
IFSC Code: (NOT PROVIDED)

Documents Attached:
✗ Aadhaar Card — NOT ATTACHED
✗ PAN Card — NOT ATTACHED
✗ Bank Passbook / Cancelled Cheque — NOT ATTACHED
✗ UAN Card — NOT ATTACHED

Signature: S. Patel
Date: 17-06-2026
""",
        "provided_documents": [],
        "missing_documents": [
            "aadhaar_card",
            "pan_card",
            "bank_passbook_or_cancelled_cheque",
            "uan_number",
        ],
    },
}


def get_demo_case(case_id: str) -> dict | None:
    """Return a demo case by ID ('A', 'B', or 'C')."""
    return DEMO_CASES.get(case_id.upper())


def list_demo_cases() -> list[dict]:
    """Return a list of available demo cases with IDs and names."""
    return [
        {"id": k, "name": v["name"], "doc_type_key": v["doc_type_key"]}
        for k, v in DEMO_CASES.items()
    ]
