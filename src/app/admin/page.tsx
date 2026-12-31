"use client";

import Link from "next/link";
import React, { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { useAuth } from "@/context/AuthContext";
import {
  ShieldCheck,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Users,
  Coins,
  Flame,
  FileText,
  Layers,
  HelpCircle,
  Calendar,
  Send,
} from "lucide-react";

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState<"pending" | "users" | "award" | "logs">("pending");

  // Award points form state
  const [awardUserId, setAwardUserId] = useState("");
  const [amountCoins, setAmountCoins] = useState("");
  const [amountXp, setAmountXp] = useState("");
  const [awardReason, setAwardReason] = useState("");
  const [awardMsg, setAwardMsg] = useState("");
  const [moderationMsg, setModerationMsg] = useState("");

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin");
      const resData = await res.json();
      setData(resData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleModeratePost = async (postId: string, status: "approved" | "rejected" | "changes_requested") => {
    try {
      setModerationMsg("");
      const res = await fetch(`/api/posts/${postId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const resJson = await res.json();
      if (!res.ok) throw new Error(resJson.error || "Moderation failed");
      setModerationMsg(resJson.message || `Post ${status}`);
      await fetchAdminData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleAwardPoints = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setAwardMsg("");
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "award_points",
          userId: awardUserId,
          amountCoins,
          amountXp,
          reason: awardReason,
        }),
      });
      const resJson = await res.json();
      if (!res.ok) throw new Error(resJson.error || "Award failed");
      setAwardMsg(resJson.message || "Points awarded successfully!");
      setAmountCoins("");setAmountXp("");setAwardReason("");setAwardUserId("");
      await fetchAdminData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="py-20 text-center text-xs text-slate-400">Loading admin operations panel...</div>
      </DashboardLayout>
    );
  }

  if (user?.role !== "admin") {
    return (
      <DashboardLayout>
        <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-xl border border-rose-200 dark:border-rose-900 text-rose-600 text-xs space-y-2">
          <AlertTriangle className="w-8 h-8 mx-auto" />
          <h2 className="font-semibold text-sm">Access Denied: Administrator Role Required</h2>
          <p>Sign in with an authorized administrator account to access moderation.</p>
        </div>
      </DashboardLayout>
    );
  }

  const a = data?.analytics || {};

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-amber-500" />
              SohayDesk Platform Administration
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Section 17: Post moderation queue, student verification, merit awards, and dispute oversight.
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 font-semibold text-xs">
            Administrator Mode
          </span>
        </div>

        <Link href="/access-management" className="inline-block px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold">Manage roles & identity</Link>
        <Link href="/admin/event-sync" className="inline-block px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold">Review and sync external events</Link>
        {/* Overview Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <span className="text-xs text-slate-400 font-semibold">Total Users</span>
            <strong className="text-xl font-semibold text-slate-900 dark:text-white block mt-1">
              {a.totalUsers ?? 0}
            </strong>
          </div>

          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <span className="text-xs text-amber-500 font-semibold">Pending Post Approvals</span>
            <strong className="text-xl font-semibold text-amber-600 block mt-1">
              {data?.pendingPosts?.length || 0}
            </strong>
          </div>

          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <span className="text-xs text-indigo-500 font-semibold">Cross-Uni Teams</span>
            <strong className="text-xl font-semibold text-indigo-600 block mt-1">
              {a.totalTeams ?? 0}
            </strong>
          </div>

          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <span className="text-xs text-emerald-500 font-semibold">Completed Projects</span>
            <strong className="text-xl font-semibold text-emerald-600 block mt-1">
              {a.completedTasksCount ?? 0}
            </strong>
          </div>
        </div>

        {/* Section Tabs */}
        <div className="flex items-center gap-1 bg-white dark:bg-slate-900 p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold">
          <button
            onClick={() => setActiveSection("pending")}
            className={`px-4 py-2 rounded-lg transition ${
              activeSection === "pending" ? "bg-indigo-600 text-white" : "text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            Pending Approvals ({data?.pendingPosts?.length || 0})
          </button>
          <button
            onClick={() => setActiveSection("users")}
            className={`px-4 py-2 rounded-lg transition ${
              activeSection === "users" ? "bg-indigo-600 text-white" : "text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            User Verification
          </button>
          <button
            onClick={() => setActiveSection("award")}
            className={`px-4 py-2 rounded-lg transition ${
              activeSection === "award" ? "bg-indigo-600 text-white" : "text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            Award Merit Coins & XP
          </button>
          <button
            onClick={() => setActiveSection("logs")}
            className={`px-4 py-2 rounded-lg transition ${
              activeSection === "logs" ? "bg-indigo-600 text-white" : "text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            Audit Logs
          </button>
        </div>

        {/* Section 1: Pending Post Approvals */}
        {activeSection === "pending" && (
          <div className="space-y-4">
            {moderationMsg && (
              <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 text-xs">
                {moderationMsg}
              </div>
            )}

            {data?.pendingPosts?.length === 0 ? (
              <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-400">
                All posts have been moderated. Queue is currently empty!
              </div>
            ) : (
              data?.pendingPosts?.map((post: any) => (
                <div
                  key={post.id}
                  className="bg-white dark:bg-slate-900 rounded-xl border border-amber-200 dark:border-amber-900/50 p-5 text-xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="px-2 py-0.5 rounded text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                        Pending Moderation ({post.category})
                      </span>
                      <h3 className="font-semibold text-sm text-slate-900 dark:text-white mt-1">
                        {post.title}
                      </h3>
                      <p className="text-slate-500 text-xs">
                        Budget: {post.budget || "Unpaid"} • Location: {post.location}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleModeratePost(post.id, "changes_requested")}
                        className="px-3 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold"
                      >
                        Request Changes
                      </button>
                      <button
                        onClick={() => handleModeratePost(post.id, "rejected")}
                        className="px-3 py-1 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 font-semibold"
                      >
                        Reject
                      </button>
                      <button
                        onClick={() => handleModeratePost(post.id, "approved")}
                        className="px-4 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-1"
                      >
                        <CheckCircle className="w-3.5 h-3.5" /> Approve & Publish
                      </button>
                    </div>
                  </div>

                  <p className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                    {post.description}
                  </p>
                </div>
              ))
            )}
          </div>
        )}

        {/* Section 2: User Verification */}
        {activeSection === "users" && (
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden text-xs">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 font-semibold">
              User Directory & Verification Management
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {(data?.recentUsers || []).map((u: any) => (
                <div key={u.id} className="p-4 flex items-center justify-between gap-3">
                  <div>
                    <strong className="text-slate-900 dark:text-white block">{u.fullName}</strong>
                    <p className="text-slate-500 text-xs">
                      {u.email} • {u.university || u.role} • {u.location}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 text-xs font-semibold capitalize">
                      {u.role.replace("_", " ")}
                    </span>
                    <span className="font-semibold text-amber-600">{u.meritCoins} Coins</span>
                    <span className="font-semibold text-indigo-600">{u.xp} XP</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section 3: Award Points */}
        {activeSection === "award" && (
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 max-w-xl text-xs space-y-4">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Coins className="w-4 h-4 text-amber-500" />
              Award Merit Coins & Experience Points (XP)
            </h2>

            {awardMsg && (
              <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 text-xs">
                {awardMsg}
              </div>
            )}

            <form onSubmit={handleAwardPoints} className="space-y-3">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Target Contributor
                </label>
                <select
                  required
                  value={awardUserId}
                  onChange={(e) => setAwardUserId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                >
                  <option value="">Select a contributor</option>
                  {(data?.recentUsers || []).map((u: any) => (
                    <option key={u.id} value={u.id}>
                      {u.fullName} ({u.email}) — {u.university || u.role}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Merit Coins
                  </label>
                  <input
                    type="number" min="0" step="1"
                    value={amountCoins}
                    onChange={(e) => setAmountCoins(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Experience Points (XP)
                  </label>
                  <input
                    type="number" min="0" step="1"
                    value={amountXp}
                    onChange={(e) => setAmountXp(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Reason for Award
                </label>
                <input
                  type="text"
                  required
                  value={awardReason}
                  onChange={(e) => setAwardReason(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                Credit Rewards & Update Profile
              </button>
            </form>
          </div>
        )}

        {/* Section 4: Audit Logs */}
        {activeSection === "logs" && (
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 text-xs space-y-3">
            <h2 className="font-semibold text-slate-900 dark:text-white">Privileged Administrative Audit Trail</h2>
            <div className="space-y-2">
              {(data?.auditLogs || []).map((log: any) => (
                <div
                  key={log.id}
                  className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 flex items-center justify-between"
                >
                  <div>
                    <strong className="text-indigo-600 block">{log.action}</strong>
                    <p className="text-slate-600 dark:text-slate-400 text-xs">{log.details}</p>
                  </div>
                  <span className="text-xs text-slate-400">
                    {new Date(log.createdAt).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
