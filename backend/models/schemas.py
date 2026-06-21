from pydantic import BaseModel
from typing import Optional, Literal


class UserProfile(BaseModel):
    age: int
    occupation: str
    income_bracket: str
    location_state: str
    marital_status: str
    has_disability: bool = False
    is_student: bool = False
    dependents: int = 0


class PredictiveAdviceResponse(BaseModel):
    eligible_schemes: list[str]
    upcoming_actions: list[str]
    summary: str


class ExtractedInfo(BaseModel):
    document_type: str
    purpose: str
    required_documents: list[str]
    deadline: Optional[str] = None
    authority: Optional[str] = None
    processing_time: Optional[str] = None
    applicant_name: Optional[str] = None


class ChecklistItem(BaseModel):
    item: str
    key: str
    status: Literal["present", "missing"]


class AnalysisResult(BaseModel):
    session_id: str
    document_type_key: str
    extracted_info: ExtractedInfo
    required_from_kb: list[str]
    provided_documents: list[str]
    missing_documents: list[str]
    action_plan: list[str]
    checklist: list[ChecklistItem]


class UploadResponse(BaseModel):
    session_id: str
    filename: str


class PartialAnalysisResult(BaseModel):
    """Returned when only classification + extraction is done (Phase 2 stub)."""
    session_id: str
    document_type_key: str
    extracted_info: ExtractedInfo


# ── NyayaSetu Tribunal Models ─────────────────────────────────────────────── #

class AdvocateOutput(BaseModel):
    """Citizen Advocate Agent — argues FOR approval."""
    argument: str
    confidence: float  # 0.0 – 1.0
    supporting_points: list[str]
    valid_documents: list[str]


class AuditorObjection(BaseModel):
    """A single objection raised by the Bureaucracy Auditor."""
    rule_reference: str          # e.g. "EPFO Rule 4.2"
    severity: Literal["CRITICAL", "WARNING", "INFO"]
    description: str
    missing_document: Optional[str] = None   # document key if applicable
    digilocker_resolvable: bool = False      # can DigiLocker auto-fetch this?


class AuditorOutput(BaseModel):
    """Bureaucracy Auditor Agent — argues AGAINST, finds every gap."""
    argument: str
    objections: list[AuditorObjection]
    rejection_probability: float  # 0.0 – 1.0
    total_issues: int


class RemediationStep(BaseModel):
    """A single remediation step ordered by the Judge."""
    action: str
    document_type: Optional[str] = None
    source: str  # e.g. "DigiLocker", "Employer", "Self-attested"
    digilocker_resolvable: bool = False


class JudgeOutput(BaseModel):
    """Settlement Judge Agent — synthesizes both sides and issues verdict."""
    verdict: Literal["APPROVED", "NEEDS_CORRECTION", "REJECTED"]
    reasoning: str
    confidence: float           # 0.0 – 1.0
    remediation_steps: list[RemediationStep]
    estimated_processing_days: int
    post_remediation_verdict: Optional[Literal["APPROVED", "NEEDS_CORRECTION", "REJECTED"]] = None
    post_remediation_confidence: Optional[float] = None


class TribunalVerdict(BaseModel):
    """Root response object from the NyayaSetu Tribunal."""
    session_id: str
    case_number: str
    document_type_key: str
    document_display_name: str
    applicant_name: Optional[str] = None

    # Checklist (from gap analysis — still useful as raw data)
    checklist: list[ChecklistItem]
    missing_documents: list[str]

    # Agent outputs
    advocate: AdvocateOutput
    auditor: AuditorOutput
    judge: JudgeOutput

