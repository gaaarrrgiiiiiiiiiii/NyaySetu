"use client";

import { motion } from "framer-motion";

interface CaseHeaderProps {
  caseNumber: string;
  documentType: string;
  filename?: string;
  applicantName?: string | null;
}

export default function CaseHeader({
  caseNumber,
  documentType,
  filename,
  applicantName,
}: CaseHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="glass-card px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
    >
      {/* Left: Case info */}
      <div className="flex items-center gap-4">
        {/* Live dot */}
        <div className="flex items-center gap-2">
          <span className="live-dot" />
          <span
            className="text-xs font-bold tracking-widest uppercase"
            style={{ color: "#EF4444" }}
          >
            LIVE
          </span>
        </div>

        <div
          className="w-px h-6 hidden sm:block"
          style={{ background: "rgba(255,255,255,0.1)" }}
        />

        <div>
          <p
            className="text-xs font-mono tracking-widest uppercase mb-0.5"
            style={{ color: "rgba(255,255,255,0.35)" }}
          >
            Case Number
          </p>
          <p
            className="font-bold text-sm tracking-wide font-mono"
            style={{ color: "#F59E0B" }}
          >
            {caseNumber}
          </p>
        </div>
      </div>

      {/* Right: Document info */}
      <div className="flex items-center gap-3 flex-wrap">
        {applicantName && (
          <span
            className="pill"
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.10)",
              color: "rgba(255,255,255,0.6)",
            }}
          >
            👤 {applicantName}
          </span>
        )}
        <span
          className="pill"
          style={{
            background: "rgba(245,158,11,0.1)",
            border: "1px solid rgba(245,158,11,0.25)",
            color: "#FCD34D",
          }}
        >
          📄 {documentType}
        </span>
        {filename && (
          <span
            className="pill"
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)",
              color: "rgba(255,255,255,0.4)",
            }}
          >
            🏛️ IN SESSION
          </span>
        )}
      </div>
    </motion.div>
  );
}
