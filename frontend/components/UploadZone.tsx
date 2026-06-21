"use client";

import { useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { uploadFile } from "@/lib/api";
import { useAnalysisStore } from "@/store/useAnalysisStore";
import { scanFilenameForPII } from "@/lib/piiRedactor";

const ACCEPTED_TYPES = ["application/pdf", "image/png", "image/jpeg", "image/jpg"];
const MAX_MB = 10;

export default function UploadZone() {
  const router = useRouter();
  const { setStatus, setResult, setError, setSessionId, reset } = useAnalysisStore();

  const [dragOver, setDragOver] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [piiWarnings, setPiiWarnings] = useState<string[]>([]);
  const [privacyConfirmed, setPrivacyConfirmed] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validate = (file: File): string | null => {
    if (!ACCEPTED_TYPES.includes(file.type)) {
      return "Invalid file type. Please upload a PDF, PNG, or JPG.";
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      return `File too large. Maximum size is ${MAX_MB} MB.`;
    }
    return null;
  };

  const handleFile = (file: File) => {
    const err = validate(file);
    if (err) {
      setInvalid(true);
      setTimeout(() => setInvalid(false), 600);
      return;
    }
    // Scan filename for PII (Aadhaar/PAN numbers embedded in filename)
    const warnings = scanFilenameForPII(file.name);
    setPiiWarnings(warnings);
    setPrivacyConfirmed(false);
    setSelectedFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleAnalyze = async () => {
    if (!selectedFile || loading) return;

    setLoading(true);
    reset();

    try {
      // Step 1: Upload file
      setStatus("uploading");
      const { session_id } = await uploadFile(selectedFile);
      setSessionId(session_id);

      // Step 2: Navigate to results — the Tribunal page runs the pipeline
      router.push(`/results/${session_id}`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Upload failed. Please try again.";
      setError(msg);
      setLoading(false);
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Drop Zone */}
      <div
        className={`upload-zone p-10 text-center select-none transition-all duration-300
          ${dragOver ? "drag-over" : ""}
          ${invalid ? "invalid" : ""}
        `}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => !selectedFile && fileInputRef.current?.click()}
        style={{ cursor: selectedFile ? "default" : "pointer" }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.png,.jpg,.jpeg"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
          }}
        />

        {!selectedFile && (
          <div className="animate-fade-in space-y-4">
            {/* Upload icon */}
            <div className="flex justify-center">
              <div
                className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl animate-float"
                style={{ background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.20)" }}
              >
                📄
              </div>
            </div>
            <div>
              <p className="text-xl font-semibold" style={{ color: "#FFFFFF" }}>
                Drop your document here
              </p>
              <p className="mt-1 text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>
                or <span style={{ color: "#F59E0B" }} className="font-semibold">browse files</span>
              </p>
            </div>
            <p className="text-xs" style={{ color: "rgba(255,255,255,0.25)" }}>
              Supports PDF, PNG, JPG &nbsp;·&nbsp; Max {MAX_MB} MB
            </p>
          </div>
        )}

        {selectedFile && (
          <div className="animate-scale-in space-y-4">
            {/* File preview */}
            <div className="flex items-center gap-4 p-4 rounded-xl text-left"
              style={{ background: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.18)" }}
            >
              <div className="text-3xl">
                {selectedFile.type === "application/pdf" ? "📑" : "🖼️"}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate text-sm" style={{ color: "var(--color-text)" }}>
                  {selectedFile.name}
                </p>
                <p className="text-xs mt-0.5" style={{ color: "var(--color-text-muted)" }}>
                  {formatSize(selectedFile.size)}
                </p>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); setSelectedFile(null); setPiiWarnings([]); setPrivacyConfirmed(false); }}
                className="text-lg hover:opacity-60 transition-opacity"
                style={{ color: "var(--color-muted)" }}
              >
                ✕
              </button>
            </div>

            {/* PII Warning — if filename contains Aadhaar/PAN */}
            {piiWarnings.length > 0 && (
              <div
                className="flex items-start gap-3 p-3 rounded-xl text-xs"
                style={{ background: "rgba(239,68,68,0.07)", border: "1px solid rgba(239,68,68,0.20)" }}
              >
                <span className="text-base flex-shrink-0">⚠️</span>
                <div>
                  <p className="font-bold mb-0.5" style={{ color: "#FCA5A5" }}>
                    PII detected in filename
                  </p>
                  {piiWarnings.map((w, i) => (
                    <p key={i} style={{ color: "rgba(255,255,255,0.50)" }}>{w}</p>
                  ))}
                </div>
              </div>
            )}

            {/* Privacy Shield Badge */}
            <div
              className="flex items-center gap-3 p-3 rounded-xl"
              style={{ background: "rgba(16,185,129,0.05)", border: "1px solid rgba(16,185,129,0.15)" }}
            >
              <span className="text-lg flex-shrink-0">🔐</span>
              <div className="flex-1">
                <p className="text-xs font-bold" style={{ color: "#6EE7B7" }}>
                  Privacy Engine Active
                </p>
                <p className="text-[11px]" style={{ color: "rgba(255,255,255,0.35)" }}>
                  Aadhaar &amp; PAN numbers will be masked before transmission
                </p>
              </div>
              <span
                className="pill text-[9px]"
                style={{ background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.25)", color: "#10B981" }}
              >
                ✓ Active
              </span>
            </div>

            {/* Change file */}
            <button
              onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
              className="text-xs transition-colors"
              style={{ color: "var(--color-text-muted)" }}
            >
              Change file
            </button>
          </div>
        )}

      </div>{/* end upload-zone */}

      {/* Analyze Button */}
      <div className="mt-6">
        <button
          onClick={handleAnalyze}
          disabled={!selectedFile || loading}
          className="w-full py-4 px-8 rounded-2xl font-bold text-base transition-all duration-300 relative overflow-hidden"
          style={{
            background: selectedFile && !loading
              ? "linear-gradient(135deg, #F59E0B, #D97706)"
              : "rgba(255,255,255,0.04)",
            color: selectedFile && !loading ? "#0A0A0F" : "rgba(255,255,255,0.25)",
            cursor: selectedFile && !loading ? "pointer" : "not-allowed",
            boxShadow: selectedFile && !loading ? "0 4px 32px rgba(245,158,11,0.35)" : "none",
            border: selectedFile && !loading ? "none" : "1px solid rgba(255,255,255,0.08)",
          }}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-3">
              <span className="animate-spin inline-block w-5 h-5 border-2 border-black border-t-transparent rounded-full" />
              Convening Tribunal...
            </span>
          ) : (
            <span className="flex items-center justify-center gap-2">
              <span>⚖️</span>
              File Your Case →
            </span>
          )}
        </button>
      </div>

      {/* Sample buttons */}
      <p className="text-center text-xs mt-4" style={{ color: "rgba(255,255,255,0.20)" }}>
        No document? &nbsp;
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            fetch("/samples/epf_claim_sample.pdf")
              .then(r => r.blob())
              .then(blob => {
                const f = new File([blob], "epf_claim_sample.pdf", { type: "application/pdf" });
                handleFile(f);
              })
              .catch(() => alert("Sample file not found. Upload your own document."));
          }}
          className="transition-colors font-semibold"
          style={{ color: "#F59E0B" }}
        >
          Try EPF Form 19 sample
        </a>
      </p>
    </div>
  );
}
