"use client";

import { Avatar } from "@/components/Avatar";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/DashboardLayout";
import { RecordLoadError } from "@/components/RecordLoadError";
import { RightSidebarWidgets } from "@/components/RightSidebarWidgets";
import { Trophy, Coins, Flame, Medal, Award, ArrowUpRight } from "lucide-react";

export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [tiers, setTiers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dataError,setDataError]=useState("");

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);setDataError("");
      const res = await fetch("/api/leaderboard",{cache:"no-store"});
      const data = await res.json();
      if(!res.ok) throw new Error(data.error || "Leaderboard unavailable.");
      setLeaderboard(data.leaderboard || []);
      setTiers(data.tiers || []);
    } catch (err) {
      setDataError(err instanceof Error ? err.message : "Leaderboard unavailable.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  return (
    <DashboardLayout rightSidebar={<RightSidebarWidgets />}>
      <div className="space-y-6">
        {dataError && <RecordLoadError message={dataError} retry={fetchLeaderboard} showingPrevious={leaderboard.length>0}/>}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5">
          <h1 className="text-xl font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" />
            National Contributor Leaderboard
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Recognizing verified community problem solvers across public & private universities in Bangladesh.
          </p>
        </div>

        {/* Tier Badges Overview */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4">
          <span className="text-xs font-semibold text-slate-400 block mb-2">
            Merit Rank Thresholds (XP)
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
            {tiers.map((t, i) => (
              <div key={i} className={`p-2 rounded-lg border text-center ${t.color}`}>
                <strong className="block text-xs">{t.name}</strong>
                <span className="text-xs opacity-80">{t.minXp}+ XP</span>
              </div>
            ))}
          </div>
        </div>

        {/* Ranked Contributors Table */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 font-semibold text-xs text-slate-900 dark:text-white">
            Top Community Contributors
          </div>

          {loading ? (
            <div className="py-20 text-center text-xs text-slate-400">Loading leaderboard rankings...</div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {leaderboard.map((user, index) => {
                const isTop3 = index < 3;
                const medalColors = ["text-amber-500", "text-slate-400", "text-amber-700"];

                return (
                  <div
                    key={user.id}
                    className="p-4 flex items-center justify-between gap-4 hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition"
                  >
                    <div className="flex items-center gap-3">
                      {/* Rank Number or Medal */}
                      <div className="w-7 text-center font-semibold text-sm">
                        {isTop3 ? (
                          <Medal className={`w-5 h-5 mx-auto ${medalColors[index]}`} />
                        ) : (
                          <span className="text-slate-400">#{index + 1}</span>
                        )}
                      </div>

                      <Link href={`/profile/${user.id}`}>
                        <Avatar src={user.avatarUrl} name={user.fullName} className="w-10 h-10 rounded-full object-cover border border-slate-200" />
                      </Link>

                      <div>
                        <Link
                          href={`/profile/${user.id}`}
                          className="font-semibold text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-300 transition text-sm"
                        >
                          {user.fullName}
                        </Link>
                        <p className="text-xs text-slate-500 truncate max-w-xs">
                          {user.university ? `${user.university.split(" ")[0]} • ` : ""}
                          {user.headline || "Community Problem Solver"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 sm:gap-6">
                      <div className="text-right hidden sm:block">
                        <span className="text-xs text-slate-400 block">Rank Tier</span>
                        <strong className="font-semibold text-slate-800 dark:text-slate-200 text-xs">
                          {user.rank}
                        </strong>
                      </div>

                      <div className="text-right">
                        <span className="text-xs text-amber-500 block">Coins</span>
                        <strong className="font-semibold text-amber-600 flex items-center justify-end gap-1">
                          <Coins className="w-3.5 h-3.5" /> {user.meritCoins}
                        </strong>
                      </div>

                      <div className="text-right">
                        <span className="text-xs text-indigo-500 block">Experience</span>
                        <strong className="font-semibold text-indigo-600 flex items-center justify-end gap-1">
                          <Flame className="w-3.5 h-3.5" /> {user.xp} XP
                        </strong>
                      </div>

                      <Link
                        href={`/profile/${user.id}`}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                      >
                        <ArrowUpRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
