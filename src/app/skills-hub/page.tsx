"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/DashboardLayout";
import { RightSidebarWidgets } from "@/components/RightSidebarWidgets";
import { GraduationCap, Award, CheckCircle, Trophy, ExternalLink, ShieldCheck } from "lucide-react";

export default function SkillsHubPage() {
  const [programs, setPrograms] = useState<any[]>([]);
  const [myCertificates, setMyCertificates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [claimMsg, setClaimMsg] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/skills-hub");
      const data = await res.json();
      setPrograms(data.programs || []);
      setMyCertificates(data.myCertificates || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleClaim = async (programId: string) => {
    try {
      setClaimMsg("");
      const res = await fetch("/api/skills-hub", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ programId }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Claim failed");
      }

      setClaimMsg(data.message || "Certificate claimed!");
      await fetchData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <DashboardLayout rightSidebar={<RightSidebarWidgets />}>
      <div className="space-y-6">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs">
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-indigo-600" />
            Skill Development & Certified Credentials Hub
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Curated industry curricula in partnership with BUET CSE Club, BdOSN, and professional mentors.
          </p>
        </div>

        {claimMsg && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{claimMsg}</span>
          </div>
        )}

        {/* My Earned Certificates Strip */}
        {myCertificates.length > 0 && (
          <div className="bg-gradient-to-r from-amber-50 to-indigo-50 dark:from-slate-900 dark:to-slate-900 rounded-2xl border border-amber-200 dark:border-slate-800 p-5 shadow-xs space-y-3">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-500" />
              Your Verified Certificates on Profile ({myCertificates.length})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {myCertificates.map((cert) => (
                <div
                  key={cert.id}
                  className="p-3 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 shadow-2xs flex flex-col justify-between"
                >
                  <div>
                    <strong className="block text-slate-900 dark:text-white font-bold">{cert.title}</strong>
                    <span className="text-[11px] text-amber-600 block">{cert.provider}</span>
                  </div>
                  <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between font-mono text-[10px] text-slate-400">
                    <span>{cert.certificateCode}</span>
                    <span className="text-emerald-600 font-semibold flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" /> Verified
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Programs Grid */}
        {loading ? (
          <div className="py-20 text-center text-xs text-slate-400">Loading skill programs...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {programs.map((prog) => {
              const hasClaimed = myCertificates.some((c) => c.programId === prog.id);

              return (
                <div
                  key={prog.id}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between hover:border-slate-300 transition text-xs"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 font-bold text-[10px] uppercase">
                        {prog.category}
                      </span>
                      <span className="font-semibold text-emerald-600">{prog.fee}</span>
                    </div>

                    <h3 className="font-bold text-sm text-slate-900 dark:text-white">{prog.title}</h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Provided by: <strong>{prog.provider}</strong> • Duration: {prog.duration}
                    </p>

                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed mt-2.5">
                      {prog.description}
                    </p>

                    <div className="mt-3 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-[11px] text-slate-500">
                      <strong>Credential Awarded:</strong> {prog.certificateDetails}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-[11px] text-emerald-600 font-medium flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" /> Industry Endorsed
                    </span>

                    {hasClaimed ? (
                      <span className="px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-800 font-bold flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5" /> Enrolled & Certified
                      </span>
                    ) : (
                      <button
                        onClick={() => handleClaim(prog.id)}
                        className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition"
                      >
                        Enroll & Claim Credential
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
