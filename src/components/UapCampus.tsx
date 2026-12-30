"use client";
import Link from "next/link";
import Image from "next/image";
import { ExternalLink, ArrowRight, MapPin } from "lucide-react";
import {uapPhoto,uapLinks,uapUpdates} from "@/data/uap";
import {useState} from "react";

export function UapFeature({hub=false}:{hub?:boolean}){
  return <section className="grid md:grid-cols-[1.25fr_1fr] gap-0 overflow-hidden border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900">
    <div className="p-5 sm:p-6 flex flex-col justify-center gap-3">
      <p className="text-sm font-semibold text-indigo-700 dark:text-indigo-300">Featured campus · UAP</p>
      <h2 className="text-2xl font-semibold">University of Asia Pacific</h2>
      <p className="text-sm text-slate-600 dark:text-slate-300 flex items-start gap-1.5"><MapPin className="w-4 h-4 shrink-0 mt-0.5"/>74/A Green Road, Farmgate, Dhaka</p>
      <p className="text-sm text-slate-600 dark:text-slate-300">Official notices, student resources, news and recent campus events.</p>
      {hub?<a className="inline-flex gap-2 items-center self-start px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium text-sm" href="https://uap-bd.edu/" target="_blank" rel="noreferrer">Official UAP website <ExternalLink className="w-4 h-4"/></a>:<Link className="inline-flex gap-2 items-center self-start px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium text-sm" href="/campuses/uap">Explore UAP <ArrowRight className="w-4 h-4"/></Link>}
    </div>
    <figure className="min-w-0 flex flex-col"><div className="relative h-48 md:h-auto md:flex-1 min-h-48"><Image src={uapPhoto.path} alt={uapPhoto.title} fill sizes="(max-width: 768px) 100vw, 400px" className="object-cover"/></div><figcaption className="p-2 text-xs text-slate-500">{uapPhoto.title} · <a className="underline" href={uapPhoto.source} target="_blank" rel="noreferrer">{uapPhoto.author} / Commons, CC BY-SA 4.0</a></figcaption></figure>
  </section>
}
export function UapUpdates({compact=false,eventsOnly=false}:{compact?:boolean;eventsOnly?:boolean}){
  const [filter,setFilter]=useState(eventsOnly?"Past event":"All");
  const rows=uapUpdates.filter(r=>filter==="All"||r.kind===filter);
  return <section className="space-y-3">
    <div className="flex items-center justify-between gap-3"><div><h2 className="text-xl font-semibold">{eventsOnly?"UAP recent campus events":"UAP campus updates"}</h2><p className="text-xs text-slate-500 mt-1">Official sources checked 30 December 2026. Completed events are not open for registration.</p></div>{compact&&<Link className="text-sm shrink-0 text-indigo-700 dark:text-indigo-300 hover:underline" href="/campuses/uap">All UAP updates</Link>}</div>
    {!compact&&<div className="flex flex-wrap gap-2">{["All","Notice","News","Past event"].map(k=><button key={k} onClick={()=>setFilter(k)} className={`text-sm px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 ${filter===k?"bg-indigo-600 text-white border-indigo-600":"bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800"}`}>{k}</button>)}</div>}
    <div className="grid sm:grid-cols-2 gap-3">{rows.slice(0,compact?3:rows.length).map(u=><article key={u.id} className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col gap-2 hover:border-indigo-400">
      <div className="flex flex-wrap gap-2 text-xs text-slate-500"><span className="font-semibold text-indigo-700 dark:text-indigo-300">{u.kind}</span><span>·</span><span>{u.dateLabel}</span></div>
      <h3 className="font-semibold text-sm">{u.title}</h3><p className="text-sm text-slate-600 dark:text-slate-300">{u.description}</p>
      <a className="mt-auto inline-flex gap-2 items-center text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:underline" href={u.url} target="_blank" rel="noreferrer">Official source <ExternalLink className="w-3.5 h-3.5"/></a></article>)}</div>
    <a href="https://uap-bd.edu/news-events.php" target="_blank" rel="noreferrer" className="text-sm text-indigo-700 dark:text-indigo-300 underline">Check latest UAP news and upcoming announcements</a>
  </section>
}
export function UapResources(){
 return <section className="space-y-3"><h2 className="text-xl font-semibold">UAP student websites</h2><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{uapLinks.map(l=><a key={l.url} href={l.url} target="_blank" rel="noreferrer" className="flex gap-2 justify-between items-start p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg hover:border-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950"><span><strong className="block text-sm">{l.title}</strong><span className="text-xs text-slate-500">{l.description}</span></span><ExternalLink className="w-4 h-4 shrink-0 text-indigo-600 dark:text-indigo-300"/></a>)}</div></section>
}
