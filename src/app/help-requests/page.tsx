"use client";

import React, { useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { RightSidebarWidgets } from "@/components/RightSidebarWidgets";
import { PostCard } from "@/components/PostCard";
import { useRecordList } from "@/hooks/useRecordList";
import { RecordLoadError } from "@/components/RecordLoadError";
import { HelpCircle, Filter, DollarSign, Users, MapPin, Search } from "lucide-react";

export default function HelpRequestsPage() {
  const [paidFilter, setPaidFilter] = useState<"all" | "paid" | "unpaid">("all");
  const [search,setSearch]=useState("");
  const [appliedSearch,setAppliedSearch]=useState("");
  const query = new URLSearchParams({category:"help",status:"approved"});
  if (paidFilter !== "all") query.set("paid_type",paidFilter);
  if (appliedSearch) query.set("q",appliedSearch);
  const {records:posts,loading,error:dataError,refresh:fetchHelpRequests}=useRecordList("/api/posts?"+query,"posts");
  const submitSearch=()=>{const next=search.trim(); if(next===appliedSearch) void fetchHelpRequests(); else setAppliedSearch(next);};

  return (
    <DashboardLayout rightSidebar={<RightSidebarWidgets />}>
      <div className="space-y-5">
        {dataError && <RecordLoadError message={dataError} retry={fetchHelpRequests} showingPrevious={posts.length>0}/>}
        {/* Header */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-indigo-600" />
                Explore Community Help Requests
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Real problems posted by local businesses, student clubs, and organizations across Bangladesh.
              </p>
            </div>

            {/* Paid / Volunteer Filter */}
            <div className="flex items-center gap-2 text-xs">
              <button
                onClick={() => setPaidFilter("all")}
                className={`px-3 py-1 rounded-lg font-semibold transition ${
                  paidFilter === "all"
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                }`}
              >
                All
              </button>
              <button
                onClick={() => setPaidFilter("paid")}
                className={`px-3 py-1 rounded-lg font-semibold transition ${
                  paidFilter === "paid"
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                }`}
              >
                Paid Work
              </button>
              <button
                onClick={() => setPaidFilter("unpaid")}
                className={`px-3 py-1 rounded-lg font-semibold transition ${
                  paidFilter === "unpaid"
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                }`}
              >
                Volunteer / Merit
              </button>
            </div>
          </div>

          {/* Keyword Search */}
          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && submitSearch()}
                placeholder="Search by required skill (e.g. Next.js, Figma), location (e.g. Dhanmondi, Sylhet) or problem..."
                className="w-full pl-9 pr-24 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
              />
              <button
                onClick={submitSearch}
                className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1 bg-indigo-600 text-white text-xs font-semibold rounded-lg hover:bg-indigo-700 transition"
              >
                Search
              </button>
            </div>
          </div>
        </div>

        {/* Requests List */}
        <div className="space-y-4">
          {loading ? (
            <div className="py-20 text-center text-xs text-slate-400">Loading help requests...</div>
          ) : dataError && posts.length === 0 ? null : posts.length === 0 ? (
            <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-400">
              No open help requests found matching your filter.
            </div>
          ) : (
            posts.map((post) => (
              <PostCard key={post.id} post={post} onPostUpdated={fetchHelpRequests} />
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
