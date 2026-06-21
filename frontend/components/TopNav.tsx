"use client";

import Link from "next/link";
import { useUser } from "@/hooks/useUser";
import { useRouter } from "next/navigation";

export default function TopNav() {
  const { user, logout, isLoading } = useUser();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  return (
    <nav className="flex items-center justify-between px-6 py-5 max-w-6xl mx-auto w-full">
      <Link href="/" className="flex items-center gap-2.5 hover:opacity-80 transition-opacity">
        <span className="text-2xl">⚖️</span>
        <span className="font-black text-xl tracking-tight" style={{ letterSpacing: "-0.03em" }}>
          <span className="gradient-text-white">Nyaya</span>
          <span className="gradient-text-gold">Setu</span>
        </span>
      </Link>
      <div className="flex items-center gap-4">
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

        {/* User Actions */}
        {!isLoading && (
          <div className="flex items-center gap-3 ml-4 pl-4 border-l border-white/10">
            {user ? (
              <>
                <Link href="/dashboard" className="text-sm font-medium text-white/80 hover:text-white transition-colors">
                  Dashboard
                </Link>
                <div className="w-8 h-8 rounded-full bg-blue-500/20 border border-blue-500/40 flex items-center justify-center text-blue-400 font-bold text-xs" title={user.name}>
                  {user.name.charAt(0)}
                </div>
                <button onClick={handleLogout} className="text-xs text-white/40 hover:text-white/80 transition-colors">
                  Log out
                </button>
              </>
            ) : (
              <Link href="/login" className="px-4 py-1.5 rounded-md text-sm font-bold bg-white/10 hover:bg-white/20 transition-colors border border-white/10">
                Log in via DigiLocker
              </Link>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
