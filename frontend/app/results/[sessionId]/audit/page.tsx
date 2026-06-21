"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import ParticleBackground from "@/components/ParticleBackground";
import { motion } from "framer-motion";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface AuditLog {
  id: number;
  session_id: string;
  agent_name: string;
  prompt_snippet: string;
  reasoning: string;
  created_at: string;
}

interface AuditResponse {
  session_id: string;
  logs: AuditLog[];
}

const AGENT_CONFIG: Record<string, { icon: string; color: string; bg: string; border: string; label: string }> = {
  "Citizen Advocate": {
    icon: "⚖️",
    color: "#10B981",
    bg: "rgba(16,185,129,0.06)",
    border: "rgba(16,185,129,0.25)",
    label: "Citizen Advocate",
  },
  "Bureaucracy Auditor": {
    icon: "🔴",
    color: "#EF4444",
    bg: "rgba(239,68,68,0.06)",
    border: "rgba(239,68,68,0.25)",
    label: "Bureaucracy Auditor",
  },
  "Settlement Judge": {
    icon: "🟡",
    color: "#F59E0B",
    bg: "rgba(245,158,11,0.06)",
    border: "rgba(245,158,11,0.25)",
    label: "Settlement Judge",
  },
};

function AgentAgentLog({ log, index }: { log: AuditLog; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const cfg = AGENT_CONFIG[log.agent_name] ?? {
    icon: "🤖",
    color: "#93C5FD",
    bg: "rgba(59,130,246,0.06)",
    border: "rgba(59,130,246,0.25)",
    label: log.agent_name,
  };

  const timeStr = new Date(log.created_at + "Z").toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.12, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="glass-card overflow-hidden"
      style={{ background: cfg.bg, border: `1px solid ${cfg.border}` }}
    >
      {/* Header row */}
      <button
        onClick={() => setExpanded((e) => !e)}
        className="w-full flex items-center gap-4 p-5 text-left"
      >
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
          style={{ background: `${cfg.color}15`, border: `1px solid ${cfg.color}25` }}
        >
          {cfg.icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-bold" style={{ color: cfg.color }}>
              {cfg.label}
            </span>
            <span
              className="pill text-[9px]"
              style={{ background: `${cfg.color}12`, border: `1px solid ${cfg.color}20`, color: cfg.color }}
            >
              Agent #{index + 1}
            </span>
          </div>
          <p className="text-xs mt-0.5 font-mono truncate" style={{ color: "rgba(255,255,255,0.30)" }}>
            {log.prompt_snippet.split("\n")[0]}
          </p>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <span className="text-[10px] font-mono" style={{ color: "rgba(255,255,255,0.25)" }}>
            {timeStr}
          </span>
          <span
            className="text-xs transition-transform duration-300"
            style={{ color: "rgba(255,255,255,0.30)", transform: expanded ? "rotate(180deg)" : "rotate(0deg)", display: "inline-block" }}
          >
            ▾
          </span>
        </div>
      </button>

      {/* Expanded content */}
      {expanded && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3 }}
          className="px-5 pb-5 space-y-4"
        >
          {/* Input Prompt */}
          <div>
            <p className="text-[10px] font-bold tracking-widest uppercase mb-2" style={{ color: "rgba(255,255,255,0.25)" }}>
              📥 Input / Task Context
            </p>
            <div
              className="p-3 rounded-xl font-mono text-xs leading-relaxed whitespace-pre-wrap"
              style={{ background: "rgba(0,0,0,0.25)", color: "rgba(255,255,255,0.55)", border: "1px solid rgba(255,255,255,0.06)" }}
            >
              {log.prompt_snippet}
            </div>
          </div>

          {/* Reasoning / Output */}
          <div>
            <p className="text-[10px] font-bold tracking-widest uppercase mb-2" style={{ color: "rgba(255,255,255,0.25)" }}>
              🧠 Agent Reasoning & Output
            </p>
            <div
              className="p-3 rounded-xl text-xs leading-relaxed whitespace-pre-wrap"
              style={{ background: "rgba(0,0,0,0.20)", color: "rgba(255,255,255,0.65)", border: "1px solid rgba(255,255,255,0.06)" }}
            >
              {log.reasoning}
            </div>
          </div>

          <p className="text-[10px] font-mono text-right" style={{ color: "rgba(255,255,255,0.15)" }}>
            Log ID #{log.id} · {log.created_at}
          </p>
        </motion.div>
      )}
    </motion.div>
  );
}

