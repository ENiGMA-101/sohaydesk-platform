"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { DashboardLayout } from "@/components/DashboardLayout";
import { RightSidebarWidgets } from "@/components/RightSidebarWidgets";
import {
  Sparkles,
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

  const [activeTab, setActiveTab] = useState<"search" | "team_match" | "cv_extract">("search");

  // Semantic Search state
  const [searchQuery, setSearchQuery] = useState(
    initialQuery || "I need someone to build a simple inventory management system for my local shop in Dhanmondi."
  );
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<any>(null);

  // Team Match state
  const [projectSkills, setProjectSkills] = useState("Next.js, PostgreSQL, UI/UX Design, Business Analysis");
  const [matching, setMatching] = useState(false);
  const [recommendedMembers, setRecommendedMembers] = useState<any[]>([]);

  // CV Extract state
  const [cvText, setCvText] = useState(
    "Experienced in Next.js 16, React, Node.js, PostgreSQL, Tailwind CSS, System Architecture, Docker, and UI/UX Design with Figma. Former BUET Hackathon 2nd Runner Up."
  );
  const [extracting, setExtracting] = useState(false);
  const [extractedData, setExtractedData] = useState<any>(null);

  const executeSemanticSearch = async (qText?: string) => {
    const textToSearch = qText || searchQuery;
    if (!textToSearch.trim()) return;

    try {
      setSearching(true);
      const res = await fetch("/api/ai/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "semantic_search", query: textToSearch }),
      });
      const data = await res.json();
      setSearchResults(data.results);
    } catch (err) {
      console.error(err);
    } finally {
      setSearching(false);
    }
  };

  const executeTeamRecommendation = async () => {
    try {
      setMatching(true);
      const skillsArr = projectSkills.split(",").map((s) => s.trim()).filter(Boolean);
      const res = await fetch("/api/ai/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "team_recommendation", projectSkills: skillsArr }),
      });
      const data = await res.json();
      setRecommendedMembers(data.recommendedMembers || []);
    } catch (err) {
      console.error(err);
    } finally {
      setMatching(false);
    }
  };

  const executeCvExtraction = async () => {
    try {
      setExtracting(true);
      const res = await fetch("/api/ai/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "extract_cv_skills", cvText }),
      });
      const data = await res.json();
      setExtractedData(data);
    } catch (err) {
      console.error(err);
    } finally {
      setExtracting(false);
    }
  };

  useEffect(() => {
    if (initialQuery) {
      setSearchQuery(initialQuery);
      executeSemanticSearch(initialQuery);
    } else {
      executeSemanticSearch();
    }
    executeTeamRecommendation();
  }, [initialQuery]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-700 via-indigo-600 to-indigo-800 text-white rounded-2xl p-6 shadow-sm space-y-2">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-500/40 text-emerald-300 text-[11px] font-bold">
          <Brain className="w-3.5 h-3.5" />
          <span>Practical Intelligence for Bangladesh</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-black">
          AI Community Matcher & Semantic Engine
        </h1>
        <p className="text-xs text-indigo-100 max-w-2xl leading-relaxed">
          Multilingual semantic understanding in Bangla and English. Match problems with multidisciplinary university squads, extract verified skills, and assemble balanced project teams.
        </p>
      </div>

      {/* Mode Selector Tabs */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-1.5 shadow-xs grid grid-cols-3 gap-1 text-xs font-semibold">
        <button
          onClick={() => setActiveTab("search")}
          className={`py-2 px-3 rounded-xl transition flex items-center justify-center gap-1.5 ${
            activeTab === "search"
              ? "bg-indigo-600 text-white shadow-2xs"
              : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          }`}
        >
          <Search className="w-3.5 h-3.5" />
          <span>Semantic Search</span>
        </button>

        <button
          onClick={() => setActiveTab("team_match")}
          className={`py-2 px-3 rounded-xl transition flex items-center justify-center gap-1.5 ${
            activeTab === "team_match"
              ? "bg-indigo-600 text-white shadow-2xs"
              : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>Squad Recommender</span>
        </button>

        <button
          onClick={() => setActiveTab("cv_extract")}
          className={`py-2 px-3 rounded-xl transition flex items-center justify-center gap-1.5 ${
            activeTab === "cv_extract"
              ? "bg-indigo-600 text-white shadow-2xs"
              : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>CV Skill Extractor</span>
        </button>
      </div>

      {/* Tab 1: Semantic Search */}
      {activeTab === "search" && (
        <div className="space-y-5">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-3">
            <label className="block text-xs font-bold text-slate-900 dark:text-white">
              Enter Natural Language Query (English or বাংলা)
            </label>

            <div className="relative">
              <textarea
                rows={2}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="e.g. 'I need a student team to build a POS inventory system for my shop in Dhanmondi' or 'আমার দোকানের জন্য একটি সহজ ইনভেন্টরি সিস্টেম দরকার'..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-1 text-[11px] text-slate-400">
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
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-xs transition"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {searching ? "Searching meaning..." : "Semantic Match"}
              </button>
            </div>
          </div>

          {/* Results Grid */}
          {searchResults && (
            <div className="space-y-4">
              {/* Matched Help Posts */}
              {searchResults.posts?.length > 0 && (
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-3">
                  <h2 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4 text-indigo-600" />
                    Semantically Relevant Help Requests ({searchResults.posts.length})
                  </h2>
                  <div className="space-y-2">
                    {searchResults.posts.map((p: any) => (
                      <div
                        key={p.id}
                        className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs"
                      >
                        <div>
                          <strong className="text-slate-900 dark:text-white text-sm block">{p.title}</strong>
                          <p className="text-slate-500 text-[11px] mt-0.5 line-clamp-1">{p.description}</p>
                          <span className="text-[10px] text-emerald-600 font-semibold mt-1 inline-block">
                            Match Confidence Score: {p.matchScore * 10}%
                          </span>
                        </div>
                        <Link
                          href="/help-requests"
                          className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white font-semibold text-xs hover:bg-indigo-700 shrink-0"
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
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-3">
                  <h2 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-emerald-600" />
                    Compatible Cross-University Teams ({searchResults.teams.length})
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    {searchResults.teams.map((t: any) => (
                      <div
                        key={t.id}
                        className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40"
                      >
                        <strong className="text-slate-900 dark:text-white block">{t.name}</strong>
                        <span className="text-indigo-600 font-semibold text-[11px]">{t.specialization}</span>
                        <p className="text-slate-500 text-[11px] mt-1 line-clamp-2">{t.description}</p>
                        <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
                          <span className="text-[10px] text-emerald-600 font-bold">
                            Semantic Score: {t.matchScore * 12}%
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
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4 text-xs">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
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
                className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
              />
              <button
                onClick={executeTeamRecommendation}
                disabled={matching}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
              >
                {matching ? "Analyzing..." : "Find Members"}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {recommendedMembers.map((mem) => (
              <div
                key={mem.id}
                className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={mem.avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100"}
                    alt=""
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <div>
                    <strong className="font-bold text-slate-900 dark:text-white">{mem.fullName}</strong>
                    <p className="text-indigo-600 font-semibold text-[11px]">{mem.headline || "Specialist"}</p>
                    <span className="text-[10px] text-slate-400">{mem.complementaryReason}</span>
                  </div>
                </div>

                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                  {mem.compatibilityScore}% Match
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: CV Skill Extractor */}
      {activeTab === "cv_extract" && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4 text-xs">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              CV Skill Extraction & Profile Optimization
            </h2>
            <p className="text-slate-500 mt-0.5">
              Section 15: With user consent, extract relevant skills from PDF CV text and suggest profile enhancements.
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
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
            />
          </div>

          <button
            onClick={executeCvExtraction}
            disabled={extracting}
            className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4" />
            {extracting ? "Extracting..." : "Analyze CV & Extract Verified Skills"}
          </button>

          {extractedData && (
            <div className="p-4 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/40 space-y-3">
              <strong className="text-emerald-900 dark:text-emerald-300 text-sm block font-bold">
                Extracted Skills & Competencies ({extractedData.extractedSkills?.length || 0}):
              </strong>

              <div className="flex flex-wrap gap-1.5">
                {extractedData.extractedSkills.map((sk: string, i: number) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200 font-semibold"
                  >
                    {sk}
                  </span>
                ))}
              </div>

              <div className="pt-2 border-t border-emerald-100 dark:border-emerald-900 text-slate-600 dark:text-slate-400 space-y-1">
                <p>Readability Score: <strong>{extractedData.analysis.readabilityScore}/100</strong></p>
                <p>Suggested Headline: <strong>{extractedData.analysis.suggestedHeadline}</strong></p>
              </div>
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
