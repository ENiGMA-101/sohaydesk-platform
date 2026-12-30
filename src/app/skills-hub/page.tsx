"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { LearningResourceCards } from "@/components/BangladeshDirectory";
import { DashboardLayout } from "@/components/DashboardLayout";
import { RecordLoadError } from "@/components/RecordLoadError";
import { RightSidebarWidgets } from "@/components/RightSidebarWidgets";
import { GraduationCap, Award, CheckCircle, Trophy, ExternalLink, ShieldCheck } from "lucide-react";

export default function SkillsHubPage() {
  const [programs, setPrograms] = useState<any[]>([]);
  const [myCertificates, setMyCertificates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dataError,setDataError] = useState("");
  const [claimMsg, setClaimMsg] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);setDataError("");
      const res = await fetch("/api/skills-hub",{cache:"no-store"});
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not load platform records");
      setPrograms(data.programs || []);
      setMyCertificates(data.myCertificates || []);
    } catch (err) {
      setDataError(err instanceof Error ? err.message : "Learning records unavailable.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <DashboardLayout rightSidebar={<RightSidebarWidgets />}>
      <div className="space-y-6">
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5">
          <h1 className="text-xl font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-indigo-600" />
            Skill Development & Certified Credentials Hub
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Explore genuine learning opportunities in Bangladesh. Credentials must come from the issuing provider.
          </p>
        </div>

        <LearningResourceCards />
        {dataError && <RecordLoadError message={dataError} retry={fetchData} showingPrevious={programs.length>0}/>}
        {claimMsg && (
          <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{claimMsg}</span>
          </div>
        )}

        {/* My Earned Certificates Strip */}
        {myCertificates.length > 0 && (
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-amber-200 dark:border-slate-800 p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-500" />
              Your recorded certificates ({myCertificates.length})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {myCertificates.map((cert) => (
                <div
                  key={cert.id}
                  className="p-3 rounded-lg bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex flex-col justify-between"
                >
                  <div>
                    <strong className="block text-slate-900 dark:text-white font-semibold">{cert.title}</strong>
                    <span className="text-xs text-amber-600 block">{cert.provider}</span>
                  </div>
                  <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between font-mono text-xs text-slate-400">
                    <span>{cert.certificateCode}</span>
                    <span className="text-emerald-600 font-semibold flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" /> {cert.isVerified ? "Verified" : "Unverified"}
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
            <h2 className="col-span-full text-lg font-medium">Platform-listed programs</h2>{!dataError && programs.length===0 && <p className="col-span-full text-sm text-slate-500">No platform-listed programs yet. Explore the official resources above.</p>}
            {programs.map((prog) => {
              const hasClaimed = myCertificates.some((c) => c.programId === prog.id);

              return (
                <div
                  key={prog.id}
                  className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between hover:border-slate-300 transition text-xs"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 font-semibold text-xs">
                        {prog.category}
                      </span>
                      <span className="font-semibold text-emerald-600">{prog.fee}</span>
                    </div>

                    <h3 className="font-semibold text-sm text-slate-900 dark:text-white">{prog.title}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Provided by: <strong>{prog.provider}</strong> • Duration: {prog.duration}
                    </p>

                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed mt-2.5">
                      {prog.description}
                    </p>

                    <div className="mt-3 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-xs text-slate-500">
                      <strong>Credential Awarded:</strong> {prog.certificateDetails}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-xs text-emerald-600 font-medium flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" /> {prog.isVerified ? "Platform reviewed" : "Not verified"}
                    </span>

                    {hasClaimed ? (
                      <span className="px-3 py-1 rounded-lg bg-emerald-100 text-emerald-800 font-semibold flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5" /> Record on profile
                      </span>
                    ) : (
                      prog.enrollmentLink ? <a href={prog.enrollmentLink} target="_blank" rel="noreferrer" className="px-3 py-2 rounded-lg bg-indigo-600 text-white font-medium">Provider website</a> : <span className="text-xs text-slate-500">Ask the provider</span>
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
