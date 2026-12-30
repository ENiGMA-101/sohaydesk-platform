"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { ApplyModal } from "./ApplyModal";
import { ApplicantReviewModal } from "./ApplicantReviewModal";
import {
  ThumbsUp,
  ThumbsDown,
  Eye,
  MapPin,
  Clock,
  DollarSign,
  Tag,
  CheckCircle,
  Award,
  HelpCircle,
  MessageSquare,
  Sparkles,
  ExternalLink,
  Users,
  Send,
  UserCheck,
  ShieldAlert,
} from "lucide-react";

interface PostCardProps {
  post: any;
  onPostUpdated?: () => void;
}

export function PostCard({ post, onPostUpdated }: PostCardProps) {
  const { user } = useAuth();
  const [upvotes, setUpvotes] = useState(post.upvotes || 0);
  const [downvotes, setDownvotes] = useState(post.downvotes || 0);
  const [userVote, setUserVote] = useState<"up" | "down" | null>(null);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);

  // Forum answer state
  const [showAnswers, setShowAnswers] = useState(false);
  const [answers, setAnswers] = useState<any[]>([]);
  const [answerInput, setAnswerInput] = useState("");
  const [submittingAnswer, setSubmittingAnswer] = useState(false);
  const [loadingAnswers, setLoadingAnswers] = useState(false);

  const handleVote = async (type: "up" | "down") => {
    if (!user) {
      alert("Please log in to vote.");
      return;
    }

    try {
      const res = await fetch(`/api/posts/${post.id}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ voteType: type }),
      });

      const data = await res.json();
      if (res.ok) {
        if (data.action === "added") {
          setUserVote(type);
          if (type === "up") setUpvotes((v: number) => v + 1);
          else setDownvotes((v: number) => v + 1);
        } else if (data.action === "removed") {
          setUserVote(null);
          if (type === "up") setUpvotes((v: number) => Math.max(0, v - 1));
          else setDownvotes((v: number) => Math.max(0, v - 1));
        } else if (data.action === "switched") {
          setUserVote(type);
          if (type === "up") {
            setUpvotes((v: number) => v + 1);
            setDownvotes((v: number) => Math.max(0, v - 1));
          } else {
            setDownvotes((v: number) => v + 1);
            setUpvotes((v: number) => Math.max(0, v - 1));
          }
        }
      }
    } catch (err) {
      console.error("Failed to vote:", err);
    }
  };

  const loadAnswers = async () => {
    if (!showAnswers) {
      try {
        setLoadingAnswers(true);
        const res = await fetch(`/api/posts/${post.id}/answers`);
        const data = await res.json();
        setAnswers(data.answers || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingAnswers(false);
      }
    }
    setShowAnswers(!showAnswers);
  };

  const handleAnswerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!answerInput.trim() || !user) return;

    try {
      setSubmittingAnswer(true);
      const res = await fetch(`/api/posts/${post.id}/answers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: answerInput }),
      });

      if (res.ok) {
        setAnswerInput("");
        // Refresh answers
        const updated = await fetch(`/api/posts/${post.id}/answers`).then((r) => r.json());
        setAnswers(updated.answers || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingAnswer(false);
    }
  };

  const isOwner = user && user.id === post.authorId;

  return (
    <article className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition space-y-4">
      {/* Header: Author & Category Badges */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href={`/profile/${post.authorId}`}>
            <img
              src={post.authorAvatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100"}
              alt={post.authorName || "User"}
              className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-700 hover:ring-2 hover:ring-indigo-500 transition"
            />
          </Link>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <Link
                href={`/profile/${post.authorId}`}
                className="font-bold text-slate-900 dark:text-white text-sm hover:text-indigo-600 transition"
              >
                {post.authorName || "Community Member"}
              </Link>
              {post.authorRank && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  {post.authorRank}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {post.authorUniversity ? `${post.authorUniversity} • ` : ""}
              {post.authorDepartment ? `${post.authorDepartment} • ` : ""}
              {new Date(post.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
            </p>
          </div>
        </div>

        {/* Category Pill & Status */}
        <div className="flex items-center gap-2">
          {post.category === "help" && (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 flex items-center gap-1">
              <HelpCircle className="w-3.5 h-3.5" />
              Help Request
            </span>
          )}
          {post.category === "forum" && (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300 flex items-center gap-1">
              <MessageSquare className="w-3.5 h-3.5" />
              Forum Question
            </span>
          )}
          {post.category === "achievement" && (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 flex items-center gap-1">
              <Award className="w-3.5 h-3.5" />
              Achievement
            </span>
          )}

          {post.status === "pending" && (
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
              Pending Moderation
            </span>
          )}
        </div>
      </div>

      {/* Title & Body */}
      <div>
        <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
          {post.title}
        </h3>
        <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
          {post.description}
        </p>
      </div>

      {/* Help Specific Metadata Pillbox */}
      {post.category === "help" && (
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-3 text-slate-600 dark:text-slate-400">
            <span
              className={`px-2 py-0.5 rounded font-bold uppercase text-[10px] ${
                post.paidType === "paid"
                  ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                  : "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300"
              }`}
            >
              {post.paidType === "paid" ? "Paid Project" : "Volunteer Opportunity"}
            </span>

            {post.budget && (
              <span className="flex items-center gap-1 font-semibold text-slate-900 dark:text-white">
                <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                {post.budget}
              </span>
            )}

            {post.deadline && (
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                Deadline: {post.deadline}
              </span>
            )}

            {post.location && (
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                {post.location}
              </span>
            )}

            <span className="text-[11px] text-indigo-600 font-medium capitalize">
              Prefers: {post.applicationPreference || "Individual or Team"}
            </span>
          </div>

          {/* Action Buttons: Apply or Review Applicants */}
          <div className="flex items-center gap-2">
            {isOwner ? (
              <button
                onClick={() => setIsReviewModalOpen(true)}
                className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-xs transition"
              >
                <Users className="w-3.5 h-3.5" />
                Review Applicants
              </button>
            ) : (
              <button
                onClick={() => setIsApplyModalOpen(true)}
                className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-xs transition"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Apply Now
              </button>
            )}
          </div>
        </div>
      )}

      {/* Required Skills Tags */}
      {post.requiredSkills && post.requiredSkills.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-semibold text-slate-400 mr-1">Skills:</span>
          {post.requiredSkills.map((sk: string, i: number) => (
            <span
              key={i}
              className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-medium"
            >
              {sk}
            </span>
          ))}
        </div>
      )}

      {/* Achievement Proof */}
      {post.category === "achievement" && (
        <div className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 text-xs">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            <span className="font-semibold text-emerald-900 dark:text-emerald-300">
              {post.isVerified ? "Verified Community Achievement" : "Self-Reported Milestone"}
            </span>
          </div>
          {post.achievementProofUrl && (
            <a
              href={post.achievementProofUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-indigo-600 hover:underline flex items-center gap-1 font-medium"
            >
              Inspect Proof <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      )}

      {/* Footer: Upvote, Downvote, Views, Answers Toggle */}
      <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500">
        <div className="flex items-center gap-3">
          <button
            onClick={() => handleVote("up")}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition ${
              userVote === "up"
                ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 font-bold"
                : "hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400"
            }`}
          >
            <ThumbsUp className="w-3.5 h-3.5" />
            <span>{upvotes}</span>
          </button>

          <button
            onClick={() => handleVote("down")}
            className={`flex items-center gap-1.5 px-2 py-1 rounded-lg transition ${
              userVote === "down"
                ? "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300 font-bold"
                : "hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400"
            }`}
          >
            <ThumbsDown className="w-3.5 h-3.5" />
            <span>{downvotes}</span>
          </button>

          <span className="flex items-center gap-1 text-slate-400">
            <Eye className="w-3.5 h-3.5" />
            <span>{post.viewsCount || 0} views</span>
          </span>
        </div>

        {post.category === "forum" && (
          <button
            onClick={loadAnswers}
            className="font-semibold text-indigo-600 hover:underline flex items-center gap-1"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>{showAnswers ? "Hide Answers" : "View Answers"}</span>
          </button>
        )}
      </div>

      {/* Forum Answers Dropdown Drawer */}
      {showAnswers && (
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <h4 className="font-bold text-xs text-slate-900 dark:text-white uppercase tracking-wider">
            Structured Solutions ({answers.length})
          </h4>

          {loadingAnswers ? (
            <p className="text-xs text-slate-400">Loading answers...</p>
          ) : answers.length === 0 ? (
            <p className="text-xs text-slate-400">No solutions submitted yet. Be the first to provide insight!</p>
          ) : (
            answers.map((ans) => (
              <div
                key={ans.id}
                className={`p-3 rounded-xl border text-xs ${
                  ans.isAcceptedSolution
                    ? "border-emerald-300 bg-emerald-50/50 dark:bg-emerald-950/20"
                    : "border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40"
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <img src={ans.authorAvatar} alt="" className="w-5 h-5 rounded-full object-cover" />
                    <span className="font-bold text-slate-900 dark:text-white">{ans.authorName}</span>
                    <span className="text-[10px] text-slate-400">({ans.authorUniversity || ans.authorRole})</span>
                  </div>
                  {ans.isAcceptedSolution && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" /> Accepted Solution
                    </span>
                  )}
                </div>
                <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{ans.content}</p>
              </div>
            ))
          )}

          {/* Submit Answer Input */}
          <form onSubmit={handleAnswerSubmit} className="mt-2 flex gap-2">
            <input
              type="text"
              value={answerInput}
              onChange={(e) => setAnswerInput(e.target.value)}
              placeholder="Submit a structured answer or mentorship advice..."
              className="flex-1 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border-none text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              disabled={submittingAnswer || !answerInput.trim()}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs flex items-center gap-1 transition disabled:opacity-50"
            >
              <Send className="w-3 h-3" />
              Submit
            </button>
          </form>
        </div>
      )}

      {/* Modals */}
      <ApplyModal
        post={post}
        isOpen={isApplyModalOpen}
        onClose={() => setIsApplyModalOpen(false)}
        onApplicationSuccess={() => {
          if (onPostUpdated) onPostUpdated();
        }}
      />

      <ApplicantReviewModal
        postId={post.id}
        postTitle={post.title}
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        onApplicantSelected={() => {
          if (onPostUpdated) onPostUpdated();
        }}
      />
    </article>
  );
}
