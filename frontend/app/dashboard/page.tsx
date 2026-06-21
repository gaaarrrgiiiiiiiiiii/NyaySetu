"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";
import { useAnalysisStore } from "@/store/useAnalysisStore";
import ParticleBackground from "@/components/ParticleBackground";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// Verdict colour helpers
const verdictStyle = (v: string) => {
  if (v === "APPROVED") return { color: "#10B981", bg: "rgba(16,185,129,0.10)", border: "rgba(16,185,129,0.25)" };
  if (v === "REJECTED") return { color: "#EF4444", bg: "rgba(239,68,68,0.10)", border: "rgba(239,68,68,0.25)" };
  return { color: "#F59E0B", bg: "rgba(245,158,11,0.10)", border: "rgba(245,158,11,0.25)" };
};

const verdictIcon = (v: string) => {
  if (v === "APPROVED") return "✅";
  if (v === "REJECTED") return "❌";
  return "⚠️";
};

interface SessionRow {
  id: string;
  filename: string;
  created_at: string;
  verdict?: string;
  document_display_name?: string;
  case_number?: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();
  const { sessionId: activeSession } = useAnalysisStore();

  const [sessions, setSessions] = useState<SessionRow[]>([]);
  const [loading, setLoading] = useState(true);

  // Guard: redirect to login if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, router]);

