"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/DashboardLayout";
import { RightSidebarWidgets } from "@/components/RightSidebarWidgets";
import { useAuth } from "@/context/AuthContext";
import {
  CheckSquare,
  Clock,
  PlayCircle,
  Send,
  CheckCircle,
  AlertTriangle,
  ArrowRight,
  Coins,
  Flame,
  ExternalLink,
} from "lucide-react";

export default function TasksDashboardPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "completed">("all");

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/tasks");
      const data = await res.json();
      setTasks(data.tasks || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const filteredTasks = tasks.filter((t) => {
    if (statusFilter === "active") return t.status === "assigned" || t.status === "in_progress" || t.status === "submitted";
    if (statusFilter === "completed") return t.status === "completed";
    return true;
  });

  return (
    <DashboardLayout rightSidebar={<RightSidebarWidgets />}>
      <div className="space-y-5">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <CheckSquare className="w-5 h-5 text-indigo-600" />
              Task Management & Work Lifecycle
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Execute approved projects, submit deliverables, verify completion, and earn verified Merit Coins & XP.
            </p>
          </div>

          <div className="flex items-center gap-1.5 text-xs">
            <button
              onClick={() => setStatusFilter("all")}
              className={`px-3 py-1.5 rounded-xl font-semibold transition ${
                statusFilter === "all"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
              }`}
            >
              All Tasks ({tasks.length})
            </button>
            <button
              onClick={() => setStatusFilter("active")}
              className={`px-3 py-1.5 rounded-xl font-semibold transition ${
                statusFilter === "active"
                  ? "bg-amber-600 text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
              }`}
            >
              In Progress
            </button>
            <button
              onClick={() => setStatusFilter("completed")}
              className={`px-3 py-1.5 rounded-xl font-semibold transition ${
                statusFilter === "completed"
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
              }`}
            >
              Completed & Verified
            </button>
          </div>
        </div>

        {loading ? (
          <div className="py-20 text-center text-xs text-slate-400">Loading tasks...</div>
        ) : filteredTasks.length === 0 ? (
          <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs text-slate-400">
            No tasks found in this category.
          </div>
        ) : (
          <div className="space-y-3">
            {filteredTasks.map((t) => {
              const statusBadges: Record<string, { label: string; color: string }> = {
                assigned: { label: "Assigned (Ready to Begin)", color: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300" },
                in_progress: { label: "In Progress", color: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300" },
                submitted: { label: "Submitted for Owner Review", color: "bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300" },
                completed: { label: "Verified & Completed", color: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" },
                disputed: { label: "Under Dispute", color: "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300" },
              };
              const badge = statusBadges[t.status] || { label: t.status, color: "bg-slate-100 text-slate-600" };

              return (
                <div
                  key={t.id}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs text-xs space-y-3 hover:border-slate-300 transition"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          Mode: {t.assignedToType}
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${badge.color}`}>
                          {badge.label}
                        </span>
                      </div>
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white mt-1">
                        {t.title}
                      </h3>
                      <p className="text-slate-500 text-[11px] mt-0.5">{t.description}</p>
                    </div>

                    <div className="flex items-center gap-2 text-[11px] font-bold">
                      <span className="flex items-center gap-1 text-amber-600">
                        <Coins className="w-3.5 h-3.5" /> +{t.meritCoinsRewarded} Coins
                      </span>
                      <span className="flex items-center gap-1 text-indigo-600">
                        <Flame className="w-3.5 h-3.5" /> +{t.xpRewarded} XP
                      </span>
                    </div>
                  </div>

                  {/* Work instructions or notes */}
                  {t.workInstructions && (
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                      <strong className="text-slate-700 dark:text-slate-300 text-[11px] block mb-0.5">
                        Instructions:
                      </strong>
                      <p className="text-slate-600 dark:text-slate-400 text-[11px]">{t.workInstructions}</p>
                    </div>
                  )}

                  {t.submissionNotes && (
                    <div className="p-3 rounded-xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40">
                      <strong className="text-purple-900 dark:text-purple-300 text-[11px] block mb-0.5">
                        Submission Deliverables:
                      </strong>
                      <p className="text-slate-700 dark:text-slate-300 text-[11px]">{t.submissionNotes}</p>
                      {t.submissionLinks && (
                        <a
                          href={t.submissionLinks}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-1 text-indigo-600 hover:underline inline-flex items-center gap-1 font-semibold text-[11px]"
                        >
                          View Live Deliverable <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  )}

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-slate-400 text-[11px]">
                      {t.verifiedByOwnerAt
                        ? `Verified on ${new Date(t.verifiedByOwnerAt).toLocaleDateString()}`
                        : `Updated ${new Date(t.updatedAt).toLocaleDateString()}`}
                    </span>

                    <Link
                      href={`/tasks/${t.id}`}
                      className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold flex items-center gap-1 transition shadow-2xs"
                    >
                      <span>Manage Lifecycle</span>
                      <ArrowRight className="w-3.5 h-3.5" />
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
