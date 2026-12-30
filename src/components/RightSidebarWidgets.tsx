"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {Users,Calendar,GraduationCap,SearchCheck} from "lucide-react";
import {Avatar} from "@/components/Avatar";
import {useRecordList} from "@/hooks/useRecordList";
import {RecordLoadError} from "@/components/RecordLoadError";
import {uapUpdates} from "@/data/uap";
import {upcomingPublicEvents} from "@/data/bangladesh";

export function RightSidebarWidgets(){
  const peopleState=useRecordList("/api/users?availability=available_for_team","users");
  const teamsState=useRecordList("/api/teams?availability=open","teams");
  const people=peopleState.records.slice(0,3);
  const teams=teamsState.records.slice(0,2);
  const [events,setEvents]=useState<ReturnType<typeof upcomingPublicEvents>>([]);
  useEffect(()=>{setEvents(upcomingPublicEvents().slice(0,3));},[]);
  const card="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900";
  return <div className="space-y-4 text-sm">
    <section className={card}>
      <div className="flex justify-between gap-2 items-center mb-3"><h3 className="font-semibold flex gap-2 items-center"><Users className="w-4 h-4"/>Available contributors</h3><Link href="/people" className="text-xs text-indigo-600">View all</Link></div>
      {peopleState.error ? <RecordLoadError compact message="Contributor records unavailable." retry={peopleState.refresh}/> : peopleState.loading ? <p className="text-xs text-slate-500">Loading contributors…</p> : people.length ? people.map(p=><Link key={p.id} className="flex gap-2 items-center py-2 min-w-0" href={`/profile/${p.id}`}><Avatar src={p.avatarUrl} name={p.fullName} className="w-8 h-8 rounded-full"/><div className="min-w-0"><p className="text-sm font-medium truncate">{p.fullName}</p><p className="text-xs text-slate-500 truncate">{p.university||p.headline||"Community member"}</p></div></Link>) : <p className="text-xs text-slate-500">No available contributor profiles to show yet.</p>}
    </section>
    <section className={card}>
      <div className="flex justify-between gap-2 items-center mb-3"><h3 className="font-semibold">Open teams</h3><Link href="/teams" className="text-xs text-indigo-600">Discover</Link></div>
      {teamsState.error ? <RecordLoadError compact message="Team records unavailable." retry={teamsState.refresh}/> : teamsState.loading ? <p className="text-xs text-slate-500">Loading teams…</p> : teams.length?teams.map(t=><Link key={t.id} href={`/teams/${t.id}`} className="block border-t border-slate-200 dark:border-slate-800 py-2"><p className="font-medium">{t.name}</p><p className="text-xs text-slate-500">{t.specialization}</p></Link>):<p className="text-xs text-slate-500">No open teams to show yet.</p>}
    </section>
    <section className={card}><div className="flex justify-between items-center gap-2 mb-3"><h3 className="font-semibold">UAP updates</h3><Link href="/campuses/uap" className="text-xs text-indigo-700 dark:text-indigo-300">View all</Link></div>{uapUpdates.slice(0,3).map(u=><a key={u.id} href={u.url} target="_blank" rel="noreferrer" className="block py-2 border-t border-slate-200 dark:border-slate-800 hover:underline"><p className="font-medium text-xs">{u.title}</p><p className="text-xs text-slate-500 mt-1">{u.dateLabel}</p></a>)}</section>
    <section className={card}>
      <div className="flex justify-between gap-2 items-center mb-3"><h3 className="font-semibold flex items-center gap-2"><Calendar className="w-4 h-4"/>Campus events</h3><Link href="/events" className="text-xs text-indigo-600">Explore</Link></div>
      {events.length?events.map(e=><a key={e.id} href={e.officialLink} target="_blank" rel="noreferrer" className="block border-t border-slate-200 dark:border-slate-800 py-2"><p className="font-medium text-xs">{e.title}</p><p className="text-xs text-slate-500 mt-1">{e.dateLabel} · Official listing</p></a>):<p className="text-xs text-slate-500">No upcoming public announcements in the current snapshot.</p>}
    </section>
    <section className={card}><Link href="/campuses" className="flex gap-2 items-center font-medium"><GraduationCap className="w-4 h-4 text-indigo-600"/>Bangladesh campus directory</Link><Link href="/ai-match" className="flex gap-2 items-center mt-4 font-medium"><SearchCheck className="w-4 h-4 text-indigo-600"/>Match requests and skills</Link></section>
  </div>
}
