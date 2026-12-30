"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/DashboardLayout";
import { RightSidebarWidgets } from "@/components/RightSidebarWidgets";
import { Trophy, Coins, Flame, Medal, Award, ArrowUpRight } from "lucide-react";

export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [tiers, setTiers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/leaderboard");
      const data = await res.json();
      setLeaderboard(data.leaderboard || []);
      setTiers(data.tiers || []);
    } catch (err) {
      console.error(err);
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
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs">
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" />
            National Contributor Leaderboard
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Recognizing verified community problem solvers across public & private universities in Bangladesh.
          </p>
        </div>

        {/* Tier Badges Overview */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
            Merit Rank Thresholds (XP)
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
            {tiers.map((t, i) => (
              <div key={i} className={`p-2.5 rounded-xl border text-center ${t.color}`}>
                <strong className="block text-[11px]">{t.name}</strong>
                <span className="text-[10px] opacity-80">{t.minXp}+ XP</span>
              </div>
            ))}
          </div>
        </div>

        {/* Ranked Contributors Table */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 font-bold text-xs text-slate-900 dark:text-white">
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
                      <div className="w-7 text-center font-black text-sm">
                        {isTop3 ? (
                          <Medal className={`w-5 h-5 mx-auto ${medalColors[index]}`} />
                        ) : (
                          <span className="text-slate-400">#{index + 1}</span>
                        )}
                      </div>

                      <Link href={`/profile/${user.id}`}>
                        <img
                          src={user.avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100"}
                          alt={user.fullName}
                          className="w-10 h-10 rounded-full object-cover border border-slate-200"
                        />
                      </Link>

                      <div>
                        <Link
                          href={`/profile/${user.id}`}
                          className="font-bold text-slate-900 dark:text-white hover:text-indigo-600 transition text-sm"
                        >
                          {user.fullName}
                        </Link>
                        <p className="text-[11px] text-slate-500 truncate max-w-xs">
                          {user.university ? `${user.university.split(" ")[0]} • ` : ""}
                          {user.headline || "Community Problem Solver"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 sm:gap-6">
                      <div className="text-right hidden sm:block">
                        <span className="text-[10px] text-slate-400 uppercase block">Rank Tier</span>
                        <strong className="font-semibold text-slate-800 dark:text-slate-200 text-xs">
                          {user.rank}
                        </strong>
                      </div>

                      <div className="text-right">
                        <span className="text-[10px] text-amber-500 uppercase block">Coins</span>
                        <strong className="font-bold text-amber-600 flex items-center justify-end gap-1">
                          <Coins className="w-3.5 h-3.5" /> {user.meritCoins}
                        </strong>
                      </div>

                      <div className="text-right">
                        <span className="text-[10px] text-indigo-500 uppercase block">Experience</span>
                        <strong className="font-bold text-indigo-600 flex items-center justify-end gap-1">
                          <Flame className="w-3.5 h-3.5" /> {user.xp} XP
                        </strong>
                      </div>

                      <Link
                        href={`/profile/${user.id}`}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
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
