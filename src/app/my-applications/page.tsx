"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/DashboardLayout";
import { RightSidebarWidgets } from "@/components/RightSidebarWidgets";
import { FileText, Clock, DollarSign, CheckCircle2, XCircle, Clock4, ArrowRight } from "lucide-react";

export default function MyApplicationsPage() {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMyApplications = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/applications?my=true");
      const data = await res.json();
      setApplications(data.applications || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyApplications();
  }, []);

  return (
    <DashboardLayout rightSidebar={<RightSidebarWidgets />}>
      <div className="space-y-5">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs">
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-600" />
            My Project Applications
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Track individual and team proposals submitted to community help requests.
          </p>
        </div>

        {loading ? (
          <div className="py-20 text-center text-xs text-slate-400">Loading your applications...</div>
        ) : applications.length === 0 ? (
          <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs text-slate-400 space-y-3">
            <p>You haven't submitted any work proposals yet.</p>
            <Link
              href="/help-requests"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white font-semibold"
            >
              Explore Open Requests
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {applications.map((app) => {
              const isAccepted = app.status === "accepted";
              const isRejected = app.status === "rejected";

              return (
                <div
                  key={app.id}
                  className={`p-5 rounded-2xl border text-xs transition ${
                    isAccepted
                      ? "border-emerald-300 bg-emerald-50/30 dark:bg-emerald-950/20"
                      : isRejected
                      ? "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 opacity-70"
                      : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                        Applied as {app.applicantType} • {new Date(app.createdAt).toLocaleDateString()}
                      </span>
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white">{app.postTitle}</h3>
                      <div className="flex items-center gap-3 mt-1.5 text-slate-500">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" /> {app.estimatedDuration}
                        </span>
                        <span className="flex items-center gap-1 text-emerald-600 font-semibold">
                          <DollarSign className="w-3.5 h-3.5" /> {app.proposedPrice}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold capitalize flex items-center gap-1.5 ${
                        isAccepted
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                          : isRejected
                          ? "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
                          : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                      }`}
                    >
                      {isAccepted && <CheckCircle2 className="w-3.5 h-3.5" />}
                      {isRejected && <XCircle className="w-3.5 h-3.5" />}
                      {!isAccepted && !isRejected && <Clock4 className="w-3.5 h-3.5" />}
                      {app.status}
                    </span>
                  </div>

                  <p className="mt-3 text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                    {app.proposal}
                  </p>

                  {isAccepted && (
                    <div className="mt-3 pt-3 border-t border-emerald-200 dark:border-emerald-800/50 flex items-center justify-between">
                      <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                        🎉 Proposal Accepted! Task has been initialized.
                      </span>
                      <Link
                        href="/tasks"
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white font-semibold flex items-center gap-1"
                      >
                        Go to Tasks <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
