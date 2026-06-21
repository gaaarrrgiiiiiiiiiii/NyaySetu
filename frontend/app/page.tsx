import ParticleBackground from "@/components/ParticleBackground";
import UploadZone from "@/components/UploadZone";

export const metadata = {
  title: "NyayaSetu — AI Tribunal for Government Documents",
  description:
    "We built a working AI Tribunal that explains, not just rejects, government and financial claims — and we're applying it to unlock India's ₹1L Cr+ in unclaimed family wealth.",
};

// ── Data ──────────────────────────────────────────────────────────────────── //

const AGENTS = [
  {
    icon: "⚖️",
    color: "#10B981",
    bg: "rgba(16,185,129,0.07)",
    border: "rgba(16,185,129,0.18)",
    name: "Citizen Advocate",
    role: "FOR APPROVAL",
    desc: "Finds every valid document, precedent, and supporting argument to build the strongest possible case for you.",
  },
  {
    icon: "🔴",
    color: "#EF4444",
    bg: "rgba(239,68,68,0.07)",
    border: "rgba(239,68,68,0.18)",
    name: "Bureaucracy Auditor",
    role: "DEVIL'S ADVOCATE",
    desc: "Hunts for missing documents, signature mismatches, invalid nominees — exactly what a bureaucrat would reject you for.",
  },
  {
    icon: "🟡",
    color: "#F59E0B",
    bg: "rgba(245,158,11,0.07)",
    border: "rgba(245,158,11,0.18)",
    name: "Settlement Judge",
    role: "FINAL VERDICT",
    desc: "Weighs both arguments and delivers a structured verdict: APPROVED / NEEDS CORRECTION / REJECTED — with step-by-step remediation.",
  },
];

const BUILT_TODAY = [
  { icon: "🏛️", label: "3-Agent AI Tribunal", detail: "Advocate · Auditor · Judge, running on Gemini 2.5 Flash" },
  { icon: "📄", label: "Any Indian Claim Document", detail: "EPF, Insurance, Estate, Scholarship, Medical, Govt Schemes" },
  { icon: "✅", label: "Explainable Verdicts", detail: "APPROVED / NEEDS CORRECTION / REJECTED with confidence scores" },
  { icon: "🗂️", label: "Step-by-Step Fix-It Plan", detail: "Structured remediation order, not just a rejection stamp" },
  { icon: "📋", label: "Document Checklist", detail: "Every required document checked against your upload" },
  { icon: "📑", label: "PDF Verdict Export", detail: "Tribunal verdict PDF with full agent arguments" },
];

const VISION = [
  {
    icon: "🗺️",
    label: "Digital Estate Radar",
    phase: "PHASE 2",
    detail:
      "DigiLocker + Account Aggregator integration maps a family's bank, EPF, LIC, and FD holdings into a queryable graph — surfacing accounts they never knew existed.",
    color: "#3B82F6",
    border: "rgba(59,130,246,0.20)",
    bg: "rgba(59,130,246,0.07)",
  },
  {
    icon: "🔐",
    label: "Zero-Trust Privacy Engine",
    phase: "PHASE 2",
    detail:
      "On-device WASM module that redacts Aadhaar/PAN fields in-browser before any data is transmitted. Privacy by architecture, not policy.",
    color: "#8B5CF6",
    border: "rgba(139,92,246,0.20)",
    bg: "rgba(139,92,246,0.07)",
  },
];

const SUPPORTED = [
  { emoji: "🏺", label: "Estate / Inheritance Claims", isNew: true },
  { emoji: "💼", label: "EPF / PF Claims" },
  { emoji: "🛡️", label: "Insurance Claims" },
  { emoji: "🎓", label: "Scholarships" },
  { emoji: "🏥", label: "Medical Reimbursement" },
  { emoji: "🏛️", label: "Government Schemes" },
];

