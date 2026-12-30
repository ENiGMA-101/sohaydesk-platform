"use client";
import {useRecordList} from "@/hooks/useRecordList";
import {ExternalLink} from "lucide-react";
export function ExternalEventCards(){
 const {records,loading,error,refresh}=useRecordList("/api/external-events","events");
 return <section className="space-y-3"><div className="flex gap-3 items-center justify-between"><div><h2 className="text-xl font-semibold">Reviewed upcoming listings</h2><p className="text-xs text-slate-500">Cached public listings reviewed by an administrator. Online contests are labelled separately.</p></div><button onClick={refresh} className="text-sm px-3 py-1 rounded border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800">Refresh</button></div>
 {loading?<p className="text-sm text-slate-500">Loading cached events…</p>:error?<p className="text-sm text-slate-500">Cached event listings are unavailable. Official campus announcements above remain available.</p>:records.length===0?<p className="text-sm text-slate-500">No approved upcoming synced listings yet.</p>:<div className="grid sm:grid-cols-2 gap-3">{records.map(r=><article key={r.id} className="p-4 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-lg space-y-2"><p className="text-xs font-medium text-indigo-700 dark:text-indigo-300">{r.scope} · {r.source}</p><h3 className="font-semibold">{r.title}</h3><p className="text-sm">{r.startDate} · {r.location}</p><p className="text-xs text-slate-500">{r.dateLabel}</p><p className="text-sm text-slate-600 dark:text-slate-300">{r.description}</p><a href={r.url} target="_blank" rel="noreferrer" className="text-xs text-indigo-700 dark:text-indigo-300 flex items-center gap-1 hover:underline">Source / registration <ExternalLink className="w-3 h-3"/></a></article>)}</div>}
 </section>
}
