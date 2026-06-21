"use client";

import { useEffect, useState, useRef } from "react";
import { useParams } from "next/navigation";
import TribunalChamber from "@/components/TribunalChamber";
import ParticleBackground from "@/components/ParticleBackground";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const STEPS = [
  { icon: "📄", label: "Extracting document text (OCR)…" },
  { icon: "🔎", label: "Classifying document type…" },
  { icon: "📋", label: "Checking required documents…" },
  { icon: "⚖️", label: "Citizen Advocate preparing argument…" },
  { icon: "🔴", label: "Bureaucracy Auditor auditing claim…" },
  { icon: "🟡", label: "Settlement Judge deliberating…" },
  { icon: "✅", label: "Assembling verdict…" },
];

const NAV = (
  <nav className="max-w-3xl mx-auto mb-8 flex items-center gap-3">
    <a href="/" className="text-2xl">⚖️</a>
    <span className="font-black text-lg tracking-tight" style={{ letterSpacing: "-0.03em" }}>
      <span className="gradient-text-white">Nyaya</span>
      <span className="gradient-text-gold">Setu</span>
    </span>
  </nav>
);

export default function TribunalResultPage() {
  const params = useParams();
  const sessionId = params?.sessionId as string;

  const [verdict, setVerdict] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Step-by-step progress simulation
  const [currentStep, setCurrentStep] = useState(0);
  const stepTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!sessionId) return;

    // Advance step every ~1.5 s while loading
    stepTimer.current = setInterval(() => {
      setCurrentStep((s) => Math.min(s + 1, STEPS.length - 1));
    }, 1500);

    const runTribunal = async () => {
      setLoading(true);
      setError(null);
      try {
        // Step 1: Try to get cached verdict first
        const cached = await fetch(`${API}/tribunal/${sessionId}`);
        if (cached.ok) {
          const data = await cached.json();
          setVerdict(data);
          setLoading(false);
          return;
        }

        // Step 2: Run the full tribunal pipeline
        const res = await fetch(`${API}/tribunal/${sessionId}`, {
          method: "POST",
        });

        if (!res.ok) {
          const errBody = await res.json().catch(() => ({ detail: res.statusText }));
          throw new Error(errBody.detail || "Tribunal failed to run.");
        }

        const data = await res.json();
        setVerdict(data);
      } catch (err: any) {
        setError(err.message || "An unexpected error occurred.");
      } finally {
        setLoading(false);
        if (stepTimer.current) clearInterval(stepTimer.current);
      }
    };

    runTribunal();

    return () => {
      if (stepTimer.current) clearInterval(stepTimer.current);
    };
  }, [sessionId]);

  if (loading) {
    return (
      <main className="min-h-screen relative" style={{ background: "var(--color-bg)" }}>
        <div className="aurora" />
        <ParticleBackground />
        <div className="relative z-10 pt-8 px-4">
          {NAV}

          <div className="max-w-md mx-auto text-center pt-8">
            {/* Spinning scales */}
            <div
              className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl mx-auto mb-8 animate-float"
              style={{ background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.20)" }}
            >
              ⚖️
            </div>

            <h2
              className="font-black text-2xl mb-2"
              style={{ letterSpacing: "-0.03em", color: "#FFFFFF" }}
            >
              Tribunal in Session
            </h2>
            <p className="text-sm mb-10" style={{ color: "rgba(255,255,255,0.40)" }}>
              Three AI agents are deliberating your case
            </p>

            {/* Step list */}
            <div className="text-left space-y-3">
              {STEPS.map((step, i) => {
                const done = i < currentStep;
                const active = i === currentStep;
                return (
                  <div
                    key={i}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-500"
                    style={{
                      background: active
                        ? "rgba(245,158,11,0.07)"
                        : done
                        ? "rgba(16,185,129,0.05)"
                        : "rgba(255,255,255,0.02)",
                      border: active
                        ? "1px solid rgba(245,158,11,0.20)"
                        : done
                        ? "1px solid rgba(16,185,129,0.15)"
                        : "1px solid rgba(255,255,255,0.05)",
                      opacity: i > currentStep + 1 ? 0.35 : 1,
                    }}
                  >
                    <span className="text-lg w-6 flex-shrink-0">
                      {done ? "✅" : active ? step.icon : step.icon}
                    </span>
                    <span
                      className="text-sm font-medium flex-1"
                      style={{
                        color: active
                          ? "#FCD34D"
                          : done
                          ? "#6EE7B7"
                          : "rgba(255,255,255,0.30)",
                      }}
                    >
                      {done ? step.label.replace("…", " — Done") : step.label}
                    </span>
                    {active && (
                      <span className="flex-shrink-0">
                        <span
                          className="inline-block w-4 h-4 border-2 rounded-full animate-spin"
                          style={{ borderColor: "rgba(245,158,11,0.6)", borderTopColor: "#F59E0B" }}
                        />
                      </span>
                    )}
                    {done && (
                      <span className="flex-shrink-0 text-xs font-bold" style={{ color: "#10B981" }}>
                        ✓
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Tracing beam */}
            <div className="mt-8 overflow-hidden rounded-full" style={{ background: "rgba(255,255,255,0.05)" }}>
              <div className="tracing-beam" />
            </div>

            <p className="mt-4 text-xs" style={{ color: "rgba(255,255,255,0.20)" }}>
              Do not close this tab — the AI is working
            </p>
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main
        className="min-h-screen flex items-center justify-center px-4"
        style={{ background: "var(--color-bg)" }}
      >
        <div className="aurora" />
        <div className="glass-card p-8 max-w-md w-full text-center relative z-10">
          <p className="text-4xl mb-4">⚖️</p>
          <h2 className="font-bold text-xl mb-2" style={{ color: "#EF4444" }}>
            Tribunal Error
          </h2>
          <p className="text-sm mb-6" style={{ color: "rgba(255,255,255,0.55)" }}>
            {error}
          </p>
          <a href="/" className="btn-primary px-6 py-3 text-sm rounded-xl inline-block">
            Return to Court
          </a>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen relative" style={{ background: "var(--color-bg)" }}>
      <div className="aurora" />
      <div className="relative z-10 pt-8 px-4">
        {/* Nav */}
        <nav className="max-w-3xl mx-auto mb-8 flex items-center gap-3">
          <a href="/" className="text-2xl">⚖️</a>
          <span
            className="font-black text-lg tracking-tight"
            style={{ letterSpacing: "-0.03em" }}
          >
            <span className="gradient-text-white">Nyaya</span>
            <span className="gradient-text-gold">Setu</span>
          </span>
          <div
            className="ml-auto pill text-xs"
            style={{
              background: "rgba(245,158,11,0.1)",
              border: "1px solid rgba(245,158,11,0.25)",
              color: "#FCD34D",
            }}
          >
            🏛️ Tribunal Complete
          </div>
        </nav>

        {verdict && <TribunalChamber verdict={verdict} />}
      </div>
    </main>
  );
}