export default function AuditPage() {
  const params = useParams();
  const sessionId = params?.sessionId as string;

  const [data, setData] = useState<AuditResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId) return;
    (async () => {
      try {
        const res = await fetch(`${API}/tribunal/${sessionId}/audit`);
        if (!res.ok) throw new Error(`Failed to load audit logs (${res.status})`);
        const json = await res.json();
        setData(json);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [sessionId]);

  return (
    <main className="min-h-screen relative overflow-hidden" style={{ background: "var(--color-bg)" }}>
      <div className="aurora" />
      <ParticleBackground />

      <div className="relative z-10 max-w-3xl mx-auto px-4 py-8">

        {/* Nav */}
        <nav className="flex items-center gap-3 mb-8">
          <a href="/" className="text-2xl">⚖️</a>
          <span className="font-black text-lg tracking-tight" style={{ letterSpacing: "-0.03em" }}>
            <span className="gradient-text-white">Nyaya</span>
            <span className="gradient-text-gold">Setu</span>
          </span>
          <span className="text-xs" style={{ color: "rgba(255,255,255,0.25)" }}>›</span>
          <span className="text-xs font-semibold" style={{ color: "rgba(255,255,255,0.40)" }}>
            Transparency Center
          </span>
          <div className="ml-auto">
            <a
              href={`/results/${sessionId}`}
              className="btn-ghost px-3 py-1.5 text-xs rounded-xl"
            >
              ← Back to Verdict
            </a>
          </div>
        </nav>

        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <div
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-black tracking-widest uppercase mb-4"
            style={{ background: "rgba(139,92,246,0.10)", border: "1px solid rgba(139,92,246,0.25)", color: "#C4B5FD" }}
          >
            🔍 Transparency Center
          </div>
          <h1 className="font-black text-2xl mb-2" style={{ letterSpacing: "-0.03em", color: "#FFFFFF" }}>
            AI Tribunal Audit Log
          </h1>
          <p className="text-sm" style={{ color: "rgba(255,255,255,0.40)" }}>
            Full, immutable reasoning trail for every agent in this tribunal. No black boxes — every decision is explained.
          </p>
          {sessionId && (
            <p className="text-xs mt-2 font-mono" style={{ color: "rgba(255,255,255,0.20)" }}>
              Session: {sessionId}
            </p>
          )}
        </motion.div>

        {/* Info banner */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-4 mb-6 flex items-start gap-3"
          style={{ background: "rgba(139,92,246,0.05)", border: "1px solid rgba(139,92,246,0.18)" }}
        >
          <span className="text-lg flex-shrink-0 mt-0.5">🛡️</span>
          <div>
            <p className="text-xs font-semibold mb-1" style={{ color: "rgba(255,255,255,0.70)" }}>
              Why Transparency Matters
            </p>
            <p className="text-xs leading-relaxed" style={{ color: "rgba(255,255,255,0.40)" }}>
              Every prompt, input context, and AI reasoning is logged immutably at the time of execution. 
              Citizens can verify exactly why the AI reached its verdict — satisfying the "explainability" 
              requirement that traditional black-box systems fail.
            </p>
          </div>
        </motion.div>

        {/* Content */}
        {loading && (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="glass-card p-5 shimmer h-20 rounded-2xl" />
            ))}
          </div>
        )}

        {error && (
          <div
            className="glass-card p-6 text-center"
            style={{ background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.20)" }}
          >
            <p className="text-3xl mb-3">⚠️</p>
            <p className="text-sm font-semibold mb-1" style={{ color: "#FCA5A5" }}>Failed to load audit logs</p>
            <p className="text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>{error}</p>
          </div>
        )}

        {data && !loading && (
          <div className="space-y-3">
            {data.logs.length === 0 ? (
              <div
                className="glass-card p-10 text-center"
                style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}
              >
                <p className="text-3xl mb-3">📋</p>
                <p className="text-sm font-semibold" style={{ color: "rgba(255,255,255,0.45)" }}>
                  No audit logs yet
                </p>
                <p className="text-xs mt-1" style={{ color: "rgba(255,255,255,0.20)" }}>
                  Run the tribunal first to generate logs
                </p>
                <a
                  href={`/results/${sessionId}`}
                  className="btn-primary inline-block mt-4 px-6 py-2 text-sm rounded-xl"
                >
                  Run Tribunal →
                </a>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-bold" style={{ color: "rgba(255,255,255,0.40)" }}>
                    {data.logs.length} agent log{data.logs.length !== 1 ? "s" : ""} recorded
                  </p>
                  <span
                    className="pill text-[9px]"
                    style={{ background: "rgba(16,185,129,0.10)", border: "1px solid rgba(16,185,129,0.20)", color: "#6EE7B7" }}
                  >
                    ✓ Immutable
                  </span>
                </div>
                {data.logs.map((log, i) => (
                  <AgentAgentLog key={log.id} log={log} index={i} />
                ))}
              </>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-xs" style={{ color: "rgba(255,255,255,0.15)" }}>
            Audit logs are written once at tribunal time and cannot be edited · NyayaSetu v2.0
          </p>
        </div>
      </div>
    </main>
  );
}
