"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, KeyRound, Lock, Mail } from "lucide-react";
import { SuperTimesLogo } from "@/components/SuperTimesLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"passcode" | "supabase">("passcode");
  const [storageMode, setStorageMode] = useState<"local" | "supabase">("local");
  const [passcode, setPasscode] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/auth/status")
      .then((r) => r.json())
      .then(
        (data: {
          authenticated?: boolean;
          storageMode?: "local" | "supabase";
        }) => {
          if (data.storageMode) setStorageMode(data.storageMode);
          if (data.authenticated) {
            router.replace("/admin");
          }
        }
      )
      .catch(() => {});
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "passcode"
            ? { mode: "passcode", passcode }
            : { mode: "supabase", email, password }
        ),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Authentication failed");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while logging in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-14 bg-gradient-to-br from-white via-[#F5FCFE] to-[#E6F8FC]">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-xl p-7 sm:p-9">
        <div className="flex items-center justify-between mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-500 hover:text-slate-950"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Shop
          </Link>
          <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#ECFAFD] text-[#0284A8] border border-cyan-200">
            {storageMode === "supabase"
              ? "Supabase Connected"
              : "Local Store Mode"}
          </span>
        </div>

        <div className="mb-3">
          <SuperTimesLogo size={48} showWordmark={true} />
          <h1 className="font-display text-2xl font-extrabold text-slate-950 mt-4">
            Admin Panel Sign In
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage Titan, Sonata &amp; Fastrack inventory and WhatsApp settings.
          </p>
        </div>

        {storageMode === "supabase" && (
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl mt-5">
            <button
              type="button"
              onClick={() => setMode("passcode")}
              className={`py-2.5 rounded-lg text-xs sm:text-sm font-bold transition-colors ${
                mode === "passcode"
                  ? "bg-white text-slate-950 shadow-xs"
                  : "text-slate-600"
              }`}
            >
              Admin Passcode
            </button>
            <button
              type="button"
              onClick={() => setMode("supabase")}
              className={`py-2.5 rounded-lg text-xs sm:text-sm font-bold transition-colors ${
                mode === "supabase"
                  ? "bg-white text-slate-950 shadow-xs"
                  : "text-slate-600"
              }`}
            >
              Supabase Auth
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === "passcode" ? (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                Admin Passcode
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter admin passcode"
                  className="w-full pl-10 pr-4 py-3 text-sm sm:text-base border border-slate-300 rounded-xl outline-none focus:border-[#00A8C6]"
                />
              </div>
              <p className="text-xs text-slate-400 mt-2">
                Default passcode:{" "}
                <code className="font-mono text-slate-600">supertimes2026</code>
              </p>
            </div>
          ) : (
            <>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  Admin Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="owner@supertimes.in"
                    className="w-full pl-10 pr-4 py-3 text-sm sm:text-base border border-slate-300 rounded-xl outline-none focus:border-[#00A8C6]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-3 text-sm sm:text-base border border-slate-300 rounded-xl outline-none focus:border-[#00A8C6]"
                  />
                </div>
              </div>
            </>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-sm font-semibold text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-full bg-[#00A8C6] hover:bg-[#0284A8] text-white font-brand text-sm font-bold uppercase tracking-wider shadow-md disabled:opacity-50 transition-colors"
          >
            {loading ? "Signing In..." : "Enter Admin Panel"}
          </button>
        </form>
      </div>
    </div>
  );
}
