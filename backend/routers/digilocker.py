"""
DigiLocker Router — NyayaSetu (Expanded Mock)

Simulates the DigiLocker document auto-fetch and remediation flow.
In production, replace with real DigiLocker OAuth + API calls.

Endpoints:
  POST /digilocker/auth         → Mock OTP login
  POST /digilocker/fetch        → Mock single document fetch
  POST /digilocker/remediate    → Mock bulk auto-remediation (The "Magic" moment)
"""

from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional

router = APIRouter(prefix="/digilocker", tags=["DigiLocker Mock"])


# ── Request / Response Models ─────────────────────────────────────────────── #

class AuthRequest(BaseModel):
    mobile_number: str

class FetchRequest(BaseModel):
    document_type: str
    auth_token: str

class RemediateRequest(BaseModel):
    session_id: str
    auth_token: str
    document_types: list[str]           # Keys from AuditorObjection.missing_document
    doc_type_key: str                   # e.g. "epf_claim"

class FetchedDocument(BaseModel):
    document_type: str
    label: str
    status: str                         # "fetched" | "not_available"
    issuer: str
    document_id: str
    verification_status: str
    digilocker_url: Optional[str] = None

class RemediateResponse(BaseModel):
    status: str
    fetched_documents: list[FetchedDocument]
    total_fetched: int
    total_failed: int
    post_remediation_verdict: str       # APPROVED / NEEDS_CORRECTION / REJECTED
    post_remediation_confidence: float
    message: str


# ── Mock data registry ────────────────────────────────────────────────────── #

MOCK_DOCUMENTS: dict[str, dict] = {
    "aadhaar_card": {
        "label": "Aadhaar Card",
        "issuer": "Unique Identification Authority of India (UIDAI)",
        "document_id": "DOC-AADHAAR-XXXX1234",
        "verification_status": "Verified by UIDAI",
        "digilocker_url": "https://digilocker.gov.in/mock/aadhaar",
        "available": True,
    },
    "pan_card": {
        "label": "PAN Card",
        "issuer": "Income Tax Department, Government of India",
        "document_id": "DOC-PAN-ABCDE1234F",
        "verification_status": "Verified by NSDL",
        "digilocker_url": "https://digilocker.gov.in/mock/pan",
        "available": True,
    },
    "driving_license": {
        "label": "Driving License",
        "issuer": "Regional Transport Office (RTO)",
        "document_id": "DOC-DL-MH01-20191234567",
        "verification_status": "Verified by Parivahan.gov.in",
        "digilocker_url": "https://digilocker.gov.in/mock/dl",
        "available": True,
    },
    "vehicle_rc": {
        "label": "Vehicle Registration Certificate",
        "issuer": "Regional Transport Office (RTO)",
        "document_id": "DOC-RC-MH01AB1234",
        "verification_status": "Verified by Parivahan.gov.in",
        "digilocker_url": "https://digilocker.gov.in/mock/rc",
        "available": True,
    },
    "insurance_policy": {
        "label": "Insurance Policy Document",
        "issuer": "IRDAI Registered Insurer",
        "document_id": "DOC-INS-POLICY-9876543",
        "verification_status": "Verified by IRDAI",
        "digilocker_url": "https://digilocker.gov.in/mock/insurance",
        "available": True,
    },
    "bank_passbook_or_cancelled_cheque": {
        "label": "Bank Passbook / Cancelled Cheque",
        "issuer": "Scheduled Commercial Bank",
        "document_id": "DOC-BANK-ACC-0001234567",
        "verification_status": "Verified by Bank",
        "digilocker_url": None,
        "available": False,  # Must be physically obtained
    },
    "uan_number": {
        "label": "UAN Card",
        "issuer": "Employees' Provident Fund Organisation (EPFO)",
        "document_id": "DOC-UAN-101234567890",
        "verification_status": "Verified by EPFO",
        "digilocker_url": "https://digilocker.gov.in/mock/uan",
        "available": True,
    },
    "scholarship_certificate": {
        "label": "Scholarship Certificate",
        "issuer": "National Scholarship Portal",
        "document_id": "DOC-NSP-SCH-202425-00123",
        "verification_status": "Verified by NSP",
        "digilocker_url": "https://digilocker.gov.in/mock/scholarship",
        "available": True,
    },
    "income_certificate": {
        "label": "Income Certificate",
        "issuer": "District Collector's Office",
        "document_id": "DOC-INC-CERT-2024-98765",
        "verification_status": "Verified by State Government",
        "digilocker_url": "https://digilocker.gov.in/mock/income",
        "available": True,
    },
    "marksheet": {
        "label": "Marksheet / Certificate",
        "issuer": "Board of Education / University",
        "document_id": "DOC-MARKS-2024-00456",
        "verification_status": "Verified by ABC Board",
        "digilocker_url": "https://digilocker.gov.in/mock/marksheet",
        "available": True,
    },
}


