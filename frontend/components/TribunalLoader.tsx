"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

const PHASES = [
  {
    icon: "🟢",
    label: "Citizen Advocate reviewing...",
    color: "#10B981",
    subtext: "Scanning for valid documents and compliant fields",
  },
  {
    icon: "🔴",
    label: "Bureaucracy Auditor checking...",
    color: "#EF4444",
    subtext: "Auditing against EPFO rules and regulatory requirements",
  },
  {
    icon: "🟡",
    label: "Judge deliberating...",
    color: "#F59E0B",
    subtext: "Synthesizing arguments and preparing verdict",
  },
];

export default function TribunalLoader() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const intervals = [
      setTimeout(() => setPhase(1), 3000),
      setTimeout(() => setPhase(2), 6500),
    ];
    return () => intervals.forEach(clearTimeout);
  }, []);

  const current = PHASES[phase];

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-4 text-center">
      {/* Animated gavel */}
      <motion.div
        animate={{
          rotate: [0, -15, 0],
          y: [0, -4, 0],
        }}
        transition={{
          duration: 1.6,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="text-6xl mb-8"
      >
        ⚖️
      </motion.div>

      {/* Phase indicator */}
      <p
        className="text-xs font-bold tracking-widest uppercase mb-6"
        style={{ color: "rgba(255,255,255,0.3)" }}
      >
        Tribunal in Session
      </p>

      {/* Agent phase dots */}
      <div className="flex items-center gap-3 mb-8">
        {PHASES.map((p, i) => (
          <motion.div
            key={i}
            animate={
              i === phase
                ? { scale: [1, 1.3, 1], opacity: 1 }
                : i < phase
                ? { scale: 1, opacity: 0.6 }
                : { scale: 0.8, opacity: 0.2 }
            }
            transition={{ duration: 0.8, repeat: i === phase ? Infinity : 0 }}
            className="flex flex-col items-center gap-1"
          >
            <div
              className="w-3 h-3 rounded-full"
              style={{
                background: i < phase ? "#10B981" : i === phase ? p.color : "rgba(255,255,255,0.15)",
                boxShadow: i === phase ? `0 0 12px ${p.color}` : "none",
              }}
            />
          </motion.div>
        ))}
      </div>

      {/* Current phase label */}
      <motion.div
        key={phase}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="mb-4"
      >
        <p
          className="text-xl font-bold mb-2"
          style={{ color: current.color }}
        >
          {current.icon} {current.label}
        </p>
        <p
          className="text-sm max-w-sm"
          style={{ color: "rgba(255,255,255,0.4)" }}
        >
          {current.subtext}
        </p>
      </motion.div>

      {/* Tracing beam */}
      <div className="w-64 mt-6">
        <motion.div
          key={`beam-${phase}`}
          initial={{ width: "0%" }}
          animate={{ width: "100%" }}
          transition={{ duration: phase === 2 ? 4 : 3, ease: "easeInOut" }}
          className="h-0.5 rounded-full"
          style={{
            background: `linear-gradient(90deg, transparent, ${current.color}, transparent)`,
            boxShadow: `0 0 8px ${current.color}80`,
          }}
        />
      </div>

      <p
        className="text-xs mt-6"
        style={{ color: "rgba(255,255,255,0.2)" }}
      >
        AI agents are analyzing your document. This takes 10–20 seconds.
      </p>
    </div>
  );
}
