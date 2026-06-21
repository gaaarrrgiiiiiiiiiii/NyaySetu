import pytest
from unittest.mock import patch, MagicMock
from models.schemas import AdvocateOutput, AuditorOutput, JudgeOutput

@pytest.mark.asyncio
async def test_tribunal_orchestrator():
    from services.tribunal_orchestrator import run_tribunal
    
    # We will mock the external dependencies to test the orchestrator flow
    with patch("services.tribunal_orchestrator.ocr_service.extract_text") as mock_extract, \
         patch("services.tribunal_orchestrator.classify_document") as mock_classify, \
         patch("services.tribunal_orchestrator.extract_information") as mock_extract_info, \
         patch("services.tribunal_orchestrator.run_gap_analysis") as mock_gap, \
         patch("services.tribunal_orchestrator.run_advocate_agent") as mock_advocate, \
         patch("services.tribunal_orchestrator.run_auditor_agent") as mock_auditor, \
         patch("services.tribunal_orchestrator.run_judge_agent") as mock_judge:

        # Mock setups
        mock_extract.return_value = "This is a mock OCR text with more than 20 characters."
        mock_classify.return_value = "epf_claim"
        
        mock_info = MagicMock()
        mock_info.document_type = "EPF Form 19"
        mock_info.applicant_name = "John Doe"
        mock_info.required_documents = ["Aadhaar"]
        mock_extract_info.return_value = mock_info
        
        mock_gap.return_value = ([], ["PAN"])
        
        mock_advocate.return_value = AdvocateOutput(
            argument="The document has all necessary proofs.",
            confidence=0.9,
            supporting_points=["Aadhaar provided"],
            valid_documents=["Aadhaar"]
        )
        
        mock_auditor.return_value = AuditorOutput(
            argument="Missing PAN card.",
            objections=[],
            rejection_probability=0.8,
            total_issues=1
        )
        
        from models.schemas import RemediationStep
        mock_judge.return_value = JudgeOutput(
            verdict="NEEDS_CORRECTION",
            reasoning="Provide PAN card.",
            confidence=0.85,
            remediation_steps=[RemediationStep(action="Upload PAN", source="User")],
            estimated_processing_days=5
        )

        # Call orchestrator
        verdict = await run_tribunal("test_session_123", "dummy/path.pdf")
        
        assert verdict.session_id == "test_session_123"
        assert verdict.document_type_key == "epf_claim"
        assert verdict.judge.verdict == "NEEDS_CORRECTION"
        assert verdict.advocate.confidence == 0.9
        assert verdict.auditor.rejection_probability == 0.8
