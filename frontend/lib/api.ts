import { AnalysisResult, UploadResponse } from "./types";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// ── Upload ────────────────────────────────────────────────────────────────── //
export async function uploadFile(file: File): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_URL}/upload`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Upload failed." }));
    throw new Error(err.detail || "Upload failed.");
  }

  return res.json() as Promise<UploadResponse>;
}

// ── Analyze ───────────────────────────────────────────────────────────────── //
export async function analyzeDocument(sessionId: string): Promise<AnalysisResult> {
  const res = await fetch(`${API_URL}/analyze/${sessionId}`, {
    method: "POST",
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Analysis failed." }));
    throw new Error(err.detail || "Analysis failed.");
  }

  return res.json() as Promise<AnalysisResult>;
}

// ── Get cached result ─────────────────────────────────────────────────────── //
export async function getSession(sessionId: string): Promise<AnalysisResult> {
  const res = await fetch(`${API_URL}/session/${sessionId}`);

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Session not found." }));
    throw new Error(err.detail || "Session not found.");
  }

  return res.json() as Promise<AnalysisResult>;
}

// ── Export PDF ────────────────────────────────────────────────────────────── //
export async function exportPDF(sessionId: string): Promise<void> {
  const res = await fetch(`${API_URL}/export/${sessionId}`);

  if (!res.ok) {
    throw new Error("PDF generation failed. Please try again.");
  }

  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);

  // Trigger browser download
  const a = document.createElement("a");
  a.href = url;
  a.download = `claimpilot_report_${sessionId.slice(0, 8)}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
}
