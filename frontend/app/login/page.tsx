"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";
import ParticleBackground from "@/components/ParticleBackground";

// Mock DigiLocker citizen profiles for demo
const MOCK_CITIZENS = [
  {
    id: "uid-1234",
    name: "Priya Sharma",
    aadhaarLast4: "7823",
    email: "priya.sharma@gmail.com",
    avatarInitials: "PS",
  },
  {
    id: "uid-5678",
    name: "Rajesh Kumar",
    aadhaarLast4: "4521",
    email: "rajesh.kumar@yahoo.com",
    avatarInitials: "RK",
  },
  {
    id: "uid-9012",
    name: "Ananya Iyer",
    aadhaarLast4: "9967",
    email: "ananya.iyer@outlook.com",
    avatarInitials: "AI",
  },
];

type Step = "landing" | "otp" | "authenticating";

export default function LoginPage() {
  const router = useRouter();
  const login = useAuthStore((s) => s.login);

  const [step, setStep] = useState<Step>("landing");
  const [selectedCitizen, setSelectedCitizen] = useState<(typeof MOCK_CITIZENS)[0] | null>(null);
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState(false);
  const [shakingOtp, setShakingOtp] = useState(false);

  const handleSelectCitizen = (citizen: (typeof MOCK_CITIZENS)[0]) => {
    setSelectedCitizen(citizen);
    setStep("otp");
  };

  const handleVerifyOtp = () => {
    // Mock OTP — always "123456" for demo
    if (otp !== "123456") {
      setOtpError(true);
      setShakingOtp(true);
      setTimeout(() => setShakingOtp(false), 500);
      return;
    }
    setOtpError(false);
    setStep("authenticating");
    setTimeout(() => {
      login(selectedCitizen!);
      router.push("/dashboard");
    }, 1800);
  };

  return (
    <main className="min-h-screen relative overflow-hidden flex items-center justify-center px-4"
      style={{ background: "var(--color-bg)" }}>
      <div className="aurora" />
      <ParticleBackground />

      <div className="relative z-10 w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="inline-flex items-center gap-2.5 mb-3">
            <span className="text-3xl">⚖️</span>
            <span className="font-black text-2xl tracking-tight" style={{ letterSpacing: "-0.03em" }}>
              <span className="gradient-text-white">Nyaya</span>
              <span className="gradient-text-gold">Setu</span>
            </span>
          </div>
          <p className="text-sm" style={{ color: "rgba(255,255,255,0.35)" }}>
            Secure login via Mock DigiLocker
          </p>
        </div>

        {/* ── Step 1: Choose citizen profile ── */}
        {step === "landing" && (
          <div className="animate-fade-in-up glass-card p-6 space-y-4">
            <div className="flex items-center gap-3 mb-2">
              <div
                className="px-2.5 py-1 rounded-md text-[10px] font-black tracking-widest uppercase"
                style={{ background: "rgba(59,130,246,0.12)", border: "1px solid rgba(59,130,246,0.25)", color: "#93C5FD" }}
              >
                🔐 DigiLocker Auth
              </div>
            </div>
            <p className="text-sm font-semibold" style={{ color: "rgba(255,255,255,0.75)" }}>
              Select your citizen profile
            </p>
            <p className="text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>
              This is a demo login. Select any profile — OTP is{" "}
              <span style={{ color: "#FCD34D", fontWeight: 700 }}>123456</span>
            </p>

            <div className="space-y-2 pt-1">
              {MOCK_CITIZENS.map((c) => (
                <button
                  key={c.id}
                  onClick={() => handleSelectCitizen(c)}
                  className="w-full flex items-center gap-4 p-4 rounded-xl text-left transition-all duration-200 hover:scale-[1.01]"
                  style={{
                    background: "rgba(255,255,255,0.03)",
                    border: "1px solid rgba(255,255,255,0.08)",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.background = "rgba(59,130,246,0.06)";
                    (e.currentTarget as HTMLElement).style.borderColor = "rgba(59,130,246,0.20)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.03)";
                    (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.08)";
                  }}
                >
                  {/* Avatar */}
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                    style={{ background: "rgba(59,130,246,0.15)", color: "#93C5FD", border: "1px solid rgba(59,130,246,0.25)" }}
                  >
                    {c.avatarInitials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold" style={{ color: "rgba(255,255,255,0.85)" }}>
                      {c.name}
                    </p>
                    <p className="text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>
                      Aadhaar ••••  ••••  {c.aadhaarLast4}
                    </p>
                  </div>
                  <span style={{ color: "rgba(255,255,255,0.20)", fontSize: 18 }}>›</span>
                </button>
              ))}
            </div>

            <div
              className="mt-4 p-3 rounded-xl text-xs text-center"
              style={{ background: "rgba(245,158,11,0.05)", border: "1px solid rgba(245,158,11,0.12)", color: "rgba(255,255,255,0.30)" }}
            >
              🔒 In production: real Aadhaar OTP via UIDAI + DigiLocker OAuth
            </div>
          </div>
        )}

        {/* ── Step 2: OTP Verification ── */}
        {step === "otp" && selectedCitizen && (
          <div className={`animate-fade-in-up glass-card p-6 space-y-5 ${shakingOtp ? "animate-shake" : ""}`}>
            <button
              onClick={() => { setStep("landing"); setOtp(""); setOtpError(false); }}
              className="text-xs flex items-center gap-1 transition-opacity hover:opacity-60"
              style={{ color: "rgba(255,255,255,0.35)" }}
            >
              ← Back
            </button>

            <div className="flex items-center gap-3">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center text-base font-bold flex-shrink-0"
                style={{ background: "rgba(59,130,246,0.15)", color: "#93C5FD", border: "1px solid rgba(59,130,246,0.25)" }}
              >
                {selectedCitizen.avatarInitials}
              </div>
              <div>
                <p className="text-sm font-bold" style={{ color: "rgba(255,255,255,0.85)" }}>
                  {selectedCitizen.name}
                </p>
                <p className="text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>
                  Aadhaar ••••  ••••  {selectedCitizen.aadhaarLast4}
                </p>
              </div>
            </div>

            <div>
              <p className="text-sm font-semibold mb-1" style={{ color: "rgba(255,255,255,0.75)" }}>
                Enter 6-digit OTP
              </p>
              <p className="text-xs mb-4" style={{ color: "rgba(255,255,255,0.30)" }}>
                Sent to registered mobile number (Demo: use <span style={{ color: "#FCD34D", fontWeight: 700 }}>123456</span>)
              </p>

              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otp}
                onChange={(e) => { setOtp(e.target.value.replace(/\D/g, "")); setOtpError(false); }}
                onKeyDown={(e) => e.key === "Enter" && handleVerifyOtp()}
                placeholder="_ _ _ _ _ _"
                className="w-full text-center text-2xl font-bold tracking-widest py-4 rounded-xl outline-none transition-all"
                style={{
                  background: "rgba(255,255,255,0.04)",
                  border: otpError
                    ? "1px solid rgba(239,68,68,0.50)"
                    : "1px solid rgba(255,255,255,0.12)",
                  color: "#FFFFFF",
                  letterSpacing: "0.4em",
                }}
              />
              {otpError && (
                <p className="text-xs mt-2 text-center" style={{ color: "#FCA5A5" }}>
                  Incorrect OTP. Try 123456 for the demo.
                </p>
              )}
            </div>

            <button
              onClick={handleVerifyOtp}
              disabled={otp.length !== 6}
              className="w-full py-3.5 rounded-xl font-bold text-sm transition-all duration-200"
              style={{
                background: otp.length === 6 ? "linear-gradient(135deg, #3B82F6, #2563EB)" : "rgba(255,255,255,0.05)",
                color: otp.length === 6 ? "#FFFFFF" : "rgba(255,255,255,0.20)",
                cursor: otp.length === 6 ? "pointer" : "not-allowed",
                boxShadow: otp.length === 6 ? "0 4px 20px rgba(59,130,246,0.30)" : "none",
              }}
            >
              🔐 Verify & Login
            </button>
          </div>
        )}

        {/* ── Step 3: Authenticating ── */}
        {step === "authenticating" && (
          <div className="animate-scale-in glass-card p-10 text-center space-y-5">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mx-auto animate-float"
              style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.25)" }}
            >
              ✅
            </div>
            <div>
              <p className="font-black text-xl" style={{ color: "#10B981", letterSpacing: "-0.02em" }}>
                Verified
              </p>
              <p className="text-sm mt-1" style={{ color: "rgba(255,255,255,0.40)" }}>
                Redirecting to your dashboard…
              </p>
            </div>
            <div className="overflow-hidden rounded-full" style={{ background: "rgba(255,255,255,0.05)" }}>
              <div className="tracing-beam" style={{ background: "linear-gradient(90deg, transparent, #10B981, #3B82F6, transparent)" }} />
            </div>
          </div>
        )}

        {/* Footer note */}
        {step === "landing" && (
          <p className="text-center text-xs mt-6 animate-fade-in" style={{ color: "rgba(255,255,255,0.15)" }}>
            न्यायसेतु · NyayaSetu · Bridge to Justice
          </p>
        )}
      </div>
    </main>
  );
}
