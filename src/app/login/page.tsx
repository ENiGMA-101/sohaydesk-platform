"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SohayLogo } from "@/components/SohayLogo";
import { useAuth } from "@/context/AuthContext";
import { Lock, Mail, ArrowRight, ShieldCheck, GraduationCap, Briefcase, Store } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { switchDemoRole, refreshUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Login failed");
      }

      await refreshUser();
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoClick = async (roleKey: string) => {
    await switchDemoRole(roleKey);
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <SohayLogo size="lg" className="justify-center" showTagline={true} />
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white pt-2">
            Welcome to SohayDesk
          </h1>
          <p className="text-xs text-slate-500">
            Sign in to collaborate on real problems and earn merit recognition.
          </p>
        </div>

        {/* 1-Click Role Logins for Fast Reviewer Evaluation */}
        <div className="bg-indigo-50/70 dark:bg-slate-900 rounded-2xl border border-indigo-100 dark:border-slate-800 p-4 space-y-2.5 shadow-xs">
          <span className="text-[11px] font-bold text-indigo-950 dark:text-indigo-300 uppercase tracking-wider block">
            ⚡ Quick 1-Click Demo Logins
          </span>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              type="button"
              onClick={() => handleDemoClick("student")}
              className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-500 text-left transition flex items-center gap-2"
            >
              <GraduationCap className="w-4 h-4 text-emerald-600 shrink-0" />
              <div className="truncate">
                <strong className="block text-[11px]">BUET Student</strong>
                <span className="text-[10px] text-slate-400">Team Nexus Lead</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleDemoClick("admin")}
              className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-500 text-left transition flex items-center gap-2"
            >
              <ShieldCheck className="w-4 h-4 text-amber-500 shrink-0" />
              <div className="truncate">
                <strong className="block text-[11px]">Administrator</strong>
                <span className="text-[10px] text-slate-400">Moderator Access</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleDemoClick("professional")}
              className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-500 text-left transition flex items-center gap-2"
            >
              <Briefcase className="w-4 h-4 text-purple-600 shrink-0" />
              <div className="truncate">
                <strong className="block text-[11px]">Professional</strong>
                <span className="text-[10px] text-slate-400">Dr. Sadia (AI Mentor)</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleDemoClick("general_user")}
              className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-500 text-left transition flex items-center gap-2"
            >
              <Store className="w-4 h-4 text-blue-600 shrink-0" />
              <div className="truncate">
                <strong className="block text-[11px]">Shop Owner</strong>
                <span className="text-[10px] text-slate-400">Dhanmondi Grocer</span>
              </div>
            </button>
          </div>
        </div>

        {/* Standard Email/Password Form */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@university.edu.bd"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>
              <p className="text-[10px] text-slate-400 mt-1">Default password for demo accounts: <strong>sohay123</strong></p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold flex items-center justify-center gap-2 shadow-xs transition disabled:opacity-50"
            >
              <span>{loading ? "Signing in..." : "Sign In"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-4 text-center border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500">
            Don't have an account?{" "}
            <Link href="/register" className="font-semibold text-indigo-600 hover:underline">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
