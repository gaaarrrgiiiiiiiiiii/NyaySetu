"use client";

import { motion } from "framer-motion";
import CaseHeader from "./CaseHeader";
import AgentPanel from "./AgentPanel";
import VerdictBanner from "./VerdictBanner";
import DigiLockerRemediator from "./DigiLockerRemediator";
import { useState } from "react";

interface AuditorObjection {
  rule_reference: string;
  severity: "CRITICAL" | "WARNING" | "INFO";
  description: string;
  missing_document?: string | null;
  digilocker_resolvable: boolean;
}

interface RemediationStep {
  action: string;
  document_type?: string | null;
  source: string;
  digilocker_resolvable: boolean;
}

interface TribunalVerdict {
  session_id: string;
  case_number: string;
  document_type_key: string;
  document_display_name: string;
  applicant_name?: string | null;
  missing_documents: string[];
  checklist: Array<{ item: string; key: string; status: "present" | "missing" }>;
  advocate: {
    argument: string;
    confidence: number;
    supporting_points: string[];
    valid_documents: string[];
  };
  auditor: {
    argument: string;
    objections: AuditorObjection[];
    rejection_probability: number;
    total_issues: number;
  };
  judge: {
    verdict: "APPROVED" | "NEEDS_CORRECTION" | "REJECTED";
    reasoning: string;
    confidence: number;
    remediation_steps: RemediationStep[];
    estimated_processing_days: number;
    post_remediation_verdict?: string | null;
    post_remediation_confidence?: number | null;
  };
}

interface TribunalChamberProps {
  verdict: TribunalVerdict;
  filename?: string;
}

