"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { SohayLogo } from "@/components/SohayLogo";
import {
  ArrowRight,
  SearchCheck,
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
      <div className="bg-slate-900 text-slate-300 text-xs py-1 px-4 text-center border-b border-slate-800">
        <span className="font-semibold text-emerald-400">Notice:</span> Fictional Bangladesh demonstration accounts & sample data are displayed for prototype evaluation.
      </div>

      {/* Navigation */}
      <nav className="sticky top-0 z-40 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 h-16 flex items-center justify-between gap-2 px-4 sm:px-8 max-w-7xl mx-auto">
        <SohayLogo size="md" showTagline={true} />

        <div className="hidden xl:flex items-center gap-4 text-sm font-medium text-slate-600 dark:text-slate-300">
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

        <div className="flex items-center gap-1 sm:gap-3 shrink-0">
          <Link
            href="/login"
            className="px-2 sm:px-4 py-2 whitespace-nowrap rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            Log in
          </Link>
          <Link
            href="/dashboard"
            className="px-3 sm:px-4 py-2 whitespace-nowrap rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition flex items-center gap-2"
          >
            <span>Workspace</span>
            <ArrowRight className="hidden sm:block w-4 h-4" />
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-12 pb-12 sm:pt-20 sm:pb-16">
        <div className="grid lg:grid-cols-[0.95fr_1.05fr] gap-8 lg:gap-12 items-center">
          <div className="max-w-xl">
            <p className="flex items-center gap-2 text-sm text-indigo-700 dark:text-indigo-300 mb-5">
              <span className="w-2 h-2 bg-indigo-600 rounded-full" />
              A campus collaboration network for Bangladesh
            </p>
            <h1 className="text-4xl sm:text-5xl xl:text-6xl font-medium text-slate-900 dark:text-white tracking-tight leading-[1.08]">
              Find the people to solve real problems.
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-slate-600 dark:text-slate-300">
              Connect with students, professionals and communities across Bangladesh. Work on practical projects, build skills and earn recognition for verified contributions.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/dashboard" className="inline-flex items-center gap-2 min-h-12 px-5 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white font-medium transition-colors">
                Open workspace <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/help-requests" className="inline-flex items-center gap-2 min-h-12 px-5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium transition-colors">
                Browse help requests
              </Link>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <p className="text-xs text-slate-500">SohayDesk workspace</p>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Community opportunities</h2>
              </div>
              <Link href="/help-requests" className="text-sm text-indigo-700 dark:text-indigo-300">View all <span aria-hidden="true">↗</span></Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-[136px_1fr]">
              <div className="hidden sm:block p-3 border-r border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs">
                <div className="space-y-2">
                  <Link href="/help-requests" className="flex items-center gap-2 rounded-md bg-indigo-100 dark:bg-indigo-950 px-2 py-2 text-indigo-800 dark:text-indigo-200"><HelpCircle className="w-4 h-4" /> Requests</Link>
                  <Link href="/teams" className="flex items-center gap-2 rounded-md px-2 py-2"><Users className="w-4 h-4" /> Teams</Link>
                  <Link href="/events" className="flex items-center gap-2 rounded-md px-2 py-2"><Calendar className="w-4 h-4" /> Events</Link>
                  <Link href="/leaderboard" className="flex items-center gap-2 rounded-md px-2 py-2"><Award className="w-4 h-4" /> Merit</Link>
                </div>
              </div>
              <div className="p-4 space-y-3 min-w-0">
                {helpPosts.length > 0 ? helpPosts.slice(0, 3).map((post) => (
                  <Link key={post.id} href="/help-requests" className="block rounded-lg border border-slate-200 dark:border-slate-800 p-4 hover:border-indigo-400 transition-colors">
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                      <span className="w-2 h-2 rounded-full bg-indigo-600 shrink-0" />
                      {post.paidType === "paid" ? "Paid opportunity" : "Volunteer opportunity"}
                      {post.location && <span className="ml-auto truncate">{post.location}</span>}
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white line-clamp-2">{post.title}</h3>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 line-clamp-2">{post.description}</p>
                  </Link>
                )) : (
                  <div className="p-4 space-y-4">
                    <p className="text-sm text-slate-600 dark:text-slate-400">Connect with your next project through the community feed.</p>
                    {[
                      { title: "Find a problem to solve", text: "Browse paid and volunteer requests", href: "/help-requests", icon: HelpCircle },
                      { title: "Build a cross-university team", text: "Find collaborators with complementary skills", href: "/teams", icon: Users },
                      { title: "Document your contribution", text: "Track tasks and earn verified merit", href: "/tasks", icon: CheckCircle },
                    ].map(({ title, text, href, icon: Icon }) => (
                      <Link key={href} href={href} className="flex gap-3 items-start border-t border-slate-200 dark:border-slate-800 pt-3">
                        <Icon className="w-5 h-5 shrink-0 text-indigo-600 dark:text-indigo-400" />
                        <div><p className="text-sm font-medium">{title}</p><p className="text-xs text-slate-500 mt-1">{text}</p></div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="flex flex-wrap gap-2 items-center text-xs text-slate-500 px-5 py-3 border-t border-slate-200 dark:border-slate-800">
              <CheckCircle className="w-4 h-4 text-emerald-600" /> Project completion is verified by the request owner
            </div>
          </div>
        </div>
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 border-t border-slate-200 dark:border-slate-800 pt-6">
          {[
            ["Cross-campus", "Connect across universities"],
            ["Verified", "Submit evidence of completed work"],
            ["Merit-based", "Track points and recognition"],
            ["Multidisciplinary", "Combine skills in project teams"],
          ].map(([title, description]) => (
            <div key={title} className="border-l border-slate-200 dark:border-slate-800 pl-4">
              <p className="text-lg font-medium text-slate-900 dark:text-white">{title}</p>
              <p className="text-sm text-slate-500 mt-1">{description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works: Individual & Team Workflow */}
      <section className="py-16 bg-white dark:bg-slate-900/50 border-y border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="max-w-2xl mb-8">
            <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white">
              How SohayDesk works
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              From community problem statement to verified professional merit.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="w-10 h-10 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-600 flex items-center justify-center font-semibold">
                1
              </div>
              <h3 className="font-semibold text-sm text-slate-900 dark:text-white">Post a problem</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Local businesses, clubs, or researchers post requests for web systems, data analysis, or social relief.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center font-semibold">
                2
              </div>
              <h3 className="font-semibold text-sm text-slate-900 dark:text-white">Apply alone or as a team</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Submit proposals with estimated timelines, authorized CVs, and multidisciplinary cross-university member snapshots.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center font-semibold">
                3
              </div>
              <h3 className="font-semibold text-sm text-slate-900 dark:text-white">Complete work and submit evidence</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Work begins with clear instructions. Submit live staging links, GitHub repositories, or field documentation.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center font-semibold">
                4
              </div>
              <h3 className="font-semibold text-sm text-slate-900 dark:text-white">Verify and award merit</h3>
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
            <h2 className="text-2xl font-semibold text-slate-900 dark:text-white flex items-center gap-2">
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
          {helpPosts.length === 0 && <p className="col-span-full text-sm text-slate-500 py-4">No approved help requests are available right now.</p>}
            {helpPosts.map((post) => (
            <div
              key={post.id}
              className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-semibold  ${
                      post.paidType === "paid" ? "bg-emerald-100 text-emerald-800" : "bg-blue-100 text-blue-800"
                    }`}
                  >
                    {post.paidType === "paid" ? post.budget || "Paid" : "Volunteer"}
                  </span>
                  <span className="text-xs text-slate-400">{post.location}</span>
                </div>

                <h3 className="font-semibold text-sm text-slate-900 dark:text-white line-clamp-2">
                  {post.title}
                </h3>
                <p className="mt-2 text-xs text-slate-500 line-clamp-3 leading-relaxed">
                  {post.description}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs text-slate-400">By {post.authorName}</span>
                <Link
                  href="/help-requests"
                  className="px-3 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 font-semibold text-xs hover:bg-indigo-100 transition"
                >
                  View request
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
              <h2 className="text-2xl font-semibold text-slate-900 dark:text-white flex items-center gap-2">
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
            {featuredTeams.length === 0 && <p className="col-span-full text-sm text-slate-500 py-4">No teams are available right now.</p>}
            {featuredTeams.map((team) => (
              <div
                key={team.id}
                className="bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-base font-semibold text-slate-900 dark:text-white">{team.name}</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-xs font-semibold">
                      {team.reputationScore} Reputation
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                    {team.description}
                  </p>

                  <div className="mb-4">
                    <span className="text-xs font-semibold text-slate-500 block mb-1.5">
                      Participating Members ({team.members?.length || 0}):
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {(team.members || []).map((m: any, i: number) => (
                        <span
                          key={i}
                          className="px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300"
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
            <h2 className="text-2xl font-semibold text-slate-900 dark:text-white flex items-center gap-2">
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
          {eventsList.length === 0 && <p className="col-span-full text-sm text-slate-500 py-4">No upcoming events are available right now.</p>}
            {eventsList.map((ev) => (
            <div
              key={ev.id}
              className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col justify-between"
            >
              <img src={ev.coverImage} alt={ev.title} className="w-full h-36 object-cover" />
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                    <span className="font-semibold text-indigo-600">{ev.eventDate}</span>
                    <span>{ev.registrationFee}</span>
                  </div>
                  <h3 className="font-semibold text-sm text-slate-900 dark:text-white line-clamp-2">
                    {ev.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">{ev.university}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-xs text-emerald-600 font-medium">
                    {ev.availableSeats - ev.enrolledSeats} seats left
                  </span>
                  <Link
                    href="/events"
                    className="px-3 py-1 rounded-lg bg-indigo-600 text-white font-semibold text-xs hover:bg-indigo-700 transition"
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
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
            Collaboration Partners & Student Computing Clubs
          </h2>
          <p className="text-xs text-slate-500 max-w-xl mx-auto mb-8">
            Empowering students with verified university events, mentorship networks, and career pathways.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {partners.length === 0 && <p className="col-span-full text-sm text-slate-500 py-4">No partners are listed right now.</p>}
            {partners.map((p) => (
              <div
                key={p.id}
                className="p-4 rounded-lg bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center text-center"
              >
                <img src={p.logoUrl} alt={p.name} className="w-10 h-10 rounded-full object-cover mb-2" />
                <span className="font-semibold text-xs text-slate-900 dark:text-white line-clamp-2">
                  {p.name}
                </span>
                <span className="text-xs text-slate-400 capitalize mt-1">
                  {p.category.replace("_", " ")}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 text-xs py-12 px-4 sm:px-8 border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col items-center md:items-start gap-2">
            <SohayLogo size="md" />
            <p className="text-slate-500 max-w-sm text-center md:text-left">
              Campus collaboration, project teams, skills and merit-based recognition in Bangladesh.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-slate-600 dark:text-slate-300 font-medium">
            <Link href="/dashboard" className="hover:text-indigo-700 dark:hover:text-white">
              Dashboard
            </Link>
            <Link href="/help-requests" className="hover:text-indigo-700 dark:hover:text-white">
              Help Requests
            </Link>
            <Link href="/forum" className="hover:text-indigo-700 dark:hover:text-white">
              Forum
            </Link>
            <Link href="/teams" className="hover:text-indigo-700 dark:hover:text-white">
              Teams
            </Link>
            <Link href="/events" className="hover:text-indigo-700 dark:hover:text-white">
              Events
            </Link>
            <Link href="/leaderboard" className="hover:text-indigo-700 dark:hover:text-white">
              Leaderboard
            </Link>
            <Link href="/ai-match" className="hover:text-indigo-700 dark:hover:text-white">
              AI Match
            </Link>
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between text-slate-500 gap-2">
          <span>© 2026 SohayDesk Bangladesh. Connect. Collaborate. Contribute.</span>
          <span>Sample prototype data clearly identified. Built for university & community empowerment.</span>
        </div>
      </footer>
    </div>
  );
}
