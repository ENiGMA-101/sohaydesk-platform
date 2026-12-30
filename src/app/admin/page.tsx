"use client";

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
  const [amountCoins, setAmountCoins] = useState("50");
  const [amountXp, setAmountXp] = useState("100");
  const [awardReason, setAwardReason] = useState("Excellence in community problem solving and cross-university collaboration");
  const [awardMsg, setAwardMsg] = useState("");
  const [moderationMsg, setModerationMsg] = useState("");

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin");
      const resData = await res.json();
      setData(resData);
      if (resData.recentUsers && resData.recentUsers.length > 0 && !awardUserId) {
        setAwardUserId(resData.recentUsers[0].id);
      }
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
      setAwardMsg(resJson.message || "Points awarded successfully!");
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
        <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-rose-200 dark:border-rose-900 text-rose-600 text-xs space-y-2">
          <AlertTriangle className="w-8 h-8 mx-auto" />
          <h2 className="font-bold text-sm">Access Denied: Administrator Role Required</h2>
          <p>Please switch your demo role to <strong>Admin</strong> using the top banner to inspect moderation queues.</p>
        </div>
      </DashboardLayout>
    );
  }

  const a = data?.analytics || {};

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-amber-500" />
              SohayDesk Platform Administration
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Section 17: Post moderation queue, student verification, merit awards, and dispute oversight.
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 font-bold text-xs">
            Administrator Mode
          </span>
        </div>

        {/* Overview Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <span className="text-[10px] text-slate-400 uppercase font-semibold">Total Users</span>
            <strong className="text-xl font-black text-slate-900 dark:text-white block mt-1">
              {a.totalUsers || 10}
            </strong>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <span className="text-[10px] text-amber-500 uppercase font-semibold">Pending Post Approvals</span>
            <strong className="text-xl font-black text-amber-600 block mt-1">
              {data?.pendingPosts?.length || 0}
            </strong>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <span className="text-[10px] text-indigo-500 uppercase font-semibold">Cross-Uni Teams</span>
            <strong className="text-xl font-black text-indigo-600 block mt-1">
              {a.totalTeams || 3}
            </strong>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <span className="text-[10px] text-emerald-500 uppercase font-semibold">Completed Projects</span>
            <strong className="text-xl font-black text-emerald-600 block mt-1">
              {a.completedTasksCount || 1}
            </strong>
          </div>
        </div>

        {/* Section Tabs */}
        <div className="flex items-center gap-1 bg-white dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs font-semibold">
          <button
            onClick={() => setActiveSection("pending")}
            className={`px-4 py-2 rounded-xl transition ${
              activeSection === "pending" ? "bg-indigo-600 text-white" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Pending Approvals ({data?.pendingPosts?.length || 0})
          </button>
          <button
            onClick={() => setActiveSection("users")}
            className={`px-4 py-2 rounded-xl transition ${
              activeSection === "users" ? "bg-indigo-600 text-white" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            User Verification
          </button>
          <button
            onClick={() => setActiveSection("award")}
            className={`px-4 py-2 rounded-xl transition ${
              activeSection === "award" ? "bg-indigo-600 text-white" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Award Merit Coins & XP
          </button>
          <button
            onClick={() => setActiveSection("logs")}
            className={`px-4 py-2 rounded-xl transition ${
              activeSection === "logs" ? "bg-indigo-600 text-white" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Audit Logs
          </button>
        </div>

        {/* Section 1: Pending Post Approvals */}
        {activeSection === "pending" && (
          <div className="space-y-4">
            {moderationMsg && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 text-xs">
                {moderationMsg}
              </div>
            )}

            {data?.pendingPosts?.length === 0 ? (
              <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs text-slate-400">
                All posts have been moderated. Queue is currently empty!
              </div>
            ) : (
              data?.pendingPosts?.map((post: any) => (
                <div
                  key={post.id}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-amber-200 dark:border-amber-900/50 p-5 shadow-xs text-xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 uppercase">
                        Pending Moderation ({post.category})
                      </span>
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white mt-1">
                        {post.title}
                      </h3>
                      <p className="text-slate-500 text-[11px]">
                        Budget: {post.budget || "Unpaid"} • Location: {post.location}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleModeratePost(post.id, "changes_requested")}
                        className="px-3 py-1.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 font-semibold"
                      >
                        Request Changes
                      </button>
                      <button
                        onClick={() => handleModeratePost(post.id, "rejected")}
                        className="px-3 py-1.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 font-semibold"
                      >
                        Reject
                      </button>
                      <button
                        onClick={() => handleModeratePost(post.id, "approved")}
                        className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-1 shadow-2xs"
                      >
                        <CheckCircle className="w-3.5 h-3.5" /> Approve & Publish
                      </button>
                    </div>
                  </div>

                  <p className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                    {post.description}
                  </p>
                </div>
              ))
            )}
          </div>
        )}

        {/* Section 2: User Verification */}
        {activeSection === "users" && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs text-xs">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 font-bold">
              User Directory & Verification Management
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {(data?.recentUsers || []).map((u: any) => (
                <div key={u.id} className="p-4 flex items-center justify-between gap-3">
                  <div>
                    <strong className="text-slate-900 dark:text-white block">{u.fullName}</strong>
                    <p className="text-slate-500 text-[11px]">
                      {u.email} • {u.university || u.role} • {u.location}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 text-[10px] font-semibold capitalize">
                      {u.role.replace("_", " ")}
                    </span>
                    <span className="font-bold text-amber-600">{u.meritCoins} Coins</span>
                    <span className="font-bold text-indigo-600">{u.xp} XP</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section 3: Award Points */}
        {activeSection === "award" && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs max-w-xl text-xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Coins className="w-4 h-4 text-amber-500" />
              Award Merit Coins & Experience Points (XP)
            </h2>

            {awardMsg && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 text-xs">
                {awardMsg}
              </div>
            )}

            <form onSubmit={handleAwardPoints} className="space-y-3">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Target Contributor
                </label>
                <select
                  value={awardUserId}
                  onChange={(e) => setAwardUserId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                >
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
                    type="number"
                    value={amountCoins}
                    onChange={(e) => setAmountCoins(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Experience Points (XP)
                  </label>
                  <input
                    type="number"
                    value={amountXp}
                    onChange={(e) => setAmountXp(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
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
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold flex items-center justify-center gap-2 shadow-xs"
              >
                <Send className="w-4 h-4" />
                Credit Rewards & Update Profile
              </button>
            </form>
          </div>
        )}

        {/* Section 4: Audit Logs */}
        {activeSection === "logs" && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs text-xs space-y-3">
            <h2 className="font-bold text-slate-900 dark:text-white">Privileged Administrative Audit Trail</h2>
            <div className="space-y-2">
              {(data?.auditLogs || []).map((log: any) => (
                <div
                  key={log.id}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 flex items-center justify-between"
                >
                  <div>
                    <strong className="text-indigo-600 block">{log.action}</strong>
                    <p className="text-slate-600 dark:text-slate-400 text-[11px]">{log.details}</p>
                  </div>
                  <span className="text-[10px] text-slate-400">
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
