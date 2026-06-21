"use client";

import { motion } from "framer-motion";

type Verdict = "APPROVED" | "NEEDS_CORRECTION" | "REJECTED";

interface VerdictBannerProps {
  verdict: Verdict;
  confidence: number;        // 0–1
  reasoning: string;
  estimatedDays: number;
  postVerdict?: Verdict | null;
  postConfidence?: number | null;
}

const VERDICT_CONFIG = {
  APPROVED: {
    label: "APPROVED",
    icon: "✅",
    cssClass: "verdict-approved",
    color: "#10B981",
    glowClass: "glow-advocate",
    desc: "The Tribunal rules in your favor. Proceed to submit.",
  },
  NEEDS_CORRECTION: {
    label: "NEEDS CORRECTION",
    icon: "⚠️",
    cssClass: "verdict-correction",
    color: "#F59E0B",
    glowClass: "glow-judge",
    desc: "Correct the outstanding issues before submitting.",
  },
  REJECTED: {
    label: "REJECTED",
    icon: "❌",
    cssClass: "verdict-rejected",
    color: "#EF4444",
    glowClass: "glow-auditor",
    desc: "The claim cannot be processed as submitted.",
  },
};

export default function VerdictBanner({
  verdict,
  confidence,
  reasoning,
  estimatedDays,
  postVerdict,
  postConfidence,
}: VerdictBannerProps) {
  const cfg = VERDICT_CONFIG[verdict];
  const postCfg = postVerdict ? VERDICT_CONFIG[postVerdict] : null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85, filter: "blur(8px)" }}
      animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className={`${cfg.cssClass} ${cfg.glowClass} rounded-2xl p-6 sm:p-8 text-center relative overflow-hidden`}
    >
      {/* Subtle inner glow ring */}
      <div
        className="absolute inset-0 rounded-2xl pointer-events-none"
        style={{
          background: `radial-gradient(ellipse at 50% 0%, ${cfg.color}10 0%, transparent 65%)`,
        }}
      />

      {/* Verdict icon */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 20, delay: 0.2 }}
        className="text-5xl mb-4"
      >
        {cfg.icon}
      </motion.div>

      {/* "The Court finds:" */}
      <p
        className="font-serif text-sm mb-2 tracking-wide"
        style={{ color: "rgba(255,255,255,0.45)" }}
      >
        The Court finds:
      </p>

      {/* Verdict label */}
      <motion.h2
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
        className="font-black text-3xl sm:text-4xl tracking-tight mb-2"
        style={{ color: cfg.color, fontFamily: "'Playfair Display', serif" }}
      >
        {cfg.label}
      </motion.h2>

      {/* Confidence */}
      <p className="text-sm font-semibold mb-4" style={{ color: "rgba(255,255,255,0.45)" }}>
        Confidence:{" "}
        <span className="font-black" style={{ color: cfg.color }}>
          {Math.round(confidence * 100)}%
        </span>
      </p>

      {/* Reasoning */}
      <p
        className="font-serif text-sm sm:text-base leading-relaxed max-w-xl mx-auto mb-5"
        style={{ color: "rgba(255,255,255,0.75)" }}
      >
        {reasoning}
      </p>

      {/* Stats row */}
      <div className="flex items-center justify-center gap-6 flex-wrap mb-4">
        <div className="text-center">
          <p className="text-2xl font-black" style={{ color: cfg.color }}>
            {estimatedDays}
          </p>
          <p className="text-xs font-semibold" style={{ color: "rgba(255,255,255,0.35)" }}>
            Processing Days
          </p>
        </div>
        {postCfg && postConfidence && (
          <>
            <div
              className="w-px h-8"
              style={{ background: "rgba(255,255,255,0.1)" }}
            />
            <div className="text-center">
              <p className="text-xs font-semibold mb-1" style={{ color: "rgba(255,255,255,0.35)" }}>
                After Correction
              </p>
              <span
                className="pill text-xs font-bold"
                style={{
                  background: `${postCfg.color}18`,
                  border: `1px solid ${postCfg.color}40`,
                  color: postCfg.color,
                }}
              >
                {postCfg.icon} {postCfg.label} — {Math.round(postConfidence * 100)}%
              </span>
            </div>
          </>
        )}
      </div>
    </motion.div>
  );
}
