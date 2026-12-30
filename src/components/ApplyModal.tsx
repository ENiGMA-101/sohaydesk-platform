"use client";

import React, { useState, useEffect } from "react";
import { X, Send, Users, User, Clock, DollarSign, FileCheck, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

interface ApplyModalProps {
  post: any;
  isOpen: boolean;
  onClose: () => void;
  onApplicationSuccess: () => void;
}

export function ApplyModal({ post, isOpen, onClose, onApplicationSuccess }: ApplyModalProps) {
  const { user } = useAuth();
  const [applicantType, setApplicantType] = useState<"individual" | "team">("individual");
  const [myTeams, setMyTeams] = useState<any[]>([]);
  const [selectedTeamId, setSelectedTeamId] = useState("");
  const [proposal, setProposal] = useState("");
  const [estimatedDuration, setEstimatedDuration] = useState("7 Days");
  const [proposedPrice, setProposedPrice] = useState(post?.budget || "Negotiable");
  const [cvAuthorized, setCvAuthorized] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (isOpen && user) {
      // Fetch teams where user is leader
      fetch("/api/teams")
        .then((res) => res.json())
        .then((data) => {
          const ledTeams = (data.teams || []).filter((t: any) => t.leaderId === user.id);
          setMyTeams(ledTeams);
          if (ledTeams.length > 0) {
            setSelectedTeamId(ledTeams[0].id);
          }
        })
        .catch(console.error);

      setProposedPrice(post?.paidType === "paid" ? post.budget : "Volunteer / Free");
    }
  }, [isOpen, user, post]);

  if (!isOpen || !post) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          postId: post.id,
          applicantType,
          teamId: applicantType === "team" ? selectedTeamId : undefined,
          proposal,
          estimatedDuration,
          proposedPrice,
          cvAuthorized,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit application");
      }

      setSuccess("Application submitted successfully! The post owner has been notified.");
      setTimeout(() => {
        onApplicationSuccess();
        onClose();
        setProposal("");
        setSuccess("");
      }, 1400);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 dark:border-slate-800 p-6">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Apply for Project
            </h3>
            <p className="text-xs text-slate-500 truncate max-w-sm mt-0.5">{post.title}</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mt-3 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs">
            {error}
          </div>
        )}

        {success && (
          <div className="mt-3 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
          {/* Application Type */}
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider text-[11px]">
              Application Mode
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setApplicantType("individual")}
                className={`p-3 rounded-xl border flex items-center justify-center gap-2 font-medium transition ${
                  applicantType === "individual"
                    ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300 font-semibold"
                    : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                }`}
              >
                <User className="w-4 h-4" />
                <span>Apply Individually</span>
              </button>

              <button
                type="button"
                onClick={() => setApplicantType("team")}
                className={`p-3 rounded-xl border flex items-center justify-center gap-2 font-medium transition ${
                  applicantType === "team"
                    ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300 font-semibold"
                    : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Apply as Team</span>
              </button>
            </div>
          </div>

          {/* Team Selector if team mode */}
          {applicantType === "team" && (
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Select Your Team (Team Leader Permission Required)
              </label>
              {myTeams.length > 0 ? (
                <select
                  value={selectedTeamId}
                  onChange={(e) => setSelectedTeamId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                >
                  {myTeams.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.members?.length || 1} members) — {t.specialization}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="p-2 text-amber-600 dark:text-amber-400 text-xs">
                  You are not currently the leader of any team. Please create a team first or apply individually.
                </div>
              )}
            </div>
          )}

          {/* Proposal */}
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Work Proposal & Solution Approach <span className="text-rose-500">*</span>
            </label>
            <textarea
              required
              rows={4}
              value={proposal}
              onChange={(e) => setProposal(e.target.value)}
              placeholder="Outline your proposed technical architecture, deliverables, team member roles, and execution plan..."
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Estimated Duration <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Clock className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                <input
                  type="text"
                  required
                  value={estimatedDuration}
                  onChange={(e) => setEstimatedDuration(e.target.value)}
                  placeholder="e.g. 10 Days"
                  className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Proposed Price / Budget
              </label>
              <div className="relative">
                <DollarSign className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                <input
                  type="text"
                  value={proposedPrice}
                  onChange={(e) => setProposedPrice(e.target.value)}
                  placeholder="e.g. BDT 14,000"
                  className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
            <input
              type="checkbox"
              id="cvAuth"
              checked={cvAuthorized}
              onChange={(e) => setCvAuthorized(e.target.checked)}
              className="rounded text-indigo-600 focus:ring-indigo-500"
            />
            <label htmlFor="cvAuth" className="text-[11px] text-slate-600 dark:text-slate-300">
              Authorize post owner to inspect verified CV and educational credentials for this project.
            </label>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || (applicantType === "team" && myTeams.length === 0)}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold flex items-center gap-1.5 shadow-xs transition disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              {loading ? "Submitting..." : "Submit Application"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
