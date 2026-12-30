"use client";

import React, { useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { RightSidebarWidgets } from "@/components/RightSidebarWidgets";
import { PostCard } from "@/components/PostCard";
import { useRecordList } from "@/hooks/useRecordList";
import { RecordLoadError } from "@/components/RecordLoadError";
import { Award, CheckCircle, Search } from "lucide-react";

export default function AchievementsPage() {
  const query = new URLSearchParams({category:"achievement",status:"approved"});
  const {records:posts,loading,error:dataError,refresh:fetchAchievements}=useRecordList("/api/posts?"+query,"posts");

  return (
    <DashboardLayout rightSidebar={<RightSidebarWidgets />}>
      <div className="space-y-5">
        {dataError && <RecordLoadError message={dataError} retry={fetchAchievements} showingPrevious={posts.length>0}/>}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5">
          <h1 className="text-xl font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-emerald-600" />
            Verified Community Achievements
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Celebrate national hackathon championships, open-source dataset releases, and verified student contributions.
          </p>
        </div>

        <div className="space-y-4">
          {loading ? (
            <div className="py-20 text-center text-xs text-slate-400">Loading achievements...</div>
          ) : dataError && posts.length === 0 ? null : posts.length === 0 ? (
            <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-400">
              No achievement posts available yet.
            </div>
          ) : (
            posts.map((post) => (
              <PostCard key={post.id} post={post} onPostUpdated={fetchAchievements} />
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
