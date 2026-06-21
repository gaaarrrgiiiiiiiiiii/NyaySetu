"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface RemediationStep {
  action: string;
  document_type?: string | null;
  source: string;
  digilocker_resolvable: boolean;
}

interface FetchedDocument {
  document_type: string;
  label: string;
  status: string;
  issuer: string;
  document_id: string;
  verification_status: string;
  digilocker_url?: string | null;
}

interface DigiLockerRemediatorProps {
  sessionId: string;
  docTypeKey: string;
  remediationSteps: RemediationStep[];
  onNewVerdict?: (verdict: string, confidence: number, message: string) => void;
}

const MOCK_TOKEN = "mock_nyayasetu_jwt_token_12345";
const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function DigiLockerRemediator({
  sessionId,
  docTypeKey,
  remediationSteps,
  onNewVerdict,
}: DigiLockerRemediatorProps) {
  const [phase, setPhase] = useState<"idle" | "auth" | "fetching" | "done" | "error">("idle");
  const [fetched, setFetched] = useState<FetchedDocument[]>([]);
  const [message, setMessage] = useState("");
  const [postVerdict, setPostVerdict] = useState<string | null>(null);
  const [postConfidence, setPostConfidence] = useState<number | null>(null);

  const digilockerDocs = remediationSteps
    .filter((s) => s.digilocker_resolvable && s.document_type)
    .map((s) => s.document_type as string);

  const hasDocs = digilockerDocs.length > 0;

  const handleRemediate = async () => {
    if (!hasDocs) return;

    setPhase("auth");
    // Simulate OTP auth delay
    await new Promise((r) => setTimeout(r, 1200));

    setPhase("fetching");
    try {
      const res = await fetch(`${API}/digilocker/remediate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: sessionId,
          auth_token: MOCK_TOKEN,
          document_types: digilockerDocs,
          doc_type_key: docTypeKey,
        }),
      });

      if (!res.ok) throw new Error("Remediation failed");
      const data = await res.json();

      setFetched(data.fetched_documents || []);
      setMessage(data.message);
      setPostVerdict(data.post_remediation_verdict);
      setPostConfidence(data.post_remediation_confidence);
      setPhase("done");

      if (onNewVerdict) {
        onNewVerdict(
          data.post_remediation_verdict,
          data.post_remediation_confidence,
          data.message
        );
      }
    } catch {
      setPhase("error");
      setMessage("DigiLocker connection failed. Please try again.");
    }
  };

  return (
    <div
      className="rounded-2xl p-5 sm:p-6"
      style={{
        background: "rgba(59,130,246,0.05)",
        border: "1px solid rgba(59,130,246,0.20)",
      }}
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-5">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
          style={{
            background: "rgba(59,130,246,0.12)",
            border: "1px solid rgba(59,130,246,0.25)",
          }}
        >
          🔗
        </div>
        <div>
          <p
            className="text-[10px] font-bold tracking-widest uppercase"
            style={{ color: "rgba(59,130,246,0.6)" }}
          >
            DigiLocker Integration
          </p>
          <p className="font-bold text-sm" style={{ color: "#93C5FD" }}>
            AUTO-REMEDIATION
          </p>
        </div>
      </div>

      {/* Remediation steps */}
      <div className="space-y-2 mb-5">
        {remediationSteps.map((step, i) => (
          <div
            key={i}
            className="flex items-start gap-3 text-sm"
            style={{ color: "rgba(255,255,255,0.65)" }}
          >
            <span
              className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold mt-0.5"
              style={{
                background: step.digilocker_resolvable
                  ? "rgba(59,130,246,0.15)"
                  : "rgba(255,255,255,0.07)",
                color: step.digilocker_resolvable ? "#93C5FD" : "rgba(255,255,255,0.4)",
              }}
            >
              {i + 1}
            </span>
            <div>
              <p>{step.action}</p>
              <div className="flex items-center gap-2 mt-1">
                <span
                  className="pill text-[10px]"
                  style={
                    step.digilocker_resolvable
                      ? {
                          background: "rgba(59,130,246,0.12)",
                          border: "1px solid rgba(59,130,246,0.25)",
                          color: "#93C5FD",
                        }
                      : {
                          background: "rgba(255,255,255,0.05)",
                          border: "1px solid rgba(255,255,255,0.10)",
                          color: "rgba(255,255,255,0.4)",
                        }
                  }
                >
                  {step.digilocker_resolvable ? "🔗 DigiLocker" : `📍 ${step.source}`}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Action button */}
      {phase === "idle" && hasDocs && (
        <button
          onClick={handleRemediate}
          className="btn-digilocker w-full py-3 text-sm font-bold rounded-xl"
        >
          🔗 Auto-Fetch {digilockerDocs.length} Document(s) from DigiLocker
        </button>
      )}

      {/* Auth phase */}
      <AnimatePresence>
        {phase === "auth" && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-4"
          >
            <div
              className="w-8 h-8 border-2 border-blue-400 border-t-transparent rounded-full animate-spin mx-auto mb-3"
              style={{ borderColor: "#3B82F6", borderTopColor: "transparent" }}
            />
            <p className="text-sm font-semibold" style={{ color: "#93C5FD" }}>
              Authenticating with DigiLocker...
            </p>
            <p className="text-xs mt-1" style={{ color: "rgba(255,255,255,0.35)" }}>
              OTP verified via registered mobile
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fetching phase */}
      <AnimatePresence>
        {phase === "fetching" && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="py-4"
          >
            <div className="flex items-center gap-3 mb-3">
              <div
                className="w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full animate-spin flex-shrink-0"
                style={{ borderColor: "#3B82F6", borderTopColor: "transparent" }}
              />
              <p className="text-sm font-semibold" style={{ color: "#93C5FD" }}>
                Fetching documents from DigiLocker vault...
              </p>
            </div>
            <div className="tracing-beam" />
            <p
              className="text-xs mt-2 text-center"
              style={{ color: "rgba(255,255,255,0.35)" }}
            >
              Verifying with issuing authority...
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Done phase */}
      <AnimatePresence>
        {phase === "done" && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* Fetched documents list */}
            <div className="space-y-2 mb-4">
              {fetched.map((doc, i) => (
                <motion.div
                  key={i}
                  className="animate-doc-fly-in flex items-center gap-3 px-4 py-3 rounded-xl"
                  style={{
                    animationDelay: `${i * 0.12}s`,
                    background:
                      doc.status === "fetched"
                        ? "rgba(16,185,129,0.07)"
                        : "rgba(239,68,68,0.07)",
                    border:
                      doc.status === "fetched"
                        ? "1px solid rgba(16,185,129,0.20)"
                        : "1px solid rgba(239,68,68,0.20)",
                  }}
                >
                  <span>{doc.status === "fetched" ? "✅" : "❌"}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold" style={{ color: "#F1F5F9" }}>
                      {doc.label}
                    </p>
                    <p
                      className="text-xs truncate"
                      style={{ color: "rgba(255,255,255,0.4)" }}
                    >
                      {doc.verification_status}
                    </p>
                  </div>
                  <span
                    className="pill text-[10px]"
                    style={
                      doc.status === "fetched"
                        ? {
                            background: "rgba(16,185,129,0.12)",
                            border: "1px solid rgba(16,185,129,0.25)",
                            color: "#6EE7B7",
                          }
                        : {
                            background: "rgba(239,68,68,0.12)",
                            border: "1px solid rgba(239,68,68,0.25)",
                            color: "#FCA5A5",
                          }
                    }
                  >
                    {doc.status === "fetched" ? "VERIFIED" : "UNAVAILABLE"}
                  </span>
                </motion.div>
              ))}
            </div>

            {/* New verdict */}
            {postVerdict && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: fetched.length * 0.12 + 0.2 }}
                className="rounded-xl p-4 text-center"
                style={
                  postVerdict === "APPROVED"
                    ? { background: "rgba(16,185,129,0.10)", border: "1px solid rgba(16,185,129,0.30)" }
                    : { background: "rgba(245,158,11,0.10)", border: "1px solid rgba(245,158,11,0.30)" }
                }
              >
                <p
                  className="font-black text-xl mb-1"
                  style={{
                    fontFamily: "'Playfair Display', serif",
                    color: postVerdict === "APPROVED" ? "#10B981" : "#F59E0B",
                  }}
                >
                  NEW VERDICT: {postVerdict === "APPROVED" ? "✅ APPROVED" : `⚠️ ${postVerdict}`}
                </p>
                <p className="text-sm font-semibold" style={{ color: "rgba(255,255,255,0.5)" }}>
                  Confidence: {postConfidence ? `${Math.round(postConfidence * 100)}%` : "—"}
                </p>
                <p
                  className="text-xs mt-2 leading-relaxed"
                  style={{ color: "rgba(255,255,255,0.45)" }}
                >
                  {message}
                </p>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error */}
      {phase === "error" && (
        <div className="text-center py-3">
          <p className="text-sm font-semibold" style={{ color: "#FCA5A5" }}>
            ❌ {message}
          </p>
          <button
            onClick={() => setPhase("idle")}
            className="btn-ghost text-xs py-2 px-4 mt-3 rounded-lg"
          >
            Try Again
          </button>
        </div>
      )}

      {!hasDocs && phase === "idle" && (
        <p
          className="text-xs text-center"
          style={{ color: "rgba(255,255,255,0.35)" }}
        >
          ℹ️ No documents can be auto-fetched from DigiLocker for this case.
          Please collect them physically.
        </p>
      )}
    </div>
  );
}
