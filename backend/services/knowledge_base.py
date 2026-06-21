"""
Knowledge Base Service — loads and serves document requirement data from local JSON files.
Acts as the single source of truth for what each document type requires.
"""

import json
from pathlib import Path


KNOWLEDGE_DIR = Path(__file__).parent.parent / "knowledge"


class KnowledgeBase:
    def __init__(self):
        self._data: dict[str, dict] = {}
        self._load_all()

    def _load_all(self):
        """Load all JSON files from the knowledge directory at startup."""
        if not KNOWLEDGE_DIR.exists():
            print(f"[KnowledgeBase] Warning: knowledge directory not found at {KNOWLEDGE_DIR}")
            return

        for json_file in KNOWLEDGE_DIR.glob("*.json"):
            try:
                with open(json_file, "r", encoding="utf-8") as f:
                    data = json.load(f)
                key = data.get("document_type_key")
                if key:
                    self._data[key] = data
                    print(f"[KnowledgeBase] Loaded: {key}")
            except Exception as e:
                print(f"[KnowledgeBase] Failed to load {json_file.name}: {e}")

        print(f"[KnowledgeBase] Total entries loaded: {len(self._data)}")

    def get(self, document_type_key: str) -> dict:
        """Return the full KB entry for a document type, or empty dict if unknown."""
        return self._data.get(document_type_key, self._get_fallback())

    def get_required_documents(self, document_type_key: str) -> list[str]:
        """Return the list of required document keys for a document type."""
        req_docs = self.get(document_type_key).get("required_documents", {})
        
        # Schema 1.0 support (list of strings)
        if isinstance(req_docs, list):
            return req_docs
            
        # Schema 2.0 support (dict with mandatory/conditional lists of objects)
        keys = []
        for doc in req_docs.get("mandatory", []):
            keys.append(doc.get("doc_type"))
        for doc in req_docs.get("conditional", []):
            keys.append(doc.get("doc_type"))
        return keys

    def get_document_labels(self, document_type_key: str) -> dict[str, str]:
        """Return human-readable labels for each document key."""
        kb_entry = self.get(document_type_key)
        
        # Schema 1.0 support
        labels = kb_entry.get("document_labels")
        if labels is not None:
            return labels
            
        # Schema 2.0 support
        labels = {}
        req_docs = kb_entry.get("required_documents", {})
        for doc in req_docs.get("mandatory", []):
            labels[doc.get("doc_type")] = doc.get("label", doc.get("doc_type"))
        for doc in req_docs.get("conditional", []):
            labels[doc.get("doc_type")] = doc.get("label", doc.get("doc_type"))
        return labels

    def get_label(self, document_type_key: str, doc_key: str) -> str:
        """Get the human-readable label for a specific document key."""
        labels = self.get_document_labels(document_type_key)
        return labels.get(doc_key, doc_key.replace("_", " ").title())

    def list_types(self) -> list[str]:
        """Return all loaded document type keys."""
        return list(self._data.keys())

    def _get_fallback(self) -> dict:
        """Generic fallback for unknown document types."""
        return {
            "schema_version": "2.0",
            "document_type_key": "unknown",
            "display_name": "Unknown Document",
            "required_documents": {
                "mandatory": [
                    {"doc_type": "aadhaar_card", "label": "Aadhaar Card"},
                    {"doc_type": "identity_proof", "label": "Identity Proof"},
                    {"doc_type": "address_proof", "label": "Address Proof"}
                ],
                "conditional": []
            },
            "authority": {
                "name": "Relevant Authority",
                "website": "Contact the issuing authority for website details."
            },
            "processing_time": "Varies",
            "submission_mode": "Contact the relevant office",
            "tips": [
                "Contact the issuing authority for exact requirements",
                "Carry original documents and self-attested photocopies",
            ],
        }


# Module-level singleton — loaded once at server startup
knowledge_base = KnowledgeBase()
