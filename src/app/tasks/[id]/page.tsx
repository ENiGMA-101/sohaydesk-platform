"use client";

import { Avatar } from "@/components/Avatar";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/DashboardLayout";
import { RightSidebarWidgets } from "@/components/RightSidebarWidgets";
import { useAuth } from "@/context/AuthContext";
import {
  CheckSquare,
  Play,
  Send,
  CheckCircle,
  RotateCcw,
  AlertTriangle,
  Coins,
  Flame,
  ExternalLink,
  Users,
  Clock,
  ArrowLeft,
} from "lucide-react";

export default function TaskDetailPage() {
  const params = useParams();
  const taskId = params?.id as string;
  const router = useRouter();
  const { user, refreshUser } = useAuth();

  const [taskData, setTaskData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState("");

  // Modals / Inputs
  const [submissionNotes, setSubmissionNotes] = useState("");
  const [submissionLinks, setSubmissionLinks] = useState("");
  const [revisionNotes, setRevisionNotes] = useState("");
  const [disputeReason, setDisputeReason] = useState("");
  const [activeActionModal, setActiveActionModal] = useState<"submit" | "revision" | "dispute" | null>(null);

  const fetchTask = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/tasks/${taskId}`);
      const data = await res.json();
      setTaskData(data);
      if (data.task) {
        setSubmissionNotes(data.task.submissionNotes || "");
        setSubmissionLinks(data.task.submissionLinks || "");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (taskId) {
      fetchTask();
    }
  }, [taskId]);

  const handleTaskAction = async (action: string, payload: any = {}) => {
    try {
      setActionLoading(true);
      setMessage("");
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ...payload }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Task action failed");
      }

      setMessage(data.message || "Action updated successfully!");
      setActiveActionModal(null);
      await fetchTask();
      await refreshUser();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout rightSidebar={<RightSidebarWidgets />}>
        <div className="py-20 text-center text-xs text-slate-400">Loading task lifecycle details...</div>
      </DashboardLayout>
    );
  }

  if (!taskData?.task) {
    return (
      <DashboardLayout rightSidebar={<RightSidebarWidgets />}>
        <div className="p-8 text-center text-xs text-slate-400">Task not found.</div>
      </DashboardLayout>
    );
  }

  const task = taskData.task;
  const contributions = taskData.contributions || [];
  const isOwner = user && user.id === task.postAuthorId;
  const isCompleted = task.status === "completed";
  const canWork = Boolean(taskData.canWork);
  const isAdmin = user?.role === "admin";
  const canReview = Boolean(isOwner || isAdmin);

  return (
    <DashboardLayout rightSidebar={<RightSidebarWidgets />}>
      <div className="space-y-6">
        {/* Navigation & Header */}
        <div className="flex items-center gap-2 text-xs">
          <Link href="/tasks" className="text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-300 flex items-center gap-1 font-medium">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to My Tasks
          </Link>
        </div>

        {message && (
          <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs flex items-center gap-2">
            <CheckCircle className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{message}</span>
          </div>
        )}

        {/* Task Overview Card */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                  Mode: {task.assignedToType}
                </span>
                <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 capitalize">
                  Status: {task.status.replace("_", " ")}
                </span>
              </div>
              <h1 className="text-xl font-semibold text-slate-900 dark:text-white">{task.title}</h1>
              <p className="text-xs text-slate-500 mt-1">{task.description}</p>
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold">
              <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 text-amber-700 dark:text-amber-300 text-center">
                <span className="text-xs text-amber-500 block">Merit Coins</span>
                <span className="flex items-center justify-center gap-1 font-semibold">
                  <Coins className="w-3.5 h-3.5" /> +{task.meritCoinsRewarded}
                </span>
              </div>
              <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 text-indigo-700 dark:text-indigo-300 text-center">
                <span className="text-xs text-indigo-500 block">XP Award</span>
                <span className="flex items-center justify-center gap-1 font-semibold">
                  <Flame className="w-3.5 h-3.5" /> +{task.xpRewarded}
                </span>
              </div>
            </div>
          </div>

          {/* Work Instructions */}
          <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-xs">
            <strong className="text-slate-900 dark:text-white text-xs block mb-1 font-semibold">
              Agreed Work Instructions & Specifications:
            </strong>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
              {task.workInstructions || "Follow standard industry engineering practices and project deliverables."}
            </p>
          </div>

          {/* Submission Deliverables if present */}
          {task.submissionNotes && (
            <div className="p-4 rounded-lg bg-purple-50/50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800 text-xs space-y-2">
              <strong className="text-purple-900 dark:text-purple-200 text-xs block font-semibold">
                Submitted Deliverables & Proof:
              </strong>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                {task.submissionNotes}
              </p>
              {task.submissionLinks && (
                <div className="pt-2 border-t border-purple-100 dark:border-purple-900/50">
                  <a
                    href={task.submissionLinks}
                    target="_blank"
                    rel="noreferrer"
                    className="text-indigo-600 hover:underline inline-flex items-center gap-2 font-semibold"
                  >
                    <span>Inspect Live Demo / Repository</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>
          )}

          {/* Lifecycle Action Buttons */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="text-slate-400">
              {isCompleted ? (
                <span className="text-emerald-600 font-semibold flex items-center gap-1">
                  <CheckCircle className="w-4 h-4" /> Completion Verified & Merit Ledger Credited
                </span>
              ) : (
                <span>Lifecycle stage: <strong>{task.status.replace("_", " ")}</strong></span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {/* Assignee Actions */}
              {canWork && task.status === "assigned" && (
                <button
                  onClick={() => handleTaskAction("start")}
                  disabled={actionLoading}
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold flex items-center gap-2 transition"
                >
                  <Play className="w-3.5 h-3.5" />
                  Start Work (In Progress)
                </button>
              )}

              {canWork && (task.status === "in_progress" || task.status === "assigned") && (
                <button
                  onClick={() => setActiveActionModal("submit")}
                  disabled={actionLoading}
                  className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-semibold flex items-center gap-2 transition"
                >
                  <Send className="w-3.5 h-3.5" />
                  Submit Work Deliverables
                </button>
              )}

              {/* Post Owner Verification Actions */}
              {canReview && (task.status === "submitted" || task.status === "disputed") && (
                <>
                  <button
                    onClick={() => setActiveActionModal("revision")}
                    className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium transition"
                  >
                    Request Revision
                  </button>

                  {(task.status === "submitted" || isAdmin) && <button
                    onClick={() => handleTaskAction("verify_complete")}
                    disabled={actionLoading}
                    className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-2 transition"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Verify & Award Merit Rewards
                  </button>}
                </>
              )}

              {(canWork || canReview) && ["assigned", "in_progress", "submitted"].includes(task.status) && (
                <button
                  onClick={() => setActiveActionModal("dispute")}
                  className="px-3 py-2 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition text-xs"
                >
                  Flag Dispute
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Participating Contributors Breakdown Card */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-indigo-600" />
                Verified Individual Contributions Snapshot ({contributions.length})
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Section 12: Merit coins and XP are awarded proportionally to each member based on verified individual contributions.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {contributions.map((c: any) => (
              <div
                key={c.id}
                className="p-4 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <Avatar src={c.userAvatar} name={c.userName} className="w-10 h-10 rounded-full object-cover" />
                  <div>
                    <strong className="font-semibold text-slate-900 dark:text-white text-sm">{c.userName}</strong>
                    <p className="text-indigo-600 font-semibold text-xs">Role: {c.rolePerformed}</p>
                    <span className="text-slate-400 text-xs">{c.userUniversity}</span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <span className="text-xs text-slate-400 block">Share</span>
                    <strong className="font-semibold text-slate-800 dark:text-slate-200">
                      {c.contributionPercentage}%
                    </strong>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-amber-500 block">Merit</span>
                    <strong className="font-semibold text-amber-600">+{c.meritCoins} Coins</strong>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-indigo-500 block">XP</span>
                    <strong className="font-semibold text-indigo-600">+{c.xp} XP</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Deliverable Submission Modal */}
        {activeActionModal === "submit" && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60">
            <div className="bg-white dark:bg-slate-900 rounded-xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 text-xs space-y-4">
              <h3 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Send className="w-4 h-4 text-purple-600" />
                Submit Work Deliverables
              </h3>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Deliverable Summary & Release Notes
                </label>
                <textarea
                  rows={4}
                  value={submissionNotes}
                  onChange={(e) => setSubmissionNotes(e.target.value)}
                  placeholder="Detail completed milestones, test coverage, and instructions for owner verification..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Live URL / Staging Link / GitHub Repo
                </label>
                <input
                  type="url"
                  value={submissionLinks}
                  onChange={(e) => setSubmissionLinks(e.target.value)}
                  placeholder="https://staging.app or https://github.com/..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setActiveActionModal(null)}
                  className="px-4 py-1 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={actionLoading || !submissionNotes.trim()}
                  onClick={() => handleTaskAction("submit", { submissionNotes, submissionLinks })}
                  className="px-5 py-1 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-semibold"
                >
                  {actionLoading ? "Submitting..." : "Send to Project Owner"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Revision Modal */}
        {activeActionModal === "revision" && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60">
            <div className="bg-white dark:bg-slate-900 rounded-xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 text-xs space-y-4">
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">Request Deliverable Revisions</h3>
              <textarea
                rows={3}
                value={revisionNotes}
                onChange={(e) => setRevisionNotes(e.target.value)}
                placeholder="Specify required changes before verification..."
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs"
              />
              <div className="flex justify-end gap-2">
                <button onClick={() => setActiveActionModal(null)} className="px-3 py-1 text-slate-500">
                  Cancel
                </button>
                <button
                  onClick={() => handleTaskAction("request_revision", { revisionNotes })}
                  className="px-4 py-1 bg-amber-600 text-white font-semibold rounded-lg"
                >
                  Submit Revision Request
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Dispute Modal */}
        {activeActionModal === "dispute" && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60">
            <div className="bg-white dark:bg-slate-900 rounded-xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 text-xs space-y-4">
              <h3 className="text-base font-semibold text-rose-600">Flag Task Dispute for Admin Review</h3>
              <textarea
                rows={3}
                value={disputeReason}
                onChange={(e) => setDisputeReason(e.target.value)}
                placeholder="Explain the dispute details or communication breakdown..."
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs"
              />
              <div className="flex justify-end gap-2">
                <button onClick={() => setActiveActionModal(null)} className="px-3 py-1 text-slate-500">
                  Cancel
                </button>
                <button
                  onClick={() => handleTaskAction("dispute", { disputeReason })}
                  className="px-4 py-1 bg-rose-600 text-white font-semibold rounded-lg"
                >
                  Submit Dispute to Admin
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
