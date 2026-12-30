"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { SohayLogo } from "@/components/SohayLogo";
import {
  ArrowRight,
  Sparkles,
  HelpCircle,
  Users,
  Award,
  Calendar,
  CheckCircle,
  Shield,
  Layers,
  HeartHandshake,
  Compass,
  Coins,
  Flame,
  Code2,
  Building2,
  ChevronRight,
} from "lucide-react";

export default function LandingPage() {
  const [helpPosts, setHelpPosts] = useState<any[]>([]);
  const [featuredTeams, setFeaturedTeams] = useState<any[]>([]);
  const [eventsList, setEventsList] = useState<any[]>([]);
  const [partners, setPartners] = useState<any[]>([]);

  useEffect(() => {
    // Load sample showcase data
    fetch("/api/posts?category=help&status=approved")
      .then((r) => r.json())
      .then((d) => setHelpPosts((d.posts || []).slice(0, 3)))
      .catch(console.error);

    fetch("/api/teams")
      .then((r) => r.json())
      .then((d) => setFeaturedTeams((d.teams || []).slice(0, 2)))
      .catch(console.error);

    fetch("/api/events")
      .then((r) => r.json())
      .then((d) => setEventsList((d.events || []).slice(0, 3)))
      .catch(console.error);

    fetch("/api/partners")
      .then((r) => r.json())
      .then((d) => setPartners(d.partners || []))
      .catch(console.error);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans selection:bg-indigo-500 selection:text-white">
      {/* Top Notice: Sample Data Clarification */}
      <div className="bg-slate-900 text-slate-300 text-xs py-1.5 px-4 text-center border-b border-slate-800">
        <span className="font-semibold text-emerald-400">Notice:</span> Fictional Bangladesh demonstration accounts & sample data are displayed for prototype evaluation.
      </div>

      {/* Navigation */}
      <nav className="sticky top-0 z-40 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 h-16 flex items-center justify-between px-4 sm:px-8 max-w-7xl mx-auto">
        <SohayLogo size="md" showTagline={true} />

        <div className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
          <Link href="/help-requests" className="hover:text-indigo-600 transition">
            Help Requests
          </Link>
          <Link href="/teams" className="hover:text-indigo-600 transition">
            Cross-University Teams
          </Link>
          <Link href="/people" className="hover:text-indigo-600 transition">
            Talent Discovery
          </Link>
          <Link href="/events" className="hover:text-indigo-600 transition">
            Events
          </Link>
          <Link href="/leaderboard" className="hover:text-indigo-600 transition">
            Leaderboard
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            Log in
          </Link>
          <Link
            href="/dashboard"
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-xs transition flex items-center gap-1.5"
          >
            <span>Enter App</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-16 pb-20 px-4 sm:px-8 max-w-7xl mx-auto text-center overflow-hidden">
        {/* Decorative ambient gradients */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-indigo-500/10 to-emerald-500/10 blur-3xl pointer-events-none rounded-full" />

        <div className="relative z-10 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 text-xs font-semibold mb-6">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <span>AI-Powered Community Collaboration Platform for Bangladesh</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black text-slate-900 dark:text-white tracking-tight leading-tight sm:leading-tight">
            Real Problems. <br className="hidden sm:block" />
            <span className="text-indigo-600 dark:text-indigo-400">Real People.</span> Real Impact.
          </h1>

          <p className="mt-6 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
            Connect with students, professionals, and communities across Bangladesh. Solve meaningful problems, build practical skills, and get recognized through evidence-based contributions.
          </p>

          {/* Central Philosophy Pill */}
          <div className="mt-6 p-3 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-xs inline-block text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300">
            <strong className="text-indigo-600">Core Philosophy:</strong> Real Problems → Collaborative Solutions → Verified Contributions → Professional Recognition.
          </div>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/dashboard"
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md transition flex items-center justify-center gap-2"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/help-requests"
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-sm transition flex items-center justify-center gap-2"
            >
              <Compass className="w-4 h-4 text-emerald-600" />
              <span>Explore Opportunities</span>
            </Link>
          </div>
        </div>

        {/* Realistic Demo Highlights Banner */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto text-left">
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="text-indigo-600 font-bold text-2xl">12+</div>
            <div className="text-xs text-slate-500 font-medium">Public & Private Universities</div>
            <div className="text-[10px] text-slate-400 mt-1">BUET, DU, NSU, BRACU, SUST...</div>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="text-emerald-600 font-bold text-2xl">100%</div>
            <div className="text-xs text-slate-500 font-medium">Verified Contributions</div>
            <div className="text-[10px] text-slate-400 mt-1">Owner verified task completion</div>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="text-amber-500 font-bold text-2xl">Non-Monetary</div>
            <div className="text-xs text-slate-500 font-medium">Merit Recognition Ledger</div>
            <div className="text-[10px] text-slate-400 mt-1">Merit Coins & Experience Points (XP)</div>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="text-purple-600 font-bold text-2xl">Cross-Uni</div>
            <div className="text-xs text-slate-500 font-medium">Multidisciplinary Teams</div>
            <div className="text-[10px] text-slate-400 mt-1">Engineering + Design + Business</div>
          </div>
        </div>
      </section>

      {/* How It Works: Individual & Team Workflow */}
      <section className="py-16 bg-white dark:bg-slate-900/50 border-y border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              The Collaborative Lifecycle
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              From community problem statement to verified professional merit.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 flex items-center justify-center font-bold">
                1
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">Post Real Problem</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Local businesses, clubs, or researchers post requests for web systems, data analysis, or social relief.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center font-bold">
                2
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">Apply Individually or as Team</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Submit proposals with estimated timelines, authorized CVs, and multidisciplinary cross-university member snapshots.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-600 flex items-center justify-center font-bold">
                3
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">Execute & Submit Evidence</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Work begins with clear instructions. Submit live staging links, GitHub repositories, or field documentation.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-600 flex items-center justify-center font-bold">
                4
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">Verification & Merit Rewards</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Post owner reviews and verifies completion. Merit Coins and XP are awarded, updating professional portfolios and ranks.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Community Help Requests */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
              <HelpCircle className="w-6 h-6 text-indigo-600" />
              Community Help Requests
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Active problems waiting for talented students and problem solvers.
            </p>
          </div>

          <Link
            href="/help-requests"
            className="text-xs font-semibold text-indigo-600 hover:underline flex items-center gap-1"
          >
            <span>View all requests</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {helpPosts.map((post) => (
            <div
              key={post.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span
                    className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                      post.paidType === "paid" ? "bg-emerald-100 text-emerald-800" : "bg-blue-100 text-blue-800"
                    }`}
                  >
                    {post.paidType === "paid" ? post.budget || "Paid" : "Volunteer"}
                  </span>
                  <span className="text-[11px] text-slate-400">{post.location}</span>
                </div>

                <h3 className="font-bold text-sm text-slate-900 dark:text-white line-clamp-2">
                  {post.title}
                </h3>
                <p className="mt-2 text-xs text-slate-500 line-clamp-3 leading-relaxed">
                  {post.description}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-[11px] text-slate-400">By {post.authorName}</span>
                <Link
                  href="/help-requests"
                  className="px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 font-semibold text-xs hover:bg-indigo-100 transition"
                >
                  Inspect & Apply
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Cross-University Teams */}
      <section className="py-16 bg-white dark:bg-slate-900/50 border-y border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Users className="w-6 h-6 text-emerald-600" />
                Featured Cross-University Teams
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Combining complementary engineering, design, and business skills from universities across Bangladesh.
              </p>
            </div>

            <Link href="/teams" className="text-xs font-semibold text-indigo-600 hover:underline flex items-center gap-1">
              <span>Explore Teams</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {featuredTeams.map((team) => (
              <div
                key={team.id}
                className="bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-base font-bold text-slate-900 dark:text-white">{team.name}</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                      {team.reputationScore} Reputation
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                    {team.description}
                  </p>

                  <div className="mb-4">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                      Participating Members ({team.members?.length || 4}):
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {(team.members || []).map((m: any, i: number) => (
                        <span
                          key={i}
                          className="px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-700 dark:text-slate-300"
                        >
                          <strong>{m.fullName}</strong> ({m.roleTitle}) — {m.university?.split(" ")[0]}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
                  <span className="text-xs text-slate-500">Lead: {team.leaderName}</span>
                  <Link
                    href={`/teams/${team.id}`}
                    className="text-xs font-semibold text-indigo-600 hover:underline flex items-center gap-1"
                  >
                    Team Profile <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Upcoming University Events */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Calendar className="w-6 h-6 text-amber-600" />
              Upcoming University Events
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Hackathons, career fairs, and technical workshops in Bangladesh.
            </p>
          </div>

          <Link href="/events" className="text-xs font-semibold text-indigo-600 hover:underline flex items-center gap-1">
            <span>View all events</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {eventsList.map((ev) => (
            <div
              key={ev.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs flex flex-col justify-between"
            >
              <img src={ev.coverImage} alt={ev.title} className="w-full h-36 object-cover" />
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                    <span className="font-semibold text-indigo-600">{ev.eventDate}</span>
                    <span>{ev.registrationFee}</span>
                  </div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white line-clamp-2">
                    {ev.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">{ev.university}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-[11px] text-emerald-600 font-medium">
                    {ev.availableSeats - ev.enrolledSeats} seats left
                  </span>
                  <Link
                    href="/events"
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white font-semibold text-xs hover:bg-indigo-700 transition"
                  >
                    Enroll Now
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Collaboration Partners Section */}
      <section className="py-16 bg-slate-100/60 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 text-center">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
            Collaboration Partners & Student Computing Clubs
          </h2>
          <p className="text-xs text-slate-500 max-w-xl mx-auto mb-8">
            Empowering students with verified university events, mentorship networks, and career pathways.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {partners.map((p) => (
              <div
                key={p.id}
                className="p-4 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center text-center shadow-2xs"
              >
                <img src={p.logoUrl} alt={p.name} className="w-10 h-10 rounded-full object-cover mb-2" />
                <span className="font-bold text-xs text-slate-900 dark:text-white line-clamp-2">
                  {p.name}
                </span>
                <span className="text-[10px] text-slate-400 capitalize mt-1">
                  {p.category.replace("_", " ")}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 text-xs py-12 px-4 sm:px-8 border-t border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col items-center md:items-start gap-2">
            <SohayLogo size="md" />
            <p className="text-slate-500 max-w-sm text-center md:text-left">
              AI-Powered Community Collaboration, Cross-University Networking, Skill Development and Merit-Based Professional Platform for Bangladesh.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-slate-300 font-medium">
            <Link href="/dashboard" className="hover:text-white">
              Dashboard
            </Link>
            <Link href="/help-requests" className="hover:text-white">
              Help Requests
            </Link>
            <Link href="/forum" className="hover:text-white">
              Forum
            </Link>
            <Link href="/teams" className="hover:text-white">
              Teams
            </Link>
            <Link href="/events" className="hover:text-white">
              Events
            </Link>
            <Link href="/leaderboard" className="hover:text-white">
              Leaderboard
            </Link>
            <Link href="/ai-match" className="hover:text-white">
              AI Match
            </Link>
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-8 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-slate-500 gap-2">
          <span>© 2026 SohayDesk Bangladesh. Connect. Collaborate. Contribute.</span>
          <span>Sample prototype data clearly identified. Built for university & community empowerment.</span>
        </div>
      </footer>
    </div>
  );
}
