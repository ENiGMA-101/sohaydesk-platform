"use client";

import { DistrictSelect } from "@/components/BangladeshDirectory";
import { AvatarUpload } from "@/components/AvatarUpload";
import { roleLabel } from "@/lib/roles";
import { Avatar } from "@/components/Avatar";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { DashboardLayout } from "@/components/DashboardLayout";
import { RightSidebarWidgets } from "@/components/RightSidebarWidgets";
import { useAuth } from "@/context/AuthContext";
import {
  User,
  GraduationCap,
  Briefcase,
  MapPin,
  Calendar,
  Coins,
  Flame,
  Trophy,
  CheckCircle,
  FileText,
  Code,
  Share2,
  Globe,
  UsersRound,
  Edit3,
  Lock,
  Download,
  ShieldCheck,
  Check,
  Save,
} from "lucide-react";

export default function UserProfilePage() {
  const params = useParams();
  const targetId = params?.id as string;
  const { user: currentUser, refreshUser, loading: authLoading } = useAuth();

  const [profileData, setProfileData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);

  // Edit form state
  const [headline, setHeadline] = useState("");
  const [bio, setBio] = useState("");
  const [location, setLocation] = useState("");
  const [availability, setAvailability] = useState("available_for_work");
  const [cvVisibility, setCvVisibility] = useState("application_only");
  const [githubUrl, setGithubUrl] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [skillsText, setSkillsText] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const idToFetch = targetId || currentUser?.id;
      if (!idToFetch) return;

      const res = await fetch(`/api/users/${idToFetch}`);
      const data = await res.json();
      setProfileData(data);

      if (data.profile) {
        const p = data.profile;
        setHeadline(p.headline || "");
        setBio(p.bio || "");
        setLocation(p.location || "");
        setAvailability(p.availability || "available_for_work");
        setCvVisibility(p.cvVisibility || "application_only");
        setGithubUrl(p.githubUrl || "");
        setLinkedinUrl(p.linkedinUrl || "");
        setPortfolioUrl(p.portfolioUrl || "");
        setSkillsText((data.skills || []).map((s: any) => s.skillName).join(", "));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [targetId, currentUser]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const idToUpdate = targetId || currentUser?.id;
      const skillsList = skillsText.split(",").map((s) => s.trim()).filter(Boolean);

      const res = await fetch(`/api/users/${idToUpdate}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          headline,
          bio,
          location,
          availability,
          cvVisibility,
          githubUrl,
          linkedinUrl,
          portfolioUrl,
          skillsList,
        }),
      });

      if (res.ok) {
        setIsEditing(false);
        await fetchProfile();
        await refreshUser();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (!targetId && !authLoading && !currentUser) {
    return <DashboardLayout><p className="p-6 rounded-xl border border-slate-200 dark:border-slate-800">Please <a href="/login" className="text-indigo-700 dark:text-indigo-300 underline">sign in</a> to manage your profile.</p></DashboardLayout>;
  }
  if (loading || authLoading) {
    return (
      <DashboardLayout rightSidebar={<RightSidebarWidgets />}>
        <div className="py-20 text-center text-xs text-slate-400">Loading professional profile...</div>
      </DashboardLayout>
    );
  }

  if (!profileData?.profile) {
    return (
      <DashboardLayout rightSidebar={<RightSidebarWidgets />}>
        <div className="p-8 text-center text-xs text-slate-400">Profile not found.</div>
      </DashboardLayout>
    );
  }

  const p = profileData.profile;
  const isOwner = currentUser && currentUser.id === p.id;

  const availabilityBadge: Record<string, { label: string; color: string }> = {
    available_for_work: { label: "Available for Work", color: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" },
    available_for_team: { label: "Available for Team", color: "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300" },
    available_for_volunteering: { label: "Available for Volunteering", color: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300" },
    busy: { label: "Busy with Active Projects", color: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300" },
    unavailable: { label: "Unavailable", color: "bg-slate-100 text-slate-600" },
  };

  const avail = availabilityBadge[p.availability] || availabilityBadge.available_for_work;

  return (
    <DashboardLayout rightSidebar={<RightSidebarWidgets />}>
      <div className="space-y-6">
        {/* Cover & Main Card */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          {/* Cover Header with Bangladesh Geometric Accent */}
          <div className="h-32 sm:h-44 bg-indigo-800 relative">
            <div className="absolute right-4 top-4 flex items-center gap-2">
              <span className={`px-2 py-1 rounded-full text-xs font-semibold  ${avail.color}`}>
                {avail.label}
              </span>
              {isOwner && !isEditing && (
                <button
                  onClick={() => setIsEditing(true)}
                  className="px-3 py-1 bg-white text-slate-800 rounded-lg text-xs font-semibold flex items-center gap-1 hover:bg-white transition"
                >
                  <Edit3 className="w-3.5 h-3.5 text-indigo-600" />
                  Edit Profile
                </button>
              )}
            </div>
          </div>

          {/* Profile Header Details */}
          <div className="p-6 relative pt-0">
            <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 -mt-14 sm:-mt-16 mb-4">
              <div className="flex items-end gap-4">
                <div className="shrink-0"><Avatar src={p.avatarUrl} name={p.fullName} className="w-24 sm:w-28 h-24 sm:h-28 rounded-xl object-cover border-4 border-white dark:border-slate-900 bg-white" />{isOwner&&<AvatarUpload onSaved={async url=>{setProfileData((old:any)=>({...old,profile:{...old.profile,avatarUrl:url}}));await refreshUser();}}/>}</div>
                <div className="pb-1">
                  <div className="flex items-center gap-2">
                    <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white">
                      {p.fullName}
                    </h1>
                    {p.isStudentVerified && (
                      <span title="Student Identity Verified" className="text-emerald-600">
                        <ShieldCheck className="w-5 h-5 inline" />
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-indigo-600 dark:text-indigo-400 mt-0.5">
                    {p.headline || "Community Problem Solver & Contributor"}
                  </p>
                </div>
              </div>

              {/* Stats badges */}
              <div className="flex items-center gap-2 text-xs">
                <div className="p-2 px-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center">
                  <span className="text-xs text-slate-500 dark:text-slate-400 block">Merit level</span>
                  <strong className="font-semibold text-slate-900 dark:text-white">{p.rank}</strong>
                </div>
                <div className="p-2 px-3 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-center">
                  <span className="text-xs text-amber-600 block">Merit Coins</span>
                  <strong className="font-semibold text-amber-700 dark:text-amber-300 flex items-center justify-center gap-1">
                    <Coins className="w-3.5 h-3.5" />
                    {p.meritCoins}
                  </strong>
                </div>
                <div className="p-2 px-3 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-center">
                  <span className="text-xs text-indigo-600 block">Experience XP</span>
                  <strong className="font-semibold text-indigo-700 dark:text-indigo-300 flex items-center justify-center gap-1">
                    <Flame className="w-3.5 h-3.5" />
                    {p.xp}
                  </strong>
                </div>
              </div>
            </div>

            {/* University & Location meta */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 border-t border-slate-100 dark:border-slate-800 pt-3">
              {p.university && (
                <span className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-medium">
                  <GraduationCap className="w-4 h-4 text-indigo-600" />
                  {p.university}
                  {p.department ? ` (${p.department})` : ""}
                  {p.batch ? ` • ${p.batch}` : ""}
                </span>
              )}
              {p.location && (
                <span className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  {p.location}
                </span>
              )}
              <span className="capitalize text-slate-400">
                Access rank: {roleLabel(p.role)} {isOwner&&<a href="/account/role" className="ml-2 text-indigo-700 dark:text-indigo-300 underline">Verify / change role</a>}
              </span>
            </div>

            {/* Social Links & CV Button */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 mt-3 text-xs">
              <div className="flex items-center gap-3">
                {p.githubUrl && (
                  <a href={p.githubUrl} target="_blank" rel="noreferrer" className="text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-300 flex items-center gap-1">
                    <Code className="w-4 h-4" /> GitHub
                  </a>
                )}
                {p.linkedinUrl && (
                  <a href={p.linkedinUrl} target="_blank" rel="noreferrer" className="text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-300 flex items-center gap-1">
                    <Share2 className="w-4 h-4" /> LinkedIn
                  </a>
                )}
                {p.portfolioUrl && (
                  <a href={p.portfolioUrl} target="_blank" rel="noreferrer" className="text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-300 flex items-center gap-1">
                    <Globe className="w-4 h-4" /> Portfolio
                  </a>
                )}
              </div>

              {/* Download CV with visibility indicator */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">
                  CV Access: <strong className="capitalize">{p.cvVisibility.replace("_", " ")}</strong>
                </span>
                {p.cvUrl ? (
                  <a
                    href={p.cvUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-2 transition"
                  >
                    <Download className="w-3.5 h-3.5" /> Download CV (user-provided)
                  </a>
                ) : (
                  <span className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center gap-1">
                    <Lock className="w-3.5 h-3.5" /> CV Private / Application Only
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Editing Modal / Drawer if enabled */}
        {isEditing && (
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-indigo-200 dark:border-indigo-800 p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-semibold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-indigo-600" /> Edit Professional Profile
              </h3>
              <button onClick={() => setIsEditing(false)} className="text-xs text-slate-400 hover:underline">
                Cancel
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Headline</label>
                <input
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="e.g. Fullstack & AI Specialist | BUET CSE '21"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Biography</label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Share your academic background, passions, and contribution focus..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>

              <div><label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Bangladesh district</label><DistrictSelect value={location} onChange={setLocation} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Availability</label>
                  <select
                    value={availability}
                    onChange={(e) => setAvailability(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  >
                    <option value="available_for_work">Available for Work</option>
                    <option value="available_for_team">Available for Team</option>
                    <option value="available_for_volunteering">Available for Volunteering</option>
                    <option value="busy">Busy</option>
                    <option value="unavailable">Unavailable</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">CV Visibility Policy</label>
                  <select
                    value={cvVisibility}
                    onChange={(e) => setCvVisibility(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  >
                    <option value="application_only">Application-Only (Inspected upon proposal)</option>
                    <option value="public">Public (Visible to all community members)</option>
                    <option value="private">Private (Only me and administrators)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Skills & Interests (comma separated)
                </label>
                <input
                  type="text"
                  value={skillsText}
                  onChange={(e) => setSkillsText(e.target.value)}
                  placeholder="e.g. Next.js, PostgreSQL, UI/UX Design, Bangla NLP"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">GitHub URL</label>
                  <input
                    type="url"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    placeholder="https://github.com/..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">LinkedIn URL</label>
                  <input
                    type="url"
                    value={linkedinUrl}
                    onChange={(e) => setLinkedinUrl(e.target.value)}
                    placeholder="https://linkedin.com/in/..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Portfolio URL</label>
                  <input
                    type="url"
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-1 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-1 rounded-lg bg-indigo-600 text-white font-semibold flex items-center gap-2"
                >
                  <Save className="w-3.5 h-3.5" />
                  {saving ? "Saving..." : "Save Profile"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Biography & Skills Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Biography & Teams */}
          <div className="md:col-span-2 space-y-6">
            {/* Bio */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5">
              <h3 className="font-semibold text-sm text-slate-900 dark:text-white mb-2">About & Background</h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                {p.bio || "No biography provided yet."}
              </p>
            </div>

            {/* Verified Contribution History */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  Verified Contribution History ({profileData.contributions?.length || 0})
                </h3>
                <span className="text-xs text-slate-400">
                  Completed: {profileData.completedTasksCount} • Ongoing: {profileData.ongoingTasksCount}
                </span>
              </div>

              {profileData.contributions && profileData.contributions.length > 0 ? (
                <div className="space-y-2.5">
                  {profileData.contributions.map((c: any, i: number) => (
                    <div
                      key={i}
                      className="p-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <strong className="text-slate-900 dark:text-white">{c.taskTitle}</strong>
                          <span
                            className={`px-2 py-0.5 rounded text-xs font-semibold ${
                              c.verified
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {c.verified ? "Verified Complete" : c.status}
                          </span>
                        </div>
                        <p className="text-slate-500 text-xs mt-0.5">Role: {c.rolePerformed}</p>
                        {c.evidenceText && <p className="text-slate-600 text-xs mt-1">{c.evidenceText}</p>}
                      </div>

                      <div className="flex items-center gap-2 text-xs font-semibold">
                        <span className="text-amber-600">+{c.meritCoins} Coins</span>
                        <span className="text-indigo-600">+{c.xp} XP</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 py-4 text-center">
                  No task contributions recorded yet. Apply for open help requests to build your verified portfolio!
                </p>
              )}
            </div>

            {/* Team Memberships */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
              <h3 className="font-semibold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <UsersRound className="w-4 h-4 text-indigo-600" />
                Cross-University Team Memberships
              </h3>

              {profileData.teams && profileData.teams.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {profileData.teams.map((t: any, i: number) => (
                    <div
                      key={i}
                      className="p-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-xs"
                    >
                      <strong className="block text-slate-900 dark:text-white">{t.teamName}</strong>
                      <span className="text-indigo-600 text-xs font-medium">{t.roleTitle}</span>
                      <p className="text-slate-500 text-xs mt-1 truncate">{t.specialization}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 py-3">Not currently a member of any team.</p>
              )}
            </div>
          </div>

          {/* Right Column: Skills & Certificates */}
          <div className="space-y-6">
            {/* Skills Card */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
              <h3 className="font-semibold text-sm text-slate-900 dark:text-white">Skills & Specializations</h3>
              <div className="flex flex-wrap gap-2">
                {profileData.skills && profileData.skills.length > 0 ? (
                  profileData.skills.map((sk: any, i: number) => (
                    <span
                      key={i}
                      className="px-2 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-medium"
                    >
                      {sk.skillName}
                    </span>
                  ))
                ) : (
                  <p className="text-xs text-slate-400">No skills listed.</p>
                )}
              </div>
            </div>

            {/* Credentials (provider verification may be pending) */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
              <h3 className="font-semibold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-500" />
                Credentials & Certificates
              </h3>

              {profileData.certificates && profileData.certificates.length > 0 ? (
                <div className="space-y-2.5">
                  {profileData.certificates.map((cert: any, i: number) => (
                    <div
                      key={i}
                      className="p-3 rounded-lg border border-amber-100 dark:border-amber-950/50 bg-amber-50/40 dark:bg-amber-950/20 text-xs"
                    >
                      <strong className="block text-slate-900 dark:text-white">{cert.title}</strong>
                      <span className="text-amber-700 dark:text-amber-400 text-xs block">{cert.provider} · {cert.isVerified ? "Marked verified" : "Unverified"}</span>
                      <div className="mt-1.5 flex items-center justify-between text-xs text-slate-400 font-mono">
                        <span>Code: {cert.certificateCode}</span>
                        <span>{cert.issueDate}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 py-3">No certificates recorded yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
