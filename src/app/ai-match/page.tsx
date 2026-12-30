"use client";

import { Avatar } from "@/components/Avatar";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { DashboardLayout } from "@/components/DashboardLayout";
import { RightSidebarWidgets } from "@/components/RightSidebarWidgets";
import {
  SearchCheck,
  Search,
  Users,
  FileText,
  Brain,
  ArrowRight,
  CheckCircle,
  Flame,
  HelpCircle,
} from "lucide-react";

function AiMatchContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [matchError, setMatchError] = useState("");
  const [matchedOnce, setMatchedOnce] = useState(false);
  const [activeTab, setActiveTab] = useState<"search" | "team_match" | "cv_extract">("search");

  // Semantic Search state
  const [searchQuery, setSearchQuery] = useState(
    initialQuery
  );
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<any>(null);

  // Team Match state
  const [projectSkills, setProjectSkills] = useState("");
  const [matching, setMatching] = useState(false);
  const [recommendedMembers, setRecommendedMembers] = useState<any[]>([]);

  // CV Extract state
  const [cvText, setCvText] = useState(
    ""
  );
  const [extracting, setExtracting] = useState(false);
  const [extractedData, setExtractedData] = useState<any>(null);

  const executeSemanticSearch = async (qText?: string) => {
    const textToSearch = qText || searchQuery;
    if (!textToSearch.trim()) return;

    try {
      setSearching(true);
      setMatchError(""); setSearchResults(null);
      const res = await fetch("/api/ai/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "semantic_search", query: textToSearch }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Search unavailable");
      setSearchResults(data.results);
    } catch (err) {
      setMatchError(err instanceof Error ? err.message : "Unable to complete request.");
    } finally {
      setSearching(false);
    }
  };

  const executeTeamRecommendation = async () => {
    try {
      setMatching(true);
      setMatchError(""); setMatchedOnce(false); setRecommendedMembers([]);
      const skillsArr = projectSkills.split(",").map((s) => s.trim()).filter(Boolean);
      const res = await fetch("/api/ai/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "team_recommendation", projectSkills: skillsArr }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Matching unavailable");
      setMatchedOnce(true);
      setRecommendedMembers(data.recommendedMembers || []);
    } catch (err) {
      setMatchError(err instanceof Error ? err.message : "Unable to complete request.");
    } finally {
      setMatching(false);
    }
  };

  const executeCvExtraction = async () => {
    try {
      setExtracting(true);
      setMatchError(""); setExtractedData(null);
      const res = await fetch("/api/ai/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "extract_cv_skills", cvText }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Extraction unavailable");
      setExtractedData(data);
    } catch (err) {
      setMatchError(err instanceof Error ? err.message : "Unable to complete request.");
    } finally {
      setExtracting(false);
    }
  };

  useEffect(() => {
    if (initialQuery) {
      setSearchQuery(initialQuery);
      executeSemanticSearch(initialQuery);
    }
  }, [initialQuery]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-indigo-800 text-white rounded-xl p-6 space-y-2">
        <div className="inline-flex items-center gap-2 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs font-semibold">
          <Brain className="w-3.5 h-3.5" />
          <span>Match by project and skill</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-semibold">
          Skills and request matching
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
          Keyword-based matching in Bangla and English, using actual request and profile data. Results are relevance indicators, not verified competence or AI confidence.
        </p>
      </div>

      {matchError && <p role="alert" className="p-4 text-sm text-rose-700 dark:text-rose-300 border border-rose-200 rounded-lg">{matchError}</p>}
      {/* Mode Selector Tabs */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-1.5 grid grid-cols-3 gap-1 text-xs font-semibold">
        <button
          onClick={() => setActiveTab("search")}
          className={`py-2 px-3 rounded-lg transition flex items-center justify-center gap-2 ${
            activeTab === "search"
              ? "bg-indigo-600 text-white "
              : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          }`}
        >
          <Search className="w-3.5 h-3.5" />
          <span>Semantic Search</span>
        </button>

        <button
          onClick={() => setActiveTab("team_match")}
          className={`py-2 px-3 rounded-lg transition flex items-center justify-center gap-2 ${
            activeTab === "team_match"
              ? "bg-indigo-600 text-white "
              : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>Team recommendations</span>
        </button>

        <button
          onClick={() => setActiveTab("cv_extract")}
          className={`py-2 px-3 rounded-lg transition flex items-center justify-center gap-2 ${
            activeTab === "cv_extract"
              ? "bg-indigo-600 text-white "
              : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>CV skill extraction</span>
        </button>
      </div>

      {/* Tab 1: Semantic Search */}
      {activeTab === "search" && (
        <div className="space-y-5">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <label className="block text-xs font-semibold text-slate-900 dark:text-white">
              Enter Natural Language Query (English or বাংলা)
            </label>

            <div className="relative">
              <textarea
                rows={2}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="e.g. 'I need a student team to build a POS inventory system for my shop in Dhanmondi' or 'আমার দোকানের জন্য একটি সহজ ইনভেন্টরি সিস্টেম দরকার'..."
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-1 text-xs text-slate-400">
                <span>Suggested test queries:</span>
                <button
                  onClick={() => {
                    const q = "দোকান ইনভেন্টরি ও পিওএস সিস্টেম";
                    setSearchQuery(q);
                    executeSemanticSearch(q);
                  }}
                  className="text-indigo-600 hover:underline"
                >
                  দোকান ইনভেন্টরি
                </button>
                <span>•</span>
                <button
                  onClick={() => {
                    const q = "Bangla NLP and speech dataset researcher";
                    setSearchQuery(q);
                    executeSemanticSearch(q);
                  }}
                  className="text-indigo-600 hover:underline"
                >
                  Bangla NLP
                </button>
              </div>

              <button
                onClick={() => executeSemanticSearch()}
                disabled={searching}
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs flex items-center gap-2 transition"
              >
                <SearchCheck className="w-3.5 h-3.5" />
                {searching ? "Searching..." : "Find matches"}
              </button>
            </div>
          </div>

          {/* Results Grid */}
          {searchResults && (
            <div className="space-y-4">
              {searchResults.posts?.length===0 && searchResults.teams?.length===0 && searchResults.people?.length===0 && <p className="text-sm text-slate-500">No matching community records found.</p>}
              {searchResults.people?.length>0 && <div className="p-4 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 space-y-3"><h2 className="font-semibold">Matching profiles</h2>{searchResults.people.map((u:any)=><Link key={u.id} href={`/profile/${u.id}`} className="flex items-center gap-3 text-sm"><Avatar name={u.fullName} src={u.avatarUrl}/><span>{u.fullName}<span className="block text-xs text-slate-500">{u.university||u.headline}</span></span></Link>)}</div>}
              {/* Matched Help Posts */}
              {searchResults.posts?.length > 0 && (
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
                  <h2 className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                    <HelpCircle className="w-4 h-4 text-indigo-600" />
                    Matching community posts ({searchResults.posts.length})
                  </h2>
                  <div className="space-y-2">
                    {searchResults.posts.map((p: any) => (
                      <div
                        key={p.id}
                        className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs"
                      >
                        <div>
                          <strong className="text-slate-900 dark:text-white text-sm block">{p.title}</strong>
                          <p className="text-slate-500 text-xs mt-0.5 line-clamp-1">{p.description}</p>
                          <span className="text-xs text-emerald-600 font-semibold mt-1 inline-block">
                            Relevance points: {p.matchScore}
                          </span>
                        </div>
                        <Link
                          href="/help-requests"
                          className="px-3 py-1 rounded-lg bg-indigo-600 text-white font-semibold text-xs hover:bg-indigo-700 shrink-0"
                        >
                          Inspect
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Matched Teams */}
              {searchResults.teams?.length > 0 && (
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
                  <h2 className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                    <Users className="w-4 h-4 text-emerald-600" />
                    Matching teams ({searchResults.teams.length})
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    {searchResults.teams.map((t: any) => (
                      <div
                        key={t.id}
                        className="p-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40"
                      >
                        <strong className="text-slate-900 dark:text-white block">{t.name}</strong>
                        <span className="text-indigo-600 font-semibold text-xs">{t.specialization}</span>
                        <p className="text-slate-500 text-xs mt-1 line-clamp-2">{t.description}</p>
                        <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
                          <span className="text-xs text-emerald-600 font-semibold">
                            Relevance points: {t.matchScore}
                          </span>
                          <Link href={`/teams/${t.id}`} className="text-indigo-600 hover:underline font-semibold">
                            View Team →
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Intelligent Team Recommendation */}
      {activeTab === "team_match" && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 text-xs">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Assemble Balanced Multidisciplinary Team
            </h2>
            <p className="text-slate-500 mt-0.5">
              Recommend compatible university contributors with complementary skillsets (e.g. BUET Backend + DU UI/UX + NSU Business).
            </p>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Project Skills & Required Disciplines
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={projectSkills}
                onChange={(e) => setProjectSkills(e.target.value)}
                className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
              />
              <button
                onClick={executeTeamRecommendation}
                disabled={matching || !projectSkills.trim()}
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
              >
                {matching ? "Analyzing..." : "Find Members"}
              </button>
            </div>
          </div>

          {matchedOnce && recommendedMembers.length===0 && <p className="text-sm text-slate-500">No available members have listed these skills yet.</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {recommendedMembers.map((mem) => (
              <div
                key={mem.id}
                className="p-4 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-3">
                  <Avatar src={mem.avatarUrl} name={mem.fullName} className="w-10 h-10 rounded-full object-cover" />
                  <div>
                    <strong className="font-semibold text-slate-900 dark:text-white">{mem.fullName}</strong>
                    <p className="text-indigo-600 font-semibold text-xs">{mem.headline || "Specialist"}</p>
                    <span className="text-xs text-slate-400">Matched profile skills: {mem.matchedSkills?.join(", ")}</span>
                  </div>
                </div>

                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-xs font-semibold">
                  {mem.matchedCount}/{mem.requestedCount} skills
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: CV skill extraction */}
      {activeTab === "cv_extract" && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 text-xs">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              CV skill extraction
            </h2>
            <p className="text-slate-500 mt-0.5">
              Paste your own CV text to identify listed skill names. No assessment or verification is performed.
            </p>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Paste CV Plain Text or PDF Extract
            </label>
            <textarea
              rows={4}
              value={cvText}
              onChange={(e) => setCvText(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
            />
          </div>

          <button
            onClick={executeCvExtraction}
            disabled={extracting || !cvText.trim()}
            className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold flex items-center gap-2"
          >
            <SearchCheck className="w-4 h-4" />
            {extracting ? "Extracting..." : "Find mentioned skills"}
          </button>

          {extractedData && (
            <div className="p-4 rounded-lg bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/40 space-y-3">
              <strong className="text-emerald-900 dark:text-emerald-300 text-sm block font-semibold">
                Skills mentioned in the supplied text ({extractedData.extractedSkills?.length || 0}):
              </strong>

              <div className="flex flex-wrap gap-2">
                {extractedData.extractedSkills.map((sk: string, i: number) => (
                  <span
                    key={i}
                    className="px-2 py-1 rounded-lg bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200 font-semibold"
                  >
                    {sk}
                  </span>
                ))}
              </div>

              <div className="pt-2 border-t border-emerald-100 dark:border-emerald-900 text-slate-600 dark:text-slate-400 space-y-1">
                <p>{extractedData.method}</p>              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function AiMatchPage() {
  return (
    <DashboardLayout rightSidebar={<RightSidebarWidgets />}>
      <Suspense fallback={<div className="p-12 text-center text-xs text-slate-400">Loading AI Assistant...</div>}>
        <AiMatchContent />
      </Suspense>
    </DashboardLayout>
  );
}
