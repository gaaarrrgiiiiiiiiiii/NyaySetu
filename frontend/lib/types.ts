// Shared TypeScript types matching backend Pydantic schemas

export interface ExtractedInfo {
  document_type: string;
  purpose: string;
  required_documents: string[];
  deadline: string | null;
  authority: string | null;
  processing_time: string | null;
  applicant_name: string | null;
}

export interface ChecklistItem {
  item: string;
  key: string;
  status: "present" | "missing";
}

export interface AnalysisResult {
  session_id: string;
  document_type_key: string;
  extracted_info: ExtractedInfo;
  required_from_kb: string[];
  provided_documents: string[];
  missing_documents: string[];
  action_plan: string[];
  checklist: ChecklistItem[];
}

export interface UploadResponse {
  session_id: string;
  filename: string;
}