  // Load recent sessions from backend
  useEffect(() => {
    if (!isAuthenticated) return;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API}/sessions/recent`);
        if (res.ok) {
          const data = await res.json();
          setSessions(data.sessions ?? []);
        }
      } catch {
        // backend may not have this endpoint yet — show empty state
      } finally {
        setLoading(false);
      }
    })();
  }, [isAuthenticated]);

  if (!isAuthenticated || !user) return null;

  const initials = user.avatarInitials;
  const greeting = new Date().getHours() < 12 ? "Good morning" : new Date().getHours() < 18 ? "Good afternoon" : "Good evening";

  return (
    <main className="min-h-screen relative overflow-hidden" style={{ background: "var(--color-bg)" }}>
      <div className="aurora" />
      <ParticleBackground />

      <div className="relative z-10 max-w-4xl mx-auto px-4 py-8">

        {/* ── Nav ── */}
        <nav className="flex items-center justify-between mb-10">
          <a href="/" className="flex items-center gap-2.5">
            <span className="text-2xl">⚖️</span>
            <span className="font-black text-xl tracking-tight" style={{ letterSpacing: "-0.03em" }}>
              <span className="gradient-text-white">Nyaya</span>
              <span className="gradient-text-gold">Setu</span>
            </span>
          </a>
          <div className="flex items-center gap-3">
            <div
              className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold"
              style={{ background: "rgba(59,130,246,0.08)", border: "1px solid rgba(59,130,246,0.18)", color: "#93C5FD" }}
            >
              <span className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold"
                style={{ background: "rgba(59,130,246,0.20)" }}>
                {initials}
              </span>
              {user.name.split(" ")[0]}
            </div>
            <button
              onClick={() => { logout(); router.push("/login"); }}
              className="text-xs px-3 py-1.5 rounded-full transition-all"
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)",
                color: "rgba(255,255,255,0.40)",
              }}
            >
              Sign out
            </button>
          </div>
        </nav>

        {/* ── Greeting ── */}
        <div className="mb-8 animate-fade-in-up">
          <div className="flex items-center gap-4 mb-4">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-black flex-shrink-0"
              style={{ background: "rgba(59,130,246,0.12)", border: "1px solid rgba(59,130,246,0.25)", color: "#93C5FD" }}
            >
              {initials}
            </div>
            <div>
              <p className="text-xs font-bold tracking-widest uppercase mb-0.5" style={{ color: "rgba(255,255,255,0.25)" }}>
                {greeting}
              </p>
              <h1 className="font-black text-2xl" style={{ letterSpacing: "-0.03em", color: "#FFFFFF" }}>
                {user.name}
              </h1>
              <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.30)" }}>
                Aadhaar ••••  ••••  {user.aadhaarLast4} · Verified Citizen
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Cases Filed", value: sessions.length || "—", color: "#FCD34D" },
              { label: "Approved", value: sessions.filter(s => s.verdict === "APPROVED").length || "—", color: "#10B981" },
              { label: "Needs Correction", value: sessions.filter(s => s.verdict === "NEEDS_CORRECTION").length || "—", color: "#F59E0B" },
            ].map((stat, i) => (
              <div key={i} className="glass-card p-4 text-center">
                <p className="font-black text-2xl" style={{ color: stat.color, letterSpacing: "-0.03em" }}>
                  {stat.value}
                </p>
                <p className="text-xs mt-1" style={{ color: "rgba(255,255,255,0.35)" }}>{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── File new case CTA ── */}
        <div className="animate-fade-in-up stagger-1 mb-8">
          <a
            href="/"
            className="btn-primary flex items-center justify-center gap-2 py-4 rounded-2xl font-bold text-sm"
          >
            ⚖️ File a New Case
          </a>
        </div>

        {/* ── Recent Cases ── */}
        <div className="animate-fade-in-up stagger-2">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.07)" }} />
            <p className="text-xs font-bold tracking-widest uppercase" style={{ color: "rgba(255,255,255,0.25)" }}>
              Recent Cases
            </p>
            <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.07)" }} />
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="glass-card p-4 shimmer h-16 rounded-2xl" />
              ))}
            </div>
          ) : sessions.length === 0 ? (
            /* Empty state — check active session from store */
            <div>
              {activeSession ? (
                <div
                  className="glass-card p-5 flex items-center justify-between"
                  style={{ background: "rgba(245,158,11,0.04)", border: "1px solid rgba(245,158,11,0.12)" }}
                >
                  <div>
                    <p className="text-sm font-semibold" style={{ color: "rgba(255,255,255,0.80)" }}>
                      🟡 Active Tribunal Session
                    </p>
                    <p className="text-xs mt-0.5 font-mono" style={{ color: "rgba(255,255,255,0.30)" }}>
                      {activeSession}
                    </p>
                  </div>
                  <a
                    href={`/results/${activeSession}`}
                    className="btn-ghost px-4 py-2 text-xs font-semibold rounded-xl"
                  >
                    View →
                  </a>
                </div>
              ) : (
                <div
                  className="glass-card p-10 text-center"
                  style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}
                >
                  <p className="text-3xl mb-3">📂</p>
                  <p className="text-sm font-semibold" style={{ color: "rgba(255,255,255,0.45)" }}>
                    No cases filed yet
                  </p>
                  <p className="text-xs mt-1" style={{ color: "rgba(255,255,255,0.20)" }}>
                    Upload a document to get started
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              {sessions.map((s, i) => {
                const vs = verdictStyle(s.verdict ?? "NEEDS_CORRECTION");
                return (
                  <a
                    key={s.id}
                    href={`/results/${s.id}`}
                    className="block glass-card p-4 hover:scale-[1.01] transition-transform duration-200"
                    style={{ animationDelay: `${i * 0.06}s` }}
                  >
                    <div className="flex items-center gap-4">
                      <span className="text-2xl flex-shrink-0">{verdictIcon(s.verdict ?? "")}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate" style={{ color: "rgba(255,255,255,0.80)" }}>
                          {s.document_display_name ?? s.filename}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          {s.case_number && (
                            <span className="text-[10px] font-mono" style={{ color: "rgba(255,255,255,0.25)" }}>
                              {s.case_number}
                            </span>
                          )}
                          <span className="text-[10px]" style={{ color: "rgba(255,255,255,0.20)" }}>
                            {new Date(s.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                          </span>
                        </div>
                      </div>
                      {s.verdict && (
                        <span
                          className="pill text-[9px] flex-shrink-0"
                          style={{ background: vs.bg, border: `1px solid ${vs.border}`, color: vs.color }}
                        >
                          {s.verdict.replace("_", " ")}
                        </span>
                      )}
                    </div>
                  </a>
                );
              })}
            </div>
          )}
        </div>

        {/* Privacy note */}
        <div className="mt-8 text-center animate-fade-in stagger-3">
          <p className="text-xs" style={{ color: "rgba(255,255,255,0.15)" }}>
            🔐 Your data is processed locally · Aadhaar/PAN redacted before transmission
          </p>
        </div>
      </div>
    </main>
  );
}
