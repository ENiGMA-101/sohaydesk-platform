"use client";

import React, { useState, useEffect } from "react";
import { X, CheckCircle, XCircle, Users, User, Clock, DollarSign, ShieldAlert, Award } from "lucide-react";

interface ApplicantReviewModalProps {
  postId: string;
  postTitle: string;
  isOpen: boolean;
  onClose: () => void;
  onApplicantSelected: () => void;
}

export function ApplicantReviewModal({
  postId,
  postTitle,
  isOpen,
  onClose,
  onApplicantSelected,
}: ApplicantReviewModalProps) {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [instructions, setInstructions] = useState("Please check project specifications and initiate sprint 1.");
  const [message, setMessage] = useState("");

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/applications?post_id=${postId}`);
      const data = await res.json();
      setApplications(data.applications || []);
    } catch (err) {
      console.error("Failed to load applicants:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && postId) {
      fetchApplications();
    }
  }, [isOpen, postId]);

  if (!isOpen) return null;

  const handleAction = async (applicationId: string, action: "accept" | "reject") => {
    try {
      setActionLoading(applicationId);
      const res = await fetch(`/api/applications/${applicationId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, workInstructions: instructions }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Action failed");
      }

      setMessage(data.message || `Application ${action}ed successfully!`);
      await fetchApplications();
      setTimeout(() => {
        onApplicantSelected();
      }, 1000);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const acceptedApp = applications.find((a) => a.status === "accepted");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 dark:border-slate-800 p-6">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-600" />
              Applicant Review Dashboard
            </h3>
            <p className="text-xs text-slate-500 truncate max-w-md mt-0.5">{postTitle}</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {message && (
          <div className="mt-3 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs">
            {message}
          </div>
        )}

        {acceptedApp && (
          <div className="mt-3 p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-xs text-indigo-900 dark:text-indigo-200">
            <strong>Active Contributor Selected:</strong> A project task has been assigned. You can track deliverables under <em>My Tasks</em>.
          </div>
        )}

        <div className="mt-4 space-y-4">
          {loading ? (
            <div className="py-12 text-center text-xs text-slate-400">Loading applicants...</div>
          ) : applications.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              No applications submitted yet for this request.
            </div>
          ) : (
            applications.map((app) => {
              const isAccepted = app.status === "accepted";
              const isRejected = app.status === "rejected";

              return (
                <div
                  key={app.id}
                  className={`p-4 rounded-xl border text-xs transition ${
                    isAccepted
                      ? "border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/20"
                      : isRejected
                      ? "border-slate-200 dark:border-slate-800 bg-slate-50/50 opacity-60"
                      : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                  }`}
                >
                  {/* Submitter Info */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={app.submitterAvatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100"}
                        alt={app.submitterName}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 dark:text-white text-sm">
                            {app.applicantType === "team" && app.team ? app.team.name : app.submitterName}
                          </span>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                            app.applicantType === "team" ? "bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300" : "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300"
                          }`}>
                            {app.applicantType === "team" ? "Cross-University Team" : "Individual"}
                          </span>
                        </div>
                        <p className="text-slate-500 text-[11px]">
                          Lead: {app.submitterName} • {app.submitterUniversity || "University Student"} • Rank: {app.submitterRank}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold capitalize ${
                        isAccepted ? "bg-emerald-100 text-emerald-800" : isRejected ? "bg-slate-100 text-slate-600" : "bg-amber-100 text-amber-800"
                      }`}>
                        {app.status}
                      </span>
                    </div>
                  </div>

                  {/* Proposed terms */}
                  <div className="mt-3 flex items-center gap-4 text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/40 p-2 rounded-lg">
                    <span className="flex items-center gap-1 font-semibold text-slate-900 dark:text-white">
                      <Clock className="w-3.5 h-3.5 text-indigo-600" />
                      {app.estimatedDuration}
                    </span>
                    <span className="flex items-center gap-1 font-semibold text-emerald-600">
                      <DollarSign className="w-3.5 h-3.5" />
                      {app.proposedPrice}
                    </span>
                    <span className="text-[11px]">CV Inspection: Authorized</span>
                  </div>

                  {/* Proposal Text */}
                  <p className="mt-2.5 text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                    {app.proposal}
                  </p>

                  {/* Participants Snapshot */}
                  {app.participantsSnapshot && app.participantsSnapshot.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800">
                      <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                        Historical Member Snapshot ({app.participantsSnapshot.length})
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {app.participantsSnapshot.map((p: any, idx: number) => (
                          <span
                            key={idx}
                            className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px]"
                          >
                            <strong>{p.name || p.fullName}</strong> ({p.role || p.roleTitle}) — {p.university}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Action Buttons if still pending and no application accepted yet */}
                  {app.status === "pending" && !acceptedApp && (
                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleAction(app.id, "reject")}
                        disabled={actionLoading === app.id}
                        className="px-3 py-1.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 font-medium transition"
                      >
                        Decline
                      </button>
                      <button
                        onClick={() => handleAction(app.id, "accept")}
                        disabled={actionLoading === app.id}
                        className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-1.5 shadow-xs transition"
                      >
                        <CheckCircle className="w-3.5 h-3.5" />
                        {actionLoading === app.id ? "Assigning..." : "Accept & Assign Task"}
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
