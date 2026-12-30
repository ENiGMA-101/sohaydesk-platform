"use client";

import React, { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { RightSidebarWidgets } from "@/components/RightSidebarWidgets";
import { PostCard } from "@/components/PostCard";
import { useAuth } from "@/context/AuthContext";
import {
  Sparkles,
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
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchPosts = async () => {
    try {
      setLoading(true);
      let url = `/api/posts?status=approved`;
      if (activeTab !== "all") {
        url += `&category=${activeTab}`;
      }
      if (searchQuery.trim()) {
        url += `&q=${encodeURIComponent(searchQuery.trim())}`;
      }

      const res = await fetch(url);
      const data = await res.json();
      setPosts(data.posts || []);
    } catch (err) {
      console.error("Failed to load posts:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [activeTab]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchPosts();
  };

  return (
    <DashboardLayout rightSidebar={<RightSidebarWidgets />}>
      <div className="space-y-5">
        {/* Welcome Hero Banner */}
        <div className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-indigo-800 text-white rounded-2xl p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-indigo-500/50 text-[10px] font-bold uppercase tracking-wider">
                SohayDesk Hub
              </span>
              <span className="text-xs text-indigo-200">
                {language === "bn" ? "বাংলাদেশ প্ল্যাটফর্ম" : "Bangladesh Community Ecosystem"}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight">
              {language === "bn"
                ? `স্বাগতম, ${user?.fullName || "বন্ধু"}!`
                : `Welcome back, ${user?.fullName || "Friend"}!`}
            </h1>
            <p className="text-xs text-indigo-100 max-w-xl">
              Connect with students and professionals from BUET, DU, NSU, BRAC, SUST, and solve real community problems.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-indigo-900/50 backdrop-blur-xs px-3.5 py-2 rounded-xl border border-indigo-500/30 text-xs">
            <div>
              <div className="text-[10px] text-indigo-200 uppercase font-semibold">Your Rank</div>
              <div className="font-bold text-emerald-300">{user?.rank || "Newbie"}</div>
            </div>
            <div className="h-6 w-px bg-indigo-500/40 mx-1" />
            <div>
              <div className="text-[10px] text-indigo-200 uppercase font-semibold">Merit Coins</div>
              <div className="font-bold text-amber-300">{user?.meritCoins || 0}</div>
            </div>
          </div>
        </div>

        {/* Tab Controls & Search */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-2 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
          {/* Categories Tab Pill */}
          <div className="flex items-center gap-1 overflow-x-auto p-1 text-xs">
            <button
              onClick={() => setActiveTab("all")}
              className={`px-3 py-1.5 rounded-xl font-semibold transition whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === "all"
                  ? "bg-indigo-600 text-white shadow-2xs"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>All Feed</span>
            </button>

            <button
              onClick={() => setActiveTab("help")}
              className={`px-3 py-1.5 rounded-xl font-semibold transition whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === "help"
                  ? "bg-indigo-600 text-white shadow-2xs"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Help Requests</span>
            </button>

            <button
              onClick={() => setActiveTab("forum")}
              className={`px-3 py-1.5 rounded-xl font-semibold transition whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === "forum"
                  ? "bg-indigo-600 text-white shadow-2xs"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Forum</span>
            </button>

            <button
              onClick={() => setActiveTab("achievement")}
              className={`px-3 py-1.5 rounded-xl font-semibold transition whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === "achievement"
                  ? "bg-indigo-600 text-white shadow-2xs"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              <span>Achievements</span>
            </button>
          </div>

          {/* Quick Filter Search Form */}
          <form onSubmit={handleSearchSubmit} className="relative sm:w-64 px-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter feed by title or tag..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl bg-slate-100 dark:bg-slate-800 border-none text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
            />
          </form>
        </div>

        {/* Posts Stream */}
        <div className="space-y-4">
          {loading ? (
            <div className="py-20 text-center text-xs text-slate-400">Loading community feed...</div>
          ) : posts.length === 0 ? (
            <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs text-slate-400 space-y-2">
              <p>No posts found matching this category filter or search query.</p>
              <p className="text-[11px] text-slate-500">Be the first to create a help request or start a discussion!</p>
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
