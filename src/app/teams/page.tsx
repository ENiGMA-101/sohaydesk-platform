"use client";

import { Avatar } from "@/components/Avatar";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/DashboardLayout";
import { useRecordList } from "@/hooks/useRecordList";
import { RecordLoadError } from "@/components/RecordLoadError";
import { RightSidebarWidgets } from "@/components/RightSidebarWidgets";
import { UsersRound, UserPlus, Flame, Search, ArrowRight, ShieldCheck } from "lucide-react";

export default function TeamsPage() {
  const [search,setSearch]=useState("");
  const [appliedSearch,setAppliedSearch]=useState("");
  const query=new URLSearchParams();
  if (appliedSearch) query.set("q",appliedSearch);
  const {records:teams,loading,error:dataError,refresh:fetchTeams}=useRecordList("/api/teams"+(query.size?"?"+query:""),"teams");
  const submitSearch=()=>{const next=search.trim();if(next===appliedSearch) void fetchTeams();else setAppliedSearch(next);};

  return (
    <DashboardLayout rightSidebar={<RightSidebarWidgets />}>
      <div className="space-y-5">
        {dataError && <RecordLoadError message={dataError} retry={fetchTeams} showingPrevious={teams.length>0}/>}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <UsersRound className="w-5 h-5 text-emerald-600" />
              Cross-University Innovation Teams
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Multidisciplinary teams combining engineering, product design, and business strategy across universities in Bangladesh.
            </p>
          </div>

          <Link
            href="/teams/create"
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs flex items-center gap-2 transition"
          >
            <UserPlus className="w-4 h-4" />
            <span>Create Team</span>
          </Link>
        </div>

        {/* Search Bar */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-3">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submitSearch()}
              placeholder="Search by team name, specialization, or skills (e.g. Next.js, NLP, AgTech)..."
              className="w-full pl-9 pr-24 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
            />
            <button
              onClick={submitSearch}
              className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1 bg-indigo-600 text-white text-xs font-semibold rounded-lg hover:bg-indigo-700"
            >
              Search
            </button>
          </div>
        </div>

        {/* Team Cards Grid */}
        {loading ? (
          <div className="py-20 text-center text-xs text-slate-400">Loading cross-university teams...</div>
        ) : dataError && teams.length === 0 ? null : teams.length === 0 ? (
          <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-400">
            No teams found matching your search.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {teams.map((team) => (
              <div
                key={team.id}
                className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between hover:border-slate-300 transition"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-3">
                      <Avatar src={team.logoUrl} name={team.name} className="w-12 h-12 rounded-lg object-cover border border-slate-200" />
                      <div>
                        <Link
                          href={`/teams/${team.id}`}
                          className="font-semibold text-sm text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-300 transition"
                        >
                          {team.name}
                        </Link>
                        <p className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold truncate max-w-[200px]">
                          {team.specialization}
                        </p>
                      </div>
                    </div>

                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 font-semibold text-xs flex items-center gap-1">
                      <Flame className="w-3 h-3" /> {team.reputationScore} Rep
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-3 line-clamp-2">
                    {team.description}
                  </p>

                  {/* Members list */}
                  <div className="mb-3">
                    <span className="text-xs font-semibold text-slate-400 block mb-1">
                      Team Members ({team.members?.length ?? 0}/{team.maxMembers}):
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {(team.members || []).map((m: any, i: number) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs"
                        >
                          {m.fullName} ({m.university?.split(" ")[0] || "Student"})
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-400 text-xs">Leader: {team.leaderName}</span>
                  <Link
                    href={`/teams/${team.id}`}
                    className="px-3 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 font-semibold text-xs hover:bg-indigo-100 dark:hover:bg-indigo-900 transition flex items-center gap-1"
                  >
                    View Team <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
