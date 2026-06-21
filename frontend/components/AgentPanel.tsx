"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

type AgentType = "advocate" | "auditor" | "judge";

interface AgentPanelProps {
  type: AgentType;
  argument: string;
  confidence?: number;          // 0–1
  rejectionProbability?: number; // 0–1 (auditor only)
  label: string;
  icon: string;
  subItems?: React.ReactNode;
  delay?: number;
}

const AGENT_CONFIG = {
  advocate: {
    color: "#10B981",
    dimColor: "rgba(16,185,129,0.55)",
    bgClass: "agent-panel--advocate",
    enterClass: "animate-advocate",
    confidenceLabel: "Approval Confidence",
    barColor: "#10B981",
    titleColor: "gradient-text-emerald",
  },
  auditor: {
    color: "#EF4444",
    dimColor: "rgba(239,68,68,0.55)",
    bgClass: "agent-panel--auditor",
    enterClass: "animate-auditor",
    confidenceLabel: "Rejection Probability",
    barColor: "#EF4444",
    titleColor: "gradient-text-crimson",
  },
  judge: {
    color: "#F59E0B",
    dimColor: "rgba(245,158,11,0.55)",
    bgClass: "agent-panel--judge",
    enterClass: "animate-judge",
    confidenceLabel: "Verdict Confidence",
    barColor: "#F59E0B",
    titleColor: "gradient-text-gold",
  },
};

function useTypewriter(text: string, speed = 14, startDelay = 0) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    setDisplayed("");
    setDone(false);
    let i = 0;
    const timer = setTimeout(() => {
      const interval = setInterval(() => {
        i++;
        setDisplayed(text.slice(0, i));
        if (i >= text.length) {
          clearInterval(interval);
          setDone(true);
        }
      }, speed);
      return () => clearInterval(interval);
    }, startDelay);
    return () => clearTimeout(timer);
  }, [text, speed, startDelay]);

  return { displayed, done };
}

export default function AgentPanel({
  type,
  argument,
  confidence,
  rejectionProbability,
  label,
  icon,
  subItems,
  delay = 0,
}: AgentPanelProps) {
  const cfg = AGENT_CONFIG[type];
  const score = type === "auditor" ? rejectionProbability : confidence;
  const scorePercent = Math.round((score ?? 0) * 100);

  const { displayed, done } = useTypewriter(argument, 12, delay * 1000);

  return (
    <motion.div
      initial={
        type === "advocate"
          ? { opacity: 0, x: -40 }
          : type === "auditor"
          ? { opacity: 0, x: 40 }
          : { opacity: 0, y: 30, scale: 0.97 }
      }
      animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      transition={{
        duration: 0.6,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={`agent-panel ${cfg.bgClass} p-5 sm:p-6`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4 gap-3">
        <div className="flex items-center gap-3">
          {/* Icon orb */}
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
            style={{
              background: `rgba(${type === "advocate" ? "16,185,129" : type === "auditor" ? "239,68,68" : "245,158,11"}, 0.12)`,
              border: `1px solid ${cfg.color}40`,
            }}
          >
            {icon}
          </div>
          <div>
            <p
              className="text-[10px] font-bold tracking-widest uppercase mb-0.5"
              style={{ color: cfg.dimColor }}
            >
              {label}
            </p>
            <p
              className={`font-bold text-sm ${cfg.titleColor}`}
              style={{ letterSpacing: "-0.01em" }}
            >
              {type === "advocate"
                ? "CITIZEN ADVOCATE"
                : type === "auditor"
                ? "BUREAUCRACY AUDITOR"
                : "SETTLEMENT JUDGE"}
            </p>
          </div>
        </div>

        {/* Score badge */}
        {score !== undefined && (
          <div
            className="flex-shrink-0 text-right"
            style={{ color: cfg.color }}
          >
            <p className="text-2xl font-black tabular-nums leading-none">
              {scorePercent}%
            </p>
            <p className="text-[10px] font-semibold opacity-70 tracking-wide">
              {cfg.confidenceLabel}
            </p>
          </div>
        )}
      </div>

      {/* Confidence bar */}
      {score !== undefined && (
        <div className="confidence-bar mb-4">
          <motion.div
            className="confidence-bar__fill"
            style={{ background: cfg.barColor }}
            initial={{ width: 0 }}
            animate={{ width: `${scorePercent}%` }}
            transition={{ duration: 1.2, delay: delay + 0.3, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>
      )}

      {/* Argument typewriter */}
      <div
        className="text-sm leading-relaxed font-serif mb-4"
        style={{ color: "rgba(255,255,255,0.85)", minHeight: "3.5rem" }}
      >
        <span>{displayed}</span>
        {!done && <span className="typewriter-cursor" style={{ color: cfg.color }} />}
      </div>

      {/* Sub-items (objections, supporting points, remediation) */}
      {subItems && done && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          {subItems}
        </motion.div>
      )}
    </motion.div>
  );
}
