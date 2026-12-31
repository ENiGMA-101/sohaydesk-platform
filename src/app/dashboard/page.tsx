"use client";

import React, { useState } from "react";
import { roleLabel,canReviewRoles,canModeratePosts,canReviewEvents } from "@/lib/roles";
import { DashboardLayout } from "@/components/DashboardLayout";
import { RightSidebarWidgets } from "@/components/RightSidebarWidgets";
import { PostCard } from "@/components/PostCard";
import { useRecordList } from "@/hooks/useRecordList";
import { RecordLoadError } from "@/components/RecordLoadError";
import { useAuth } from "@/context/AuthContext";
import {
  RefreshCw,
  HelpCircle,
  MessageSquare,
  Award,
  Layers,
  Filter,
  Search,
  PlusCircle,
  Flame,
} from "lucide-react";

export default function DashboardPage() {
  const { user, language } = useAuth();
  const [activeTab, setActiveTab] = useState<"all" | "help" | "forum" | "achievement">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [appliedSearch,setAppliedSearch] = useState("");
  const query = new URLSearchParams({status:"approved"});
  if (activeTab !== "all") query.set("category",activeTab);
  if (appliedSearch) query.set("q",appliedSearch);
  const { records:posts, loading, error:dataError, refresh:fetchPosts } = useRecordList("/api/posts?"+query,"posts");

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next = searchQuery.trim();
    if (next === appliedSearch) void fetchPosts();
    else setAppliedSearch(next);
  };

  return (
    <DashboardLayout rightSidebar={<RightSidebarWidgets />}>
      <div className="space-y-6">
        {dataError && <RecordLoadError message={dataError} retry={fetchPosts} showingPrevious={posts.length>0}/>}
        <header className="flex flex-wrap items-start justify-between gap-4 py-2">
          <div>
            <h1 className="text-3xl font-medium text-slate-900 dark:text-white">{language === "bn" ? "কমিউনিটি ফিড" : "Community feed"}</h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{language === "bn" ? "সহায়তা, আলোচনা ও অর্জন দেখুন" : "Find help requests, discussions and achievements across campuses."}</p>
          </div>
          <div className="flex items-center gap-4 border-l border-slate-200 dark:border-slate-800 pl-4">
            <div>
              <p className="text-xs text-slate-500">{language === "bn" ? "র‍্যাঙ্ক" : "Merit level"}</p>
              <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">{user?.rank || "Sign in to view"}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Merit coins</p>
              <p className="mt-1 text-lg font-medium tabular-nums text-indigo-700 dark:text-indigo-300">{user?.meritCoins ?? "—"}</p>
            </div>
          </div>
        </header>

        {user&&<section className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs text-slate-500 dark:text-slate-400">Active access</p><strong>{roleLabel(user.role)}</strong></div><div className="flex flex-wrap gap-3 text-sm font-medium"><a href="/account/role" className="text-indigo-700 dark:text-indigo-300 hover:underline">Role & verification</a>{canReviewRoles(user.role)&&<a href="/access-management" className="text-indigo-700 dark:text-indigo-300 hover:underline">Review applications</a>}{canModeratePosts(user.role)&&<a href="/moderation" className="text-indigo-700 dark:text-indigo-300 hover:underline">Post moderation</a>}{canReviewEvents(user.role)&&<a href="/admin/event-sync" className="text-indigo-700 dark:text-indigo-300 hover:underline">Event review</a>}{user.role==="admin"&&<a href="/admin" className="text-indigo-700 dark:text-indigo-300 hover:underline">Admin dashboard</a>}</div></section>}
        {/* Tab Controls & Search */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
          {/* Categories Tab Pill */}
          <div className="flex items-center gap-1 overflow-x-auto p-1 text-xs">
            <button
              onClick={() => setActiveTab("all")}
              className={`px-3 py-1 rounded-lg font-semibold transition whitespace-nowrap flex items-center gap-2 ${
                activeTab === "all"
                  ? "bg-indigo-600 text-white "
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>All posts</span>
            </button>

            <button
              onClick={() => setActiveTab("help")}
              className={`px-3 py-1 rounded-lg font-semibold transition whitespace-nowrap flex items-center gap-2 ${
                activeTab === "help"
                  ? "bg-indigo-600 text-white "
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Help Requests</span>
            </button>

            <button
              onClick={() => setActiveTab("forum")}
              className={`px-3 py-1 rounded-lg font-semibold transition whitespace-nowrap flex items-center gap-2 ${
                activeTab === "forum"
                  ? "bg-indigo-600 text-white "
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Forum</span>
            </button>

            <button
              onClick={() => setActiveTab("achievement")}
              className={`px-3 py-1 rounded-lg font-semibold transition whitespace-nowrap flex items-center gap-2 ${
                activeTab === "achievement"
                  ? "bg-indigo-600 text-white "
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              <span>Achievements</span>
            </button>
          </div>

          <button type="button" onClick={fetchPosts} disabled={loading} className="inline-flex shrink-0 items-center justify-center gap-1.5 px-3 py-2 text-xs rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50"><RefreshCw className={`h-3.5 w-3.5 ${loading?"animate-spin":""}`}/>Refresh</button>
          {/* Quick Filter Search Form */}
          <form onSubmit={handleSearchSubmit} className="relative sm:w-64 px-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter feed"
              className="w-full pl-8 pr-3 py-1 text-xs rounded-lg bg-slate-100 dark:bg-slate-800 border-none text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
            />
          </form>
        </div>

        {/* Posts Stream */}
        <div className="space-y-4">
          {loading ? (
            <div className="py-20 text-center text-xs text-slate-400">Loading community feed...</div>
          ) : dataError && posts.length === 0 ? null : posts.length === 0 ? (
            <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-400 space-y-2">
              <p>{appliedSearch || activeTab !== "all" ? "No posts match this filter." : "No approved community posts yet."}</p>
              <p className="text-xs text-slate-500">Sign in to submit a help request or discussion. New posts appear after approval.</p>
            </div>
          ) : (
            posts.map((post) => (
              <PostCard key={post.id} post={post} onPostUpdated={fetchPosts} />
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