# ── Endpoints ─────────────────────────────────────────────────────────────── #

@router.post("/auth")
async def mock_auth(req: AuthRequest):
    """Mocks DigiLocker OAuth / OTP login."""
    return {
        "status": "success",
        "message": f"OTP sent to +91-XXXXXX{req.mobile_number[-4:]}. OTP verified.",
        "auth_token": "mock_nyayasetu_jwt_token_12345",
        "user_profile": {
            "name": "Ramesh Kumar",
            "aadhaar": "XXXX-XXXX-1234",
            "digilocker_id": "DL-USER-98765",
        },
    }


@router.post("/fetch")
async def mock_fetch(req: FetchRequest):
    """Mocks fetching a single verified document from DigiLocker."""
    if req.auth_token != "mock_nyayasetu_jwt_token_12345":
        return {"status": "error", "message": "Invalid or expired auth token."}

    doc_data = MOCK_DOCUMENTS.get(req.document_type)
    if not doc_data:
        return {
            "status": "not_available",
            "document_type": req.document_type,
            "message": "This document type is not available in DigiLocker. Please provide physically.",
        }

    if not doc_data["available"]:
        return {
            "status": "not_available",
            "document_type": req.document_type,
            "label": doc_data["label"],
            "message": f"{doc_data['label']} must be obtained physically from your bank or issuer.",
        }

    return {
        "status": "fetched",
        "document_type": req.document_type,
        "label": doc_data["label"],
        "issuer": doc_data["issuer"],
        "document_id": doc_data["document_id"],
        "verification_status": doc_data["verification_status"],
        "digilocker_url": doc_data.get("digilocker_url"),
    }


@router.post("/remediate", response_model=RemediateResponse)
async def mock_remediate(req: RemediateRequest):
    """
    The 'Magic Moment' — auto-fetches multiple documents from DigiLocker
    and simulates a post-remediation re-verdict.

    This is what the frontend calls after the Judge orders AUTO-REMEDIATION.
    """
    if req.auth_token != "mock_nyayasetu_jwt_token_12345":
        return RemediateResponse(
            status="error",
            fetched_documents=[],
            total_fetched=0,
            total_failed=len(req.document_types),
            post_remediation_verdict="REJECTED",
            post_remediation_confidence=0.10,
            message="Invalid auth token. Please re-authenticate.",
        )

    fetched = []
    failed_count = 0

    for doc_type in req.document_types:
        doc_data = MOCK_DOCUMENTS.get(doc_type)
        if doc_data and doc_data["available"]:
            fetched.append(FetchedDocument(
                document_type=doc_type,
                label=doc_data["label"],
                status="fetched",
                issuer=doc_data["issuer"],
                document_id=doc_data["document_id"],
                verification_status=doc_data["verification_status"],
                digilocker_url=doc_data.get("digilocker_url"),
            ))
        else:
            label = doc_data["label"] if doc_data else doc_type.replace("_", " ").title()
            fetched.append(FetchedDocument(
                document_type=doc_type,
                label=label,
                status="not_available",
                issuer="Not available in DigiLocker",
                document_id="N/A",
                verification_status="Must obtain physically",
            ))
            failed_count += 1

    total_fetched = len(fetched) - failed_count
    all_resolved = failed_count == 0

    if all_resolved and total_fetched > 0:
        post_verdict = "APPROVED"
        post_confidence = 0.987
        message = (
            f"✅ All {total_fetched} document(s) successfully fetched from DigiLocker. "
            "The Tribunal re-evaluates: APPROVED. Proceed to submit."
        )
    elif total_fetched > 0:
        post_verdict = "NEEDS_CORRECTION"
        post_confidence = 0.72
        message = (
            f"⚠️ {total_fetched} document(s) fetched, but {failed_count} still require physical submission. "
            "Please gather remaining documents before resubmitting."
        )
    else:
        post_verdict = "REJECTED"
        post_confidence = 0.20
        message = "❌ No documents could be fetched automatically. Please collect all documents physically."

    return RemediateResponse(
        status="success",
        fetched_documents=fetched,
        total_fetched=total_fetched,
        total_failed=failed_count,
        post_remediation_verdict=post_verdict,
        post_remediation_confidence=post_confidence,
        message=message,
    )
