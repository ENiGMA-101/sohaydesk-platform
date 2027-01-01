"use client";

import Link from "next/link";
import React, { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { useAuth } from "@/context/AuthContext";
import { canModeratePosts, canAssignRoles, canReviewRoles } from "@/lib/roles";
import {
  CheckCircle,
  Users,
  Coins,
  Flame,
  FileText,
  Layers,
  Send,
} from "lucide-react";

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState<
    "pending" | "users" | "award" | "logs"
  >("pending");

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
    if (canModeratePosts(user?.role) || canAssignRoles(user?.role)) {
      fetchAdminData();
    } else {
      setLoading(false);
    }
  }, [user?.role]);

  const handleModeratePost = async (
    postId: string,
    status: "approved" | "rejected" | "changes_requested"
  ) => {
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
      setAmountCoins("");
      setAmountXp("");
      setAwardReason("");
      setAwardUserId("");
      await fetchAdminData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div>Loading admin operations panel...</div>
      </DashboardLayout>
    );
  }

  // ✅ Role-based access: Moderator, Super Moderator, Admin can access
  const hasAccess =
    canModeratePosts(user?.role) || canAssignRoles(user?.role);

  if (!hasAccess) {
    return (
      <DashboardLayout>
        <div>
          <h2>Access Denied: Insufficient Permissions</h2>
          <p>
            You do not have the necessary role to access the administration panel.
          </p>
        </div>
      </DashboardLayout>
    );
  }

  const a = data?.analytics || {};
  const canModerate = canModeratePosts(user?.role);
  const canAssign = canAssignRoles(user?.role);

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          SohayDesk Platform Administration
        </h1>
        <p className="text-slate-600 dark:text-slate-400">
          Post moderation queue, student verification, merit awards, and dispute
          oversight.
        </p>
        <div className="mt-4 flex flex-wrap gap-4">
          {canReviewRoles(user?.role) && (
            <Link
              href="/access-management"
              className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
            >
              Manage roles & identity
            </Link>
          )}
          {canAssign && (
            <Link
              href="/admin/event-sync"
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Review and sync external events
            </Link>
          )}
        </div>
      </div>

      {/* Overview Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="flex items-center gap-2 text-slate-500">
            <Users className="w-4 h-4" /> Total Users
          </div>
          <div className="text-2xl font-bold">{a.totalUsers ?? 0}</div>
        </div>
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="flex items-center gap-2 text-slate-500">
            <FileText className="w-4 h-4" /> Pending Post Approvals
          </div>
          <div className="text-2xl font-bold">
            {data?.pendingPosts?.length || 0}
          </div>
        </div>
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="flex items-center gap-2 text-slate-500">
            <Layers className="w-4 h-4" /> Cross-Uni Teams
          </div>
          <div className="text-2xl font-bold">{a.totalTeams ?? 0}</div>
        </div>
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="flex items-center gap-2 text-slate-500">
            <CheckCircle className="w-4 h-4" /> Completed Projects
          </div>
          <div className="text-2xl font-bold">{a.completedTasksCount ?? 0}</div>
        </div>
      </div>

      {/* Section Tabs — role-based visibility */}
      <div className="flex flex-wrap gap-2 mb-6">
        {canModerate && (
          <button
            onClick={() => setActiveSection("pending")}
            className={`px-4 py-2 rounded-lg transition ${
              activeSection === "pending"
                ? "bg-indigo-600 text-white"
                : "text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            Pending Approvals ({data?.pendingPosts?.length || 0})
          </button>
        )}
        {canAssign && (
          <button
            onClick={() => setActiveSection("users")}
            className={`px-4 py-2 rounded-lg transition ${
              activeSection === "users"
                ? "bg-indigo-600 text-white"
                : "text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            User Verification
          </button>
        )}
        {canAssign && (
          <button
            onClick={() => setActiveSection("award")}
            className={`px-4 py-2 rounded-lg transition ${
              activeSection === "award"
                ? "bg-indigo-600 text-white"
                : "text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            Award Merit Coins & XP
          </button>
        )}
        {canAssign && (
          <button
            onClick={() => setActiveSection("logs")}
            className={`px-4 py-2 rounded-lg transition ${
              activeSection === "logs"
                ? "bg-indigo-600 text-white"
                : "text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            Audit Logs
          </button>
        )}
      </div>

      {/* Section 1: Pending Post Approvals — visible to Moderator+ */}
      {activeSection === "pending" && canModerate && (
        <div className="space-y-4">
          {moderationMsg && (
            <div className="p-3 rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300">
              {moderationMsg}
            </div>
          )}
          {data?.pendingPosts?.length === 0 ? (
            <div className="p-6 text-center text-slate-500">
              All posts have been moderated. Queue is currently empty!
            </div>
          ) : (
            data?.pendingPosts?.map((post: any) => (
              <div
                key={post.id}
                className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
              >
                <div className="text-xs font-semibold text-indigo-600 mb-1">
                  Pending Moderation ({post.category})
                </div>
                <h3 className="text-lg font-bold">{post.title}</h3>
                <p className="text-sm text-slate-500 mt-1">
                  Budget: {post.budget || "Unpaid"} • Location: {post.location}
                </p>
                <p className="mt-3 text-slate-700 dark:text-slate-300">
                  {post.description}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    onClick={() =>
                      handleModeratePost(post.id, "changes_requested")
                    }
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
                    Approve & Publish
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Section 2: User Verification — Admin/Super Moderator only */}
      {activeSection === "users" && canAssign && (
        <div className="space-y-4">
          <h3 className="text-lg font-bold">
            User Directory & Verification Management
          </h3>
          {(data?.recentUsers || []).map((u: any) => (
            <div
              key={u.id}
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-4"
            >
              <div>
                <div className="font-semibold">{u.fullName}</div>
                <div className="text-sm text-slate-500">
                  {u.email} • {u.university || u.role} • {u.location}
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800">
                  {u.role.replace("_", " ")}
                </span>
                <span className="flex items-center gap-1 text-amber-600">
                  <Coins className="w-4 h-4" /> {u.meritCoins} Coins
                </span>
                <span className="flex items-center gap-1 text-indigo-600">
                  <Flame className="w-4 h-4" /> {u.xp} XP
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Section 3: Award Points — Admin/Super Moderator only */}
      {activeSection === "award" && canAssign && (
        <div className="max-w-xl">
          <h3 className="text-lg font-bold mb-4">
            Award Merit Coins & Experience Points (XP)
          </h3>
          {awardMsg && (
            <div className="p-3 rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300 mb-4">
              {awardMsg}
            </div>
          )}
          <form onSubmit={handleAwardPoints} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Target Contributor
              </label>
              <select
                value={awardUserId}
                onChange={(e) => setAwardUserId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                required
              >
                <option value="">Select a contributor</option>
                {(data?.recentUsers || []).map((u: any) => (
                  <option key={u.id} value={u.id}>
                    {u.fullName} ({u.email}) — {u.university || u.role}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Merit Coins
              </label>
              <input
                type="number"
                value={amountCoins}
                onChange={(e) => setAmountCoins(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Experience Points (XP)
              </label>
              <input
                type="number"
                value={amountXp}
                onChange={(e) => setAmountXp(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Reason for Award
              </label>
              <input
                type="text"
                value={awardReason}
                onChange={(e) => setAwardReason(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                required
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 font-semibold flex items-center gap-2"
            >
              <Send className="w-4 h-4" /> Credit Rewards & Update Profile
            </button>
          </form>
        </div>
      )}

      {/* Section 4: Audit Logs — Admin/Super Moderator only */}
      {activeSection === "logs" && canAssign && (
        <div className="space-y-2">
          <h3 className="text-lg font-bold mb-2">
            Privileged Administrative Audit Trail
          </h3>
          {(data?.auditLogs || []).map((log: any) => (
            <div
              key={log.id}
              className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm"
            >
              <div className="font-semibold">{log.action}</div>
              <div className="text-slate-500">{log.details}</div>
              <div className="text-xs text-slate-400">
                {new Date(log.createdAt).toLocaleTimeString()}
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}