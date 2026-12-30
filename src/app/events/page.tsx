"use client";

import React, { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { RightSidebarWidgets } from "@/components/RightSidebarWidgets";
import { Calendar, MapPin, Users, ExternalLink, CheckCircle2, Clock } from "lucide-react";

export default function EventsPage() {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [enrollMsg, setEnrollMsg] = useState("");

  const fetchEvents = async () => {
    try {
      setLoading(true);
      let url = `/api/events`;
      if (categoryFilter !== "all") url += `?category=${categoryFilter}`;
      const res = await fetch(url);
      const data = await res.json();
      setEvents(data.events || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [categoryFilter]);

  const handleEnroll = async (eventId: string) => {
    try {
      setEnrollMsg("");
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Enrollment failed");
      }

      setEnrollMsg(data.message || "Enrolled successfully!");
      await fetchEvents();
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <DashboardLayout rightSidebar={<RightSidebarWidgets />}>
      <div className="space-y-5">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-amber-600" />
              Bangladesh University Events Hub
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Centralized calendar for Hackathons, Career Fairs, and Academic Competitions across BUET, DU, NSU, BRAC, SUST, and IUT.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <button
              onClick={() => setCategoryFilter("all")}
              className={`px-3 py-1.5 rounded-xl font-semibold transition ${
                categoryFilter === "all" ? "bg-indigo-600 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
              }`}
            >
              All Events
            </button>
            <button
              onClick={() => setCategoryFilter("hackathon")}
              className={`px-3 py-1.5 rounded-xl font-semibold transition ${
                categoryFilter === "hackathon" ? "bg-indigo-600 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
              }`}
            >
              Hackathons
            </button>
            <button
              onClick={() => setCategoryFilter("career_fair")}
              className={`px-3 py-1.5 rounded-xl font-semibold transition ${
                categoryFilter === "career_fair" ? "bg-indigo-600 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
              }`}
            >
              Career Fairs
            </button>
            <button
              onClick={() => setCategoryFilter("programming")}
              className={`px-3 py-1.5 rounded-xl font-semibold transition ${
                categoryFilter === "programming" ? "bg-indigo-600 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
              }`}
            >
              IUPC / Programming
            </button>
          </div>
        </div>

        {enrollMsg && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{enrollMsg}</span>
          </div>
        )}

        {loading ? (
          <div className="py-20 text-center text-xs text-slate-400">Loading university events...</div>
        ) : events.length === 0 ? (
          <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs text-slate-400">
            No events found in this category.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {events.map((ev) => (
              <div
                key={ev.id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs flex flex-col justify-between hover:border-slate-300 transition text-xs"
              >
                <div>
                  <img src={ev.coverImage} alt={ev.title} className="w-full h-40 object-cover" />
                  <div className="p-5 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 font-bold text-[10px] uppercase">
                        {ev.category.replace("_", " ")}
                      </span>
                      <span className="font-semibold text-slate-900 dark:text-white">{ev.registrationFee}</span>
                    </div>

                    <h3 className="font-bold text-sm text-slate-900 dark:text-white leading-snug">
                      {ev.title}
                    </h3>
                    <p className="text-slate-500 text-[11px]">
                      Organizer: <strong>{ev.organizer}</strong> • {ev.university}
                    </p>

                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                      {ev.description}
                    </p>

                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 space-y-1 text-[11px] text-slate-600 dark:text-slate-400">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Date: <strong>{ev.eventDate}</strong></span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-amber-500" />
                        <span>Registration Deadline: {ev.registrationDeadline}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>{ev.location}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-5 pt-0 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 mt-2">
                  <span className="text-[11px] text-slate-500">
                    Seats: <strong>{ev.enrolledSeats}/{ev.availableSeats}</strong> filled
                  </span>

                  <div className="flex items-center gap-2">
                    {ev.officialLink && (
                      <a
                        href={ev.officialLink}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 font-medium inline-flex items-center gap-1"
                      >
                        Official Site <ExternalLink className="w-3 h-3" />
                      </a>
                    )}

                    {ev.isEnrolledByMe ? (
                      <span className="px-3 py-1.5 rounded-lg bg-emerald-100 text-emerald-800 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Enrolled
                      </span>
                    ) : (
                      <button
                        onClick={() => handleEnroll(ev.id)}
                        className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition"
                      >
                        Enroll Now
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