const STATS = [
  { value: "₹1L Cr+", label: "Unclaimed wealth in India", sub: "Banks · EPF · Insurance · MF" },
  { value: "3", label: "AI Agents", sub: "Advocate · Auditor · Judge" },
  { value: "∞", label: "Claim types supported", sub: "Any government document" },
];

// ── Component ──────────────────────────────────────────────────────────────── //

export default function HomePage() {
  return (
    <main className="min-h-screen relative overflow-hidden" style={{ background: "var(--color-bg)" }}>
      {/* Aurora + Particles */}
      <div className="aurora" />
      <ParticleBackground />

      <div className="relative z-10">

        {/* ── Nav ─────────────────────────────────────────────────────────── */}
        <nav className="flex items-center justify-between px-6 py-5 max-w-6xl mx-auto">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">⚖️</span>
            <span className="font-black text-xl tracking-tight" style={{ letterSpacing: "-0.03em" }}>
              <span className="gradient-text-white">Nyaya</span>
              <span className="gradient-text-gold">Setu</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span
              className="pill text-xs hidden sm:flex"
              style={{ background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.20)", color: "#FCD34D" }}
            >
              🏛️ AI Tribunal
            </span>
            <span
              className="pill text-xs"
              style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.20)", color: "#6EE7B7" }}
            >
              ✦ Gemini 2.5 Flash
            </span>
          </div>
        </nav>

        {/* ── Hero ────────────────────────────────────────────────────────── */}
        <section className="px-6 pt-10 pb-8 max-w-4xl mx-auto text-center">

          {/* Eyebrow badge */}
          <div
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase mb-8 animate-fade-in"
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.10)", color: "rgba(255,255,255,0.40)" }}
          >
            <span className="live-dot" style={{ width: 6, height: 6 }} />
            न्यायसेतु &nbsp;·&nbsp; Bridge to Justice &nbsp;·&nbsp; Built for Bharat
          </div>

          {/* Headline */}
          <h1
            className="font-black leading-none mb-6 animate-fade-in-up"
            style={{ fontSize: "clamp(2.6rem, 7vw, 5rem)", letterSpacing: "-0.04em" }}
          >
            <span
              className="block"
              style={{ fontFamily: "'Playfair Display', serif", color: "#FFFFFF" }}
            >
              NYAYASETU
            </span>
            <span
              className="block text-xl sm:text-2xl font-semibold mt-3"
              style={{ fontFamily: "'Inter', sans-serif", letterSpacing: "-0.02em", color: "rgba(255,255,255,0.40)" }}
            >
              The AI Tribunal for Government Documents
            </span>
          </h1>

          {/* One-line pitch */}
          <p
            className="text-base sm:text-lg max-w-2xl mx-auto mb-5 leading-relaxed animate-fade-in-up stagger-1"
            style={{ color: "rgba(255,255,255,0.55)" }}
          >
            We built a working AI Tribunal that{" "}
            <span style={{ color: "#FCD34D", fontWeight: 700 }}>explains, not just rejects</span>{" "}
            government and financial claims — and we&apos;re applying it to unlock India&apos;s{" "}
            <span style={{ color: "#6EE7B7", fontWeight: 700 }}>₹1L Cr+ in unclaimed family wealth.</span>
          </p>

          {/* Two-layer callout */}
          <div
            className="inline-flex items-center gap-4 px-5 py-3 rounded-xl mb-10 animate-fade-in-up stagger-1"
            style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}
          >
            <div className="text-left">
              <p className="text-xs font-bold tracking-widest uppercase" style={{ color: "rgba(255,255,255,0.25)" }}>
                The Engine
              </p>
              <p className="text-sm font-semibold" style={{ color: "rgba(255,255,255,0.70)" }}>
                AI Tribunal — built &amp; working today
              </p>
            </div>
            <div style={{ width: 1, height: 32, background: "rgba(255,255,255,0.10)" }} />
            <div className="text-left">
              <p className="text-xs font-bold tracking-widest uppercase" style={{ color: "rgba(255,255,255,0.25)" }}>
                The Application
              </p>
              <p className="text-sm font-semibold" style={{ color: "#FCD34D" }}>
                NyayaSetu for Estates — flagship vertical
              </p>
            </div>
          </div>

          {/* Upload zone */}
          <div className="animate-fade-in-up stagger-2">
            <UploadZone />
          </div>
        </section>

        {/* ── Stats strip ─────────────────────────────────────────────────── */}
        <section className="px-6 py-8 max-w-4xl mx-auto">
          <div className="grid grid-cols-3 gap-4">
            {STATS.map((s, i) => (
              <div key={i} className="text-center">
                <p
                  className="font-black text-2xl sm:text-3xl mb-1"
                  style={{ letterSpacing: "-0.03em", color: i === 0 ? "#6EE7B7" : i === 1 ? "#FCD34D" : "rgba(255,255,255,0.60)" }}
                >
                  {s.value}
                </p>
                <p className="text-xs font-semibold" style={{ color: "rgba(255,255,255,0.45)" }}>{s.label}</p>
                <p className="text-[10px] mt-0.5" style={{ color: "rgba(255,255,255,0.22)" }}>{s.sub}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Section divider util */}
        {/* ── The Problem ─────────────────────────────────────────────────── */}
        <section className="px-6 py-12 max-w-5xl mx-auto">
          <p className="text-center text-xs font-bold tracking-widest uppercase mb-8" style={{ color: "rgba(255,255,255,0.20)" }}>
            The Problem We&apos;re Solving
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Problem 1 */}
            <div
              className="glass-card p-6"
              style={{ background: "rgba(239,68,68,0.04)", border: "1px solid rgba(239,68,68,0.12)" }}
            >
              <div className="text-2xl mb-3">🕳️</div>
              <h3 className="font-bold text-sm mb-2" style={{ color: "#FCA5A5" }}>
                The Discovery Problem
              </h3>
              <p className="text-xs leading-relaxed" style={{ color: "rgba(255,255,255,0.45)" }}>
                Families don&apos;t know what assets exist — forgotten EPF accounts, dormant FDs, old LIC policies. 
                <span style={{ color: "rgba(255,255,255,0.65)", fontWeight: 600 }}> ₹1L Crore+ sits unclaimed</span> across banks, EPFO, insurance companies, and mutual funds.
              </p>
            </div>
            {/* Problem 2 */}
            <div
              className="glass-card p-6"
              style={{ background: "rgba(245,158,11,0.04)", border: "1px solid rgba(245,158,11,0.12)" }}
            >
              <div className="text-2xl mb-3">🪦</div>
              <h3 className="font-bold text-sm mb-2" style={{ color: "#FCD34D" }}>
                The Bureaucracy Problem
              </h3>
              <p className="text-xs leading-relaxed" style={{ color: "rgba(255,255,255,0.45)" }}>
                Even when assets are found, one missing signature or mismatched nominee name causes instant rejection —
                <span style={{ color: "rgba(255,255,255,0.65)", fontWeight: 600 }}> with no explanation of how to fix it.</span> Citizens are left in the dark.
              </p>
            </div>
          </div>
        </section>

        {/* ── Layer 1: What's Built ────────────────────────────────────────── */}
        <section className="px-6 py-12 max-w-5xl mx-auto">
          <div className="flex items-center gap-3 mb-2">
            <div
              className="px-2.5 py-1 rounded-md text-[10px] font-black tracking-widest uppercase"
              style={{ background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.25)", color: "#10B981" }}
            >
              ✅ LAYER 1 — BUILT TODAY
            </div>
          </div>
          <p
            className="text-xl sm:text-2xl font-black mb-2"
            style={{ letterSpacing: "-0.03em", color: "#FFFFFF" }}
          >
            The AI Tribunal Engine
          </p>
          <p className="text-sm mb-8 max-w-xl" style={{ color: "rgba(255,255,255,0.40)" }}>
            Debate-based adjudication — three agents argue your document, not a black-box checklist. Full explainability, structured output, works for any Indian claim document.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-10">
            {BUILT_TODAY.map((item, i) => (
              <div
                key={i}
                className="glass-card px-4 py-3.5 flex items-start gap-3 hover:scale-[1.02] transition-transform duration-200"
                style={{ background: "rgba(16,185,129,0.04)", border: "1px solid rgba(16,185,129,0.10)" }}
              >
                <span className="text-lg mt-0.5 flex-shrink-0">{item.icon}</span>
                <div>
                  <p className="text-xs font-bold mb-0.5" style={{ color: "rgba(255,255,255,0.80)" }}>{item.label}</p>
                  <p className="text-[11px] leading-snug" style={{ color: "rgba(255,255,255,0.35)" }}>{item.detail}</p>
                </div>
              </div>
            ))}
          </div>

          {/* 3 Agent Cards */}
          <p className="text-center text-xs font-bold tracking-widest uppercase mb-6" style={{ color: "rgba(255,255,255,0.20)" }}>
            The Three-Agent Tribunal
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {AGENTS.map((a, i) => (
              <div
                key={i}
                className={`glass-card p-5 animate-fade-in-up stagger-${i + 1} group hover:scale-[1.02] transition-transform duration-300`}
                style={{ background: a.bg, border: `1px solid ${a.border}` }}
              >
                <div className="text-3xl mb-3">{a.icon}</div>
                <div
                  className="text-[9px] font-black tracking-widest uppercase mb-1"
                  style={{ color: `${a.color}80` }}
                >
                  {a.role}
                </div>
                <h3 className="font-bold text-sm mb-2" style={{ color: a.color }}>
                  {a.name}
                </h3>
                <p className="text-xs leading-relaxed" style={{ color: "rgba(255,255,255,0.40)" }}>
                  {a.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Layer 2: The Vision ──────────────────────────────────────────── */}
        <section className="px-6 py-12 max-w-5xl mx-auto">
          <div className="flex items-center gap-3 mb-2">
            <div
              className="px-2.5 py-1 rounded-md text-[10px] font-black tracking-widest uppercase"
              style={{ background: "rgba(59,130,246,0.10)", border: "1px solid rgba(59,130,246,0.22)", color: "#93C5FD" }}
            >
              🔜 LAYER 2 — THE VISION
            </div>
          </div>
          <p
            className="text-xl sm:text-2xl font-black mb-2"
            style={{ letterSpacing: "-0.03em", color: "#FFFFFF" }}
          >
            NyayaSetu for Estates
          </p>
          <p className="text-sm mb-8 max-w-xl" style={{ color: "rgba(255,255,255,0.40)" }}>
            The Tribunal Engine applied to India&apos;s ₹1L Cr+ unclaimed inheritance problem. Two additional pillars complete the vision — both are Phase 2.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {VISION.map((v, i) => (
              <div
                key={i}
                className="glass-card p-6 relative overflow-hidden"
                style={{ background: v.bg, border: `1px solid ${v.border}` }}
              >
                {/* Phase badge */}
                <div
                  className="absolute top-4 right-4 text-[9px] font-black tracking-widest uppercase px-2 py-0.5 rounded-full"
                  style={{ background: `${v.color}15`, border: `1px solid ${v.color}30`, color: v.color }}
                >
                  {v.phase}
                </div>
                <div className="text-2xl mb-3">{v.icon}</div>
                <h3 className="font-bold text-sm mb-2" style={{ color: v.color }}>
                  {v.label}
                </h3>
                <p className="text-xs leading-relaxed" style={{ color: "rgba(255,255,255,0.45)" }}>
                  {v.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Supported Documents ──────────────────────────────────────────── */}
        <section className="px-6 py-8 max-w-4xl mx-auto">
          <p className="text-center text-xs font-bold tracking-widest uppercase mb-6" style={{ color: "rgba(255,255,255,0.20)" }}>
            Supported Document Types
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {SUPPORTED.map((s, i) => (
              <div
                key={i}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium"
                style={{
                  background: s.isNew ? "rgba(16,185,129,0.07)" : "rgba(255,255,255,0.04)",
                  border: s.isNew ? "1px solid rgba(16,185,129,0.20)" : "1px solid rgba(255,255,255,0.08)",
                  color: s.isNew ? "#6EE7B7" : "rgba(255,255,255,0.40)",
                }}
              >
                <span>{s.emoji}</span>
                <span>{s.label}</span>
                {s.isNew && (
                  <span
                    className="text-[9px] font-black tracking-wide uppercase ml-0.5"
                    style={{ color: "#10B981" }}
                  >
                    NEW
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* ── Roadmap ──────────────────────────────────────────────────────── */}
        <section className="px-6 py-12 max-w-4xl mx-auto">
          <p className="text-center text-xs font-bold tracking-widest uppercase mb-8" style={{ color: "rgba(255,255,255,0.20)" }}>
            Roadmap
          </p>
          <div className="space-y-3">
            {[
              {
                phase: "Phase 1 — Hackathon MVP",
                status: "✅ Built",
                items: ["3-Agent AI Tribunal wired to Gemini 2.5 Flash", "Upload → Debate → Verdict → PDF export", "Estate, EPF, Insurance, Scholarship, Medical, Govt document types"],
                color: "#10B981",
                bg: "rgba(16,185,129,0.06)",
                border: "rgba(16,185,129,0.15)",
              },
              {
                phase: "Phase 2 — Pilot (0–6 months)",
                status: "🔜 Next",
                items: ["Live DigiLocker OAuth", "Sahamati AA sandbox (FIU access application)", "WASM on-device PII redaction engine", "RAG over Indian inheritance law & EPFO circulars"],
                color: "#3B82F6",
                bg: "rgba(59,130,246,0.05)",
                border: "rgba(59,130,246,0.12)",
              },
              {
                phase: "Phase 3 — Scale (6–18 months)",
                status: "📐 Vision",
                items: ["EPFO / state government / insurer MOU partnerships", "Neo4j family estate knowledge graph", "Multi-language agent reasoning", "B2B analytics dashboard for banks & insurers"],
                color: "#8B5CF6",
                bg: "rgba(139,92,246,0.05)",
                border: "rgba(139,92,246,0.12)",
              },
            ].map((phase, i) => (
              <div key={i} className="glass-card p-5" style={{ background: phase.bg, border: `1px solid ${phase.border}` }}>
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-xs font-black" style={{ color: phase.color }}>{phase.status}</span>
                  <span className="font-bold text-sm" style={{ color: "rgba(255,255,255,0.75)" }}>{phase.phase}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                  {phase.items.map((item, j) => (
                    <p key={j} className="text-xs" style={{ color: "rgba(255,255,255,0.38)" }}>
                      <span style={{ color: phase.color, marginRight: 4 }}>·</span>{item}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── Footer ───────────────────────────────────────────────────────── */}
        <footer
          className="px-6 py-8 text-center border-t"
          style={{ borderColor: "rgba(255,255,255,0.06)" }}
        >
          <p className="text-xs font-semibold mb-1" style={{ color: "rgba(255,255,255,0.20)" }}>
            न्यायसेतु · NyayaSetu · AI Tribunal for Bharat · Built with ⚖️
          </p>
          <p className="text-[11px]" style={{ color: "rgba(255,255,255,0.12)" }}>
            The Tribunal Engine is audit-ready. Estate discovery &amp; WASM privacy are Phase 2 — clearly marked, not claimed.
          </p>
        </footer>

      </div>
    </main>
  );
}
