"use client";

import { roleLabel, communityRoles } from "@/lib/roles";
import { Avatar } from "@/components/Avatar";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { campuses } from "@/data/bangladesh";
import { DashboardLayout } from "@/components/DashboardLayout";
import { useRecordList } from "@/hooks/useRecordList";
import { RecordLoadError } from "@/components/RecordLoadError";
import { RightSidebarWidgets } from "@/components/RightSidebarWidgets";
import {
  Users,
  Search,
  Filter,
  GraduationCap,
  MapPin,
  Coins,
  Flame,
  ArrowRight,
  Briefcase,
  ExternalLink,
} from "lucide-react";

export default function PeoplePage() {
  const [search,setSearch]=useState("");
  const [roleFilter,setRoleFilter]=useState("all");
  useEffect(()=>{const role=new URLSearchParams(window.location.search).get("role");if(role)setRoleFilter(role);},[]);
  const [appliedSearch,setAppliedSearch]=useState("");
  const query=new URLSearchParams();
  if (appliedSearch) query.set("q",appliedSearch);
  if(roleFilter!=="all")query.set("role",roleFilter);
  const [selectedUni,setSelectedUni]=useState("all");
  const [selectedAvailability,setSelectedAvailability]=useState("all");
  if(selectedUni!=="all")query.set("university",selectedUni);
  if(selectedAvailability!=="all")query.set("availability",selectedAvailability);
  const {records:people,loading,error:dataError,refresh:fetchPeople}=useRecordList("/api/users"+(query.size?"?"+query:""),"users");
  const submitSearch=()=>{const next=search.trim();if(next===appliedSearch) void fetchPeople();else setAppliedSearch(next);};

  return (
    <DashboardLayout rightSidebar={<RightSidebarWidgets />}>
      <div className="space-y-5">
        {dataError && <RecordLoadError message={dataError} retry={fetchPeople} showingPrevious={people.length>0}/>}
        {/* Header with Filters */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-600" />
              Discover Talent & Contributors
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Discover actual registered community profiles from Bangladesh. Affiliations and skills are self-reported unless marked verified.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2"><label htmlFor="role-filter" className="text-xs font-semibold">Community role</label><select id="role-filter" value={roleFilter} onChange={e=>setRoleFilter(e.target.value)} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"><option value="all">All members</option>{communityRoles.map(r=><option key={r} value={r}>{roleLabel(r)}</option>)}</select></div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && submitSearch()}
                placeholder="Search by name, skill, or role..."
                className="w-full pl-8 pr-3 py-2 text-xs rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <select
                value={selectedUni}
                onChange={(e) => setSelectedUni(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              >
                <option value="all">All Universities</option>
                {campuses.map(c=><option key={c.name} value={c.name}>{c.shortName} · {c.name}</option>)}
              </select>
            </div>

            <div>
              <select
                value={selectedAvailability}
                onChange={(e) => setSelectedAvailability(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              >
                <option value="all">Any Availability</option>
                <option value="available_for_work">Available for Work</option>
                <option value="available_for_team">Available for Team</option>
                <option value="available_for_volunteering">Available for Volunteering</option>
                <option value="busy">Busy</option>
              </select>
            </div>
          </div>
        </div>

        {/* People Grid */}
        {loading ? (
          <div className="py-20 text-center text-xs text-slate-400">Discovering contributors...</div>
        ) : dataError && people.length === 0 ? null : people.length === 0 ? (
          <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-400">
            No talent profiles found matching your filter criteria.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {people.map((person) => {
              const availLabels: Record<string, { label: string; color: string }> = {
                available_for_work: { label: "Available for Work", color: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" },
                available_for_team: { label: "Available for Team", color: "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300" },
                available_for_volunteering: { label: "Volunteering", color: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300" },
                busy: { label: "Busy", color: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300" },
              };
              const avail = availLabels[person.availability] || { label: "Member", color: "bg-slate-100 text-slate-600" };

              return (
                <div
                  key={person.id}
                  className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between hover:border-slate-300 transition"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <Avatar src={person.avatarUrl} name={person.fullName} className="w-12 h-12 rounded-full object-cover border border-slate-200" />
                        <div>
                          <Link
                            href={`/profile/${person.id}`}
                            className="font-semibold text-sm text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-300 transition"
                          >
                            {person.fullName}
                          </Link>
                          <p className="text-xs text-slate-500 truncate max-w-[200px]">
                            {person.headline || "Community Contributor"}
                          </p>
                          <span className="text-xs text-slate-400">
                            {person.university ? `${person.university.split(" ")[0]} • ` : ""}
                            {person.location}
                          </span>
                        </div>
                      </div>

                      <span className={`px-2 py-0.5 rounded text-xs font-semibold ${avail.color}`}>
                        {avail.label}
                      </span>
                    </div>

                    {/* Bio */}
                    {person.bio && (
                      <p className="mt-3 text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                        {person.bio}
                      </p>
                    )}

                    {/* Skills pills */}
                    {person.skills && person.skills.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1">
                        {person.skills.map((sk: any, i: number) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300"
                          >
                            {sk.skillName}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3 text-xs font-semibold">
                      <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
                        <Coins className="w-3.5 h-3.5" />
                        {person.meritCoins}
                      </span>
                      <span className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400">
                        <Flame className="w-3.5 h-3.5" />
                        {person.xp} XP
                      </span>
                      <span className="text-slate-400 font-normal">({person.rank})</span>
                    </div>

                    <Link
                      href={`/profile/${person.id}`}
                      className="px-3 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 font-semibold text-xs hover:bg-indigo-100 dark:hover:bg-indigo-900 transition flex items-center gap-1"
                    >
                      View Profile <ArrowRight className="w-3 h-3" />
                    </Link>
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
