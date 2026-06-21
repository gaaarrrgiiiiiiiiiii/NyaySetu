"""
Gap Analyzer — compares LLM-extracted documents against KB requirements.
Produces a checklist (present/missing) and a list of missing document keys.
"""

import re
from models.schemas import ChecklistItem
from services.knowledge_base import knowledge_base


def _normalize(text: str) -> str:
    """Lowercase, strip punctuation, collapse whitespace."""
    text = text.lower()
    text = re.sub(r"[^a-z0-9\s]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def _is_match(candidate: str, targets: list[str]) -> bool:
    """
    Check if a candidate string (from LLM) matches any of the targets
    (KB key or label). Uses substring matching after normalization.
    """
    norm_candidate = _normalize(candidate)

    for target in targets:
        norm_target = _normalize(target)
        # Direct substring match in either direction
        if norm_target in norm_candidate or norm_candidate in norm_target:
            return True
        # Word overlap: if 2+ words match, consider it a match
        candidate_words = set(norm_candidate.split())
        target_words = set(norm_target.split())
        overlap = candidate_words & target_words
        meaningful = {w for w in overlap if len(w) >= 3}  # ignore short words
        if len(meaningful) >= 2:
            return True

    return False


def run_gap_analysis(
    document_type_key: str,
    extracted_documents: list[str],
) -> tuple[list[ChecklistItem], list[str]]:
    """
    Compare extracted document list against KB requirements.

    Args:
        document_type_key: e.g. "epf_claim"
        extracted_documents: list of document names extracted by LLM from OCR

    Returns:
        checklist: list of ChecklistItem (present/missing)
        missing_documents: list of KB keys that are missing
    """
    kb_entry = knowledge_base.get(document_type_key)
    required_keys = kb_entry.get("required_documents", [])
    labels = kb_entry.get("document_labels", {})

    checklist: list[ChecklistItem] = []
    missing_documents: list[str] = []

    for doc_key in required_keys:
        human_label = labels.get(doc_key, doc_key.replace("_", " ").title())

        # Build the list of strings to match against (key + label variants)
        match_targets = [
            doc_key.replace("_", " "),
            human_label,
        ]

        found = _is_match_in_list(match_targets, extracted_documents)

        status = "present" if found else "missing"

        checklist.append(
            ChecklistItem(
                item=human_label,
                key=doc_key,
                status=status,
            )
        )

        if not found:
            missing_documents.append(doc_key)

    return checklist, missing_documents


def _is_match_in_list(targets: list[str], extracted: list[str]) -> bool:
    """Check if any extracted document matches any of the targets."""
    for doc in extracted:
        if _is_match(doc, targets):
            return True
    return False
