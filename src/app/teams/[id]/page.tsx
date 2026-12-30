"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { DashboardLayout } from "@/components/DashboardLayout";
import { RightSidebarWidgets } from "@/components/RightSidebarWidgets";
import { useAuth } from "@/context/AuthContext";
import {
  UsersRound,
  UserPlus,
  Flame,
  Award,
  CheckCircle,
  Briefcase,
  GraduationCap,
  Send,
  X,
  Plus,
} from "lucide-react";

export default function TeamDetailPage() {
  const params = useParams();
  const teamId = params?.id as string;
  const { user } = useAuth();

  const [teamData, setTeamData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [roleOffered, setRoleOffered] = useState("Frontend Engineer");
  const [inviteLoading, setInviteLoading] = useState(false);
  const [inviteMsg, setInviteMsg] = useState("");

  const fetchTeam = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/teams/${teamId}`);
      const data = await res.json();
      setTeamData(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (teamId) {
      fetchTeam();
    }
  }, [teamId]);

  const openInviteModal = async () => {
    setIsInviteOpen(true);
    try {
      const res = await fetch("/api/users");
      const data = await res.json();
      // filter out existing members
      const existingMemberIds = (teamData?.members || []).map((m: any) => m.userId);
      const eligible = (data.users || []).filter((u: any) => !existingMemberIds.includes(u.id));
      setAllUsers(eligible);
      if (eligible.length > 0) {
        setSelectedUserId(eligible[0].id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserId) return;

    try {
      setInviteLoading(true);
      const res = await fetch(`/api/teams/${teamId}/invite`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inviteeId: selectedUserId,
          roleOffered,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Invitation failed");
      }

      setInviteMsg("Invitation sent! The candidate has received an in-app notification.");
      setTimeout(() => {
        setIsInviteOpen(false);
        setInviteMsg("");
      }, 1500);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setInviteLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout rightSidebar={<RightSidebarWidgets />}>
        <div className="py-20 text-center text-xs text-slate-400">Loading team profile...</div>
      </DashboardLayout>
    );
  }

  if (!teamData?.team) {
    return (
      <DashboardLayout rightSidebar={<RightSidebarWidgets />}>
        <div className="p-8 text-center text-xs text-slate-400">Team not found.</div>
      </DashboardLayout>
    );
  }

  const team = teamData.team;
  const isLeader = user && user.id === team.leaderId;

  return (
    <DashboardLayout rightSidebar={<RightSidebarWidgets />}>
      <div className="space-y-6">
        {/* Team Banner Header */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <img
                src={team.logoUrl || "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=150"}
                alt={team.name}
                className="w-16 h-16 rounded-2xl object-cover border border-slate-200"
              />
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-black text-slate-900 dark:text-white">{team.name}</h1>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 font-bold text-xs flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5" /> {team.reputationScore} Rep
                  </span>
                </div>
                <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 mt-0.5">
                  {team.specialization}
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Team Leader: <strong>{team.leaderName}</strong> ({team.leaderUniversity?.split(" ")[0]})
                </p>
              </div>
            </div>

            {/* Leader Invite Button */}
            {isLeader && (
              <button
                onClick={openInviteModal}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-xs transition"
              >
                <UserPlus className="w-4 h-4" />
                <span>Invite New Member</span>
              </button>
            )}
          </div>

          <p className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {team.description}
          </p>

          {/* Collective Skills Tags */}
          {team.requiredSkills && team.requiredSkills.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-1.5 pt-3 border-t border-slate-100 dark:border-slate-800">
              <span className="text-[11px] font-bold text-slate-400 mr-1">Collective Stack:</span>
              {team.requiredSkills.map((sk: string, i: number) => (
                <span
                  key={i}
                  className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 text-xs font-medium"
                >
                  {sk}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Team Members List (Cross-University Roster) */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <UsersRound className="w-5 h-5 text-indigo-600" />
                Multidisciplinary Member Roster ({teamData.members?.length || 0}/{team.maxMembers})
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Representing complementary expertise across universities in Bangladesh.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(teamData.members || []).map((m: any) => (
              <div
                key={m.id}
                className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  <Link href={`/profile/${m.userId}`}>
                    <img
                      src={m.avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100"}
                      alt={m.fullName}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  </Link>
                  <div>
                    <Link
                      href={`/profile/${m.userId}`}
                      className="font-bold text-slate-900 dark:text-white hover:text-indigo-600 transition"
                    >
                      {m.fullName}
                    </Link>
                    <p className="text-indigo-600 font-semibold text-[11px]">{m.roleTitle}</p>
                    <span className="text-slate-400 text-[10px]">
                      {m.university || "University Student"} • Rank: {m.rank}
                    </span>
                  </div>
                </div>

                <Link
                  href={`/profile/${m.userId}`}
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-medium text-[11px] hover:bg-slate-50 transition"
                >
                  Inspect CV
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Team Tasks & Project Record */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-emerald-600" />
            Team Projects & Work Records ({teamData.tasks?.length || 0})
          </h2>

          {teamData.tasks && teamData.tasks.length > 0 ? (
            <div className="space-y-2.5">
              {teamData.tasks.map((tsk: any) => (
                <div
                  key={tsk.id}
                  className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/30 flex items-center justify-between text-xs"
                >
                  <div>
                    <strong className="text-slate-900 dark:text-white">{tsk.title}</strong>
                    <p className="text-slate-500 text-[11px] mt-0.5">{tsk.description}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 capitalize">
                    {tsk.status.replace("_", " ")}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400 py-3">No tasks recorded yet for this team.</p>
          )}
        </div>

        {/* Invite Member Modal */}
        {isInviteOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
            <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 text-xs">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-indigo-600" />
                  Invite Member to {team.name}
                </h3>
                <button onClick={() => setIsInviteOpen(false)}>
                  <X className="w-4 h-4 text-slate-400" />
                </button>
              </div>

              {inviteMsg && (
                <div className="mt-3 p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 text-xs">
                  {inviteMsg}
                </div>
              )}

              <form onSubmit={handleSendInvite} className="mt-4 space-y-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Select University Talent
                  </label>
                  <select
                    value={selectedUserId}
                    onChange={(e) => setSelectedUserId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  >
                    {allUsers.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.fullName} — {u.university?.split(" ")[0] || "University"} ({u.headline || "Talent"})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Role Title Offered
                  </label>
                  <input
                    type="text"
                    required
                    value={roleOffered}
                    onChange={(e) => setRoleOffered(e.target.value)}
                    placeholder="e.g. UI/UX Designer (DU), Backend Engineer (BUET)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setIsInviteOpen(false)}
                    className="px-3 py-1.5 rounded-xl text-slate-500 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={inviteLoading}
                    className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    {inviteLoading ? "Sending..." : "Dispatch Invitation"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
