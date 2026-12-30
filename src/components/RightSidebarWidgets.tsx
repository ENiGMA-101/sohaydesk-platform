"use client";

import React from "react";
import Link from "next/link";
import { Users, UsersRound, Calendar, ArrowUpRight, Flame, Sparkles } from "lucide-react";

export function RightSidebarWidgets() {
  const suggestedPeople = [
    {
      name: "Tanvir Hasan",
      university: "BUET CSE '21",
      role: "Backend & Systems",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100",
      rank: "Advanced",
      href: "/people",
    },
    {
      name: "Sumaiya Akter",
      university: "DU Fine Arts '20",
      role: "UI/UX & Brand Design",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100",
      rank: "Skilled",
      href: "/people",
    },
    {
      name: "Dr. Sadia Afroze",
      university: "Ex-BUET Fellow",
      role: "Principal AI Architect",
      avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100",
      rank: "Elite",
      href: "/people",
    },
  ];

  const suggestedTeams = [
    {
      name: "Team Nexus",
      specialization: "BUET + DU + NSU + BRAC",
      reputation: 480,
      href: "/teams",
    },
    {
      name: "SUST CodeCrafters",
      specialization: "Bangla NLP & Computer Vision",
      reputation: 340,
      href: "/teams",
    },
  ];

  const upcomingEvents = [
    {
      title: "BUET CSE Fest Hackathon 2026",
      date: "March 20-22",
      seats: "70 seats left",
      href: "/events",
    },
    {
      title: "NSU Tech Summit & Career Fair",
      date: "March 28",
      seats: "Free Entry",
      href: "/events",
    },
  ];

  return (
    <div className="space-y-4 text-xs">
      {/* Recommended People */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-3">
          <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-indigo-600" />
            Recommended Talent
          </span>
          <Link href="/people" className="text-[11px] text-indigo-600 hover:underline">
            View all
          </Link>
        </div>

        <div className="space-y-3">
          {suggestedPeople.map((person, i) => (
            <Link
              key={i}
              href={person.href}
              className="flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition"
            >
              <img src={person.avatar} alt={person.name} className="w-8 h-8 rounded-full object-cover" />
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-slate-900 dark:text-white truncate">{person.name}</p>
                <p className="text-[11px] text-slate-500 truncate">{person.university}</p>
              </div>
              <span className="px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-semibold text-[10px]">
                {person.rank}
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* Cross-University Teams */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-3">
          <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <UsersRound className="w-3.5 h-3.5 text-emerald-600" />
            Featured Teams
          </span>
          <Link href="/teams" className="text-[11px] text-indigo-600 hover:underline">
            Discover
          </Link>
        </div>

        <div className="space-y-2.5">
          {suggestedTeams.map((team, i) => (
            <Link
              key={i}
              href={team.href}
              className="block p-2 rounded-xl bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 transition"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 dark:text-white">{team.name}</span>
                <span className="text-[10px] font-semibold text-emerald-600 flex items-center gap-0.5">
                  <Flame className="w-3 h-3" />
                  {team.reputation} Rep
                </span>
              </div>
              <p className="text-[11px] text-slate-500 truncate mt-0.5">{team.specialization}</p>
            </Link>
          ))}
        </div>
      </div>

      {/* Upcoming Events */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-3">
          <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-amber-600" />
            University Events
          </span>
          <Link href="/events" className="text-[11px] text-indigo-600 hover:underline">
            Explore
          </Link>
        </div>

        <div className="space-y-2.5">
          {upcomingEvents.map((ev, i) => (
            <Link
              key={i}
              href={ev.href}
              className="block p-2 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-indigo-200 transition"
            >
              <p className="font-semibold text-slate-900 dark:text-white truncate">{ev.title}</p>
              <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1">
                <span>{ev.date}</span>
                <span className="text-emerald-600 font-medium">{ev.seats}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* AI Assistant Banner */}
      <Link
        href="/ai-match"
        className="block p-4 rounded-2xl bg-gradient-to-br from-indigo-600 to-indigo-800 text-white shadow-sm transition hover:scale-[1.02]"
      >
        <div className="flex items-center gap-2 mb-1.5">
          <Sparkles className="w-4 h-4 text-emerald-300" />
          <span className="font-bold text-xs">AI Match & Semantic Search</span>
        </div>
        <p className="text-[11px] text-indigo-100 leading-relaxed">
          Match problems with multidisciplinary student teams using natural language in Bangla or English.
        </p>
      </Link>
    </div>
  );
}