export default function TribunalChamber({ verdict, filename }: TribunalChamberProps) {
  const [updatedVerdict, setUpdatedVerdict] = useState<string | null>(null);
  const [updatedConfidence, setUpdatedConfidence] = useState<number | null>(null);

  const { advocate, auditor, judge } = verdict;

  const handleNewVerdict = (v: string, c: number) => {
    setUpdatedVerdict(v);
    setUpdatedConfidence(c);
  };

  // Build advocate sub-items
  const AdvocatePoints = (
    <div className="space-y-1.5">
      {advocate.supporting_points.slice(0, 5).map((pt, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.07 }}
          className="flex items-start gap-2 text-xs"
          style={{ color: "rgba(255,255,255,0.6)" }}
        >
          <span style={{ color: "#10B981" }}>✓</span>
          <span>{pt}</span>
        </motion.div>
      ))}
    </div>
  );

  // Build auditor sub-items (objections)
  const AuditorObjections = (
    <div className="space-y-2">
      {auditor.objections.slice(0, 5).map((obj, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: 8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.08 }}
          className={`px-3 py-2.5 rounded-xl ${
            obj.severity === "CRITICAL"
              ? "severity-critical"
              : obj.severity === "WARNING"
              ? "severity-warning"
              : "severity-info"
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-[10px] font-bold tracking-widest uppercase">
              {obj.severity}
            </span>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-mono opacity-60">
                {obj.rule_reference}
              </span>
              {obj.digilocker_resolvable && (
                <span
                  className="pill text-[9px]"
                  style={{
                    background: "rgba(59,130,246,0.15)",
                    border: "1px solid rgba(59,130,246,0.25)",
                    color: "#93C5FD",
                  }}
                >
                  🔗 DigiLocker
                </span>
              )}
            </div>
          </div>
          <p className="text-xs leading-relaxed opacity-85">{obj.description}</p>
        </motion.div>
      ))}
      {auditor.total_issues === 0 && (
        <p className="text-xs text-center py-2" style={{ color: "rgba(255,255,255,0.35)" }}>
          No objections raised. Documents appear complete.
        </p>
      )}
    </div>
  );

  // Build judge sub-items (remediation steps)
  const JudgeSteps = (
    <div className="space-y-1.5">
      {judge.remediation_steps.slice(0, 5).map((step, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.07 }}
          className="flex items-start gap-2 text-xs"
          style={{ color: "rgba(255,255,255,0.6)" }}
        >
          <span
            className="flex-shrink-0 w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold mt-0.5"
            style={{
              background: "rgba(245,158,11,0.15)",
              color: "#F59E0B",
            }}
          >
            {i + 1}
          </span>
          <span>{step.action}</span>
        </motion.div>
      ))}
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto px-4 pb-16 space-y-5">
      {/* Case Header */}
      <CaseHeader
        caseNumber={verdict.case_number}
        documentType={verdict.document_display_name}
        filename={filename}
        applicantName={verdict.applicant_name}
      />

      {/* Verdict Banner (primary) */}
      <VerdictBanner
        verdict={updatedVerdict as "APPROVED" | "NEEDS_CORRECTION" | "REJECTED" ?? judge.verdict}
        confidence={updatedConfidence ?? judge.confidence}
        reasoning={judge.reasoning}
        estimatedDays={judge.estimated_processing_days}
        postVerdict={judge.post_remediation_verdict as "APPROVED" | "NEEDS_CORRECTION" | "REJECTED" | null | undefined}
        postConfidence={judge.post_remediation_confidence}
      />

      {/* Checklist Section */}
      {verdict.checklist && verdict.checklist.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.07)" }} />
            <p
              className="text-xs font-bold tracking-widest uppercase"
              style={{ color: "rgba(255,255,255,0.25)" }}
            >
              Document Checklist
            </p>
            <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.07)" }} />
          </div>
          <div className="glass-card p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold" style={{ color: "rgba(255,255,255,0.45)" }}>
                {verdict.checklist.filter((c) => c.status === "present").length} of {verdict.checklist.length} documents ready
              </span>
              <span
                className="pill text-[10px]"
                style={{
                  background:
                    verdict.missing_documents.length === 0
                      ? "rgba(16,185,129,0.10)"
                      : "rgba(239,68,68,0.10)",
                  border:
                    verdict.missing_documents.length === 0
                      ? "1px solid rgba(16,185,129,0.25)"
                      : "1px solid rgba(239,68,68,0.25)",
                  color:
                    verdict.missing_documents.length === 0 ? "#6EE7B7" : "#FCA5A5",
                }}
              >
                {verdict.missing_documents.length === 0
                  ? "✓ All Present"
                  : `${verdict.missing_documents.length} Missing`}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {verdict.checklist.map((item, i) => (
                <motion.div
                  key={item.key}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.35 + i * 0.04 }}
                  className="flex items-center gap-2 text-xs"
                >
                  <span
                    className="flex-shrink-0 w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold"
                    style={{
                      background:
                        item.status === "present"
                          ? "rgba(16,185,129,0.15)"
                          : "rgba(239,68,68,0.15)",
                      color: item.status === "present" ? "#10B981" : "#EF4444",
                    }}
                  >
                    {item.status === "present" ? "✓" : "✗"}
                  </span>
                  <span
                    style={{
                      color:
                        item.status === "present"
                          ? "rgba(255,255,255,0.6)"
                          : "rgba(239,68,68,0.75)",
                      textDecoration: item.status === "missing" ? "none" : undefined,
                      fontWeight: item.status === "missing" ? 600 : undefined,
                    }}
                  >
                    {item.item}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Agents Row label */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="flex items-center gap-3"
      >
        <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.07)" }} />
        <p
          className="text-xs font-bold tracking-widest uppercase"
          style={{ color: "rgba(255,255,255,0.25)" }}
        >
          Tribunal Proceedings
        </p>
        <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.07)" }} />
      </motion.div>

      {/* Agent Panels */}
      <AgentPanel
        type="advocate"
        label="For the Citizen"
        icon="⚖️"
        argument={advocate.argument}
        confidence={advocate.confidence}
        subItems={AdvocatePoints}
        delay={0.2}
      />

      <AgentPanel
        type="auditor"
        label="Government Auditor"
        icon="🔴"
        argument={auditor.argument}
        rejectionProbability={auditor.rejection_probability}
        subItems={AuditorObjections}
        delay={0.5}
      />

      <AgentPanel
        type="judge"
        label="Settlement Judge"
        icon="🟡"
        argument={judge.reasoning}
        confidence={judge.confidence}
        subItems={JudgeSteps}
        delay={0.9}
      />

      {/* DigiLocker Remediation */}
      {judge.remediation_steps.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.4, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.07)" }} />
            <p
              className="text-xs font-bold tracking-widest uppercase"
              style={{ color: "rgba(255,255,255,0.25)" }}
            >
              Auto-Remediation
            </p>
            <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.07)" }} />
          </div>
          <DigiLockerRemediator
            sessionId={verdict.session_id}
            docTypeKey={verdict.document_type_key}
            remediationSteps={judge.remediation_steps}
            onNewVerdict={handleNewVerdict}
          />
        </motion.div>
      )}

      {/* Transparency Center link */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.5 }}
      >
        <a
          href={`/results/${verdict.session_id}/audit`}
          className="flex items-center justify-center gap-2.5 w-full py-3.5 rounded-2xl text-sm font-semibold transition-all duration-200"
          style={{
            background: "rgba(139,92,246,0.07)",
            border: "1px solid rgba(139,92,246,0.22)",
            color: "#C4B5FD",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.background = "rgba(139,92,246,0.13)";
            (e.currentTarget as HTMLElement).style.boxShadow = "0 0 24px rgba(139,92,246,0.18)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.background = "rgba(139,92,246,0.07)";
            (e.currentTarget as HTMLElement).style.boxShadow = "none";
          }}
        >
          <span>🔍</span>
          <span>View Tribunal Logs</span>
          <span className="text-[10px] font-black tracking-widest uppercase px-2 py-0.5 rounded-full"
            style={{ background: "rgba(139,92,246,0.15)", color: "#A78BFA" }}>
            Transparency Center
          </span>
        </a>
      </motion.div>

      {/* Action buttons */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6 }}
        className="flex gap-3 flex-wrap"
      >
        <a
          href={`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/export/${verdict.session_id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-ghost flex-1 text-center py-3 text-sm font-semibold rounded-xl"
        >
          📄 Download Verdict PDF
        </a>
        <a
          href="/"
          className="btn-primary flex-1 text-center py-3 text-sm font-semibold rounded-xl"
        >
          ⚖️ File New Case
        </a>
      </motion.div>
    </div>
  );
}
