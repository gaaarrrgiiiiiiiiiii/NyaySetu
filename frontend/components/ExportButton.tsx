"use client";

import { useState } from "react";
import { exportPDF } from "@/lib/api";

interface Props {
  sessionId: string;
}

type State = "idle" | "loading" | "done" | "error";

export default function ExportButton({ sessionId }: Props) {
  const [state, setState] = useState<State>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleExport = async () => {
    if (state === "loading") return;
    setState("loading");
    setErrorMsg("");

    try {
      await exportPDF(sessionId);
      setState("done");
      setTimeout(() => setState("idle"), 3000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Export failed.";
      setErrorMsg(msg);
      setState("error");
      setTimeout(() => setState("idle"), 4000);
    }
  };

  const label = {
    idle:    "⬇️  Download PDF Report",
    loading: "Generating PDF...",
    done:    "✓  Downloaded!",
    error:   "Export failed — try again",
  }[state];

  const bg = {
    idle:    "linear-gradient(135deg, #1E293B, #263347)",
    loading: "var(--color-surface)",
    done:    "linear-gradient(135deg, #10B981, #34D399)",
    error:   "linear-gradient(135deg, #EF4444, #F87171)",
  }[state];

  return (
    <div className="animate-fade-in-up stagger-4">
      <button
        onClick={handleExport}
        disabled={state === "loading"}
        className="w-full py-4 px-8 rounded-2xl font-semibold text-sm flex items-center justify-center gap-3 transition-all duration-300"
        style={{
          background: bg,
          color: state === "idle" ? "var(--color-text)" : "white",
          border: "1px solid var(--color-border)",
          cursor: state === "loading" ? "not-allowed" : "pointer",
          boxShadow: state === "idle" ? "var(--shadow-card)" : "none",
        }}
      >
        {state === "loading" && (
          <span className="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
        )}
        {label}
      </button>

      {errorMsg && (
        <p className="text-xs text-center mt-2" style={{ color: "var(--color-danger)" }}>
          {errorMsg}
        </p>
      )}

      <p className="text-xs text-center mt-3" style={{ color: "var(--color-muted)" }}>
        Includes checklist, action plan, and tips
      </p>
    </div>
  );
}
