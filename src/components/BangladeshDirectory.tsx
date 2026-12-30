"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import Image from "next/image";
import { UapFeature } from "@/components/UapCampus";
import { ExternalLink, Calendar, MapPin, GraduationCap } from "lucide-react";
import { campusPhotos, universityDirectory, universityListSource, photoLicense, upcomingPublicEvents, learningResources, sources, districtsByDivision } from "@/data/bangladesh";

export function DistrictSelect({value,onChange,online=false,className,required=true}: {value:string;onChange:(v:string)=>void;online?:boolean;className?:string;required?:boolean}) {
  return <select value={value} onChange={e=>onChange(e.target.value)} required={required} className={className || "w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"}>
    <option value="">Select district</option>
    {online && <option value="Online, Bangladesh">Online / Bangladesh-wide</option>}
    {districtsByDivision.map(group => <optgroup key={group.division} label={group.division}>{group.districts.map(d=><option key={d} value={`${d}, Bangladesh`}>{d}</option>)}</optgroup>)}
  </select>;
}
export function CampusPhoto({photo,small=false}: {photo:{path:string;title:string;author:string;source:string};small?:boolean}) {
  return <figure className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
    <div className={`relative ${small?"h-32":"h-48 sm:h-56"}`}>
      <Image src={photo.path} alt={photo.title} fill className="object-cover" sizes={small?"320px":"(max-width: 640px) 100vw, 50vw"} />
    </div>
    <figcaption className="px-3 py-2 text-xs text-slate-500">
      <span className="block text-slate-800 dark:text-slate-200 font-medium">{photo.title}</span>
      <a href={photo.source} target="_blank" rel="noreferrer" className="underline">{photo.author} / Wikimedia Commons</a> · <a href={photoLicense} target="_blank" rel="noreferrer" className="underline">CC BY-SA 4.0</a>
    </figcaption>
  </figure>;
}
export function PublicEventCards({compact=false}: {compact?:boolean}) {
  const [items,setItems] = useState<ReturnType<typeof upcomingPublicEvents>>([]);
  const [ready,setReady] = useState(false);
  useEffect(()=>{setItems(upcomingPublicEvents());setReady(true)},[]);
  const events = compact ? items.slice(0,3) : items;
  return <div className="space-y-4">
    <div className="flex flex-wrap gap-2 justify-between items-center">
      <div><h2 className="text-xl font-medium text-slate-900 dark:text-white">Official university announcements</h2><p className="mt-1 text-sm text-slate-500">Public listings checked 30 December 2026. Confirm changes and registration with each organizer.</p></div>
      {compact && <Link href="/events" className="text-sm text-indigo-600 dark:text-indigo-300">Browse events</Link>}
    </div>
    {ready && !events.length && <p className="p-4 border rounded-lg border-slate-200 dark:border-slate-800 text-sm text-slate-500">No upcoming announcements in this snapshot. Check the official campus websites.</p>}
    <div className={`grid gap-4 ${compact?"md:grid-cols-3":"md:grid-cols-2"}`}>
      {events.map(event=><article key={event.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col gap-3">
        {!compact && event.photo && <CampusPhoto photo={event.photo} small />}
        <div className="flex items-center gap-2 text-xs text-indigo-700 dark:text-indigo-300"><Calendar className="w-4 h-4" />{event.dateLabel}</div>
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">{event.title}</h3>
        <p className="text-xs text-slate-500 flex items-start gap-2"><MapPin className="w-4 h-4 shrink-0" />{event.location}</p>
        <p className="text-sm text-slate-600 dark:text-slate-400">{event.description}</p>
        {!compact && <div className="text-xs border-t pt-3 border-slate-200 dark:border-slate-800 text-slate-500 space-y-2"><p>{event.registrationNote}</p><p>{event.feeNote}</p></div>}
        <a className="mt-auto text-sm text-indigo-700 dark:text-indigo-300 font-medium flex items-center gap-2" href={event.officialLink} target="_blank" rel="noreferrer">Official event website <ExternalLink className="w-4 h-4" /></a>
      </article>)}
    </div>
    <p className="text-xs text-slate-500">External events are not hosted by SohayDesk. No attendance or seats are claimed or tracked here.</p>
  </div>;
}
export function LearningResourceCards(){
  return <div className="space-y-4"><div><h2 className="text-xl font-medium">Bangladesh learning resources</h2><p className="text-sm text-slate-500 mt-1">Independent official resources; register and verify certificates directly with the provider.</p></div>
    <div className="grid md:grid-cols-2 gap-4">{learningResources.map(r=><article key={r.name} className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col gap-3"><GraduationCap className="w-6 h-6 text-indigo-600 dark:text-indigo-300"/><h3 className="font-semibold">{r.name}</h3><p className="text-xs text-slate-500">{r.provider}</p><p className="text-sm text-slate-600 dark:text-slate-400">{r.description}</p><a href={r.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm font-medium text-indigo-600 dark:text-indigo-300">Visit provider <ExternalLink className="w-4 h-4"/></a><a href={r.source} target="_blank" rel="noreferrer" className="text-xs text-slate-500 underline">Source</a></article>)}</div>
  </div>;
}
export function CampusDirectory(){
  const [q,setQ]=useState(""); const [kind,setKind]=useState("all"); const [division,setDivision]=useState("all"); const [page,setPage]=useState(1);
  const normalize=(s:string)=>s.toLowerCase().replace(/&/g,"and").replace(/[^a-z0-9\p{L}]+/gu," ").trim();
  const rows=universityDirectory.filter(c=>(kind==="all"||c.kind===kind)&&(division==="all"||c.division===division)&&[c.name,c.shortName,c.location,c.category].some(x=>normalize(x).includes(normalize(q))));
  const divisions=Array.from(new Set(universityDirectory.map(c=>c.division).filter(Boolean))).sort();
  const pageSize=24; const pages=Math.max(1,Math.ceil(rows.length/pageSize)); const current=Math.min(page,pages);
  return <div className="space-y-6"><div><h1 className="text-3xl font-medium">Bangladesh university directory</h1><p className="text-sm text-slate-500 mt-2">173 listed universities, 13 affiliated colleges and 4 proposed institutions from the supplied Wikipedia list. Check UGC for current approval and admission eligibility.</p></div>
    <UapFeature />
    <div className="flex flex-wrap gap-3"><input aria-label="Search university" className="flex-1 min-w-40 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2 bg-white dark:bg-slate-900" placeholder="Search university, acronym or location" value={q} onChange={e=>{setQ(e.target.value);setPage(1)}}/><select aria-label="Institution type" className="rounded-lg border border-slate-200 dark:border-slate-800 px-4 py-2 bg-white dark:bg-slate-900" value={kind} onChange={e=>{setKind(e.target.value);setPage(1)}}><option value="all">All types</option>{["Public","Private","International","Affiliate","Proposed"].map(k=><option key={k}>{k}</option>)}</select><select aria-label="Division" className="rounded-lg border border-slate-200 dark:border-slate-800 px-4 py-2 bg-white dark:bg-slate-900" value={division} onChange={e=>{setDivision(e.target.value);setPage(1)}}><option value="all">All divisions</option>{divisions.map(d=><option key={d}>{d}</option>)}</select></div>
    <p className="text-sm text-slate-500" aria-live="polite">{rows.length} listed institutions · Page {current} of {pages}</p>
    <div className="grid sm:grid-cols-2 gap-3">{rows.slice((current-1)*pageSize,current*pageSize).map(c=><article key={c.name} className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 bg-white dark:bg-slate-900 hover:border-indigo-400"><h3 className="text-sm font-semibold">{c.name}</h3><p className="mt-1 text-xs text-slate-500">{[c.shortName,c.kind,c.location,c.year].filter(Boolean).join(" · ")}</p><p className="text-xs mt-1 text-slate-500">{c.category}{c.kind==="Proposed"?" · Proposal, not an operating institution":""}</p><div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-medium">{c.name==="University of Asia Pacific"&&<Link href="/campuses/uap" className="text-indigo-700 dark:text-indigo-300 underline">UAP hub</Link>}{c.url&&<a href={c.url} target="_blank" rel="noreferrer" className="inline-flex gap-1 items-center text-indigo-700 dark:text-indigo-300 hover:underline">Listed website <ExternalLink className="w-3 h-3"/></a>}<a href={c.wikiUrl} target="_blank" rel="noreferrer" className="text-slate-600 dark:text-slate-300 hover:underline">Reference</a></div></article>)}</div>
    {!rows.length&&<p className="text-sm text-slate-500">No matching institutions.</p>}
    <div className="flex items-center justify-between"><button disabled={current===1} onClick={()=>setPage(current-1)} className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50">Previous</button><span className="text-sm">{current} / {pages}</span><button disabled={current===pages} onClick={()=>setPage(current+1)} className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50">Next</button></div>
    <p className="text-sm text-slate-500">Source: <a className="underline" href={universityListSource} target="_blank" rel="noreferrer">Wikipedia list (30 Dec 2026)</a> · <a className="underline" href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a> · <a className="underline" href={sources.universities} target="_blank" rel="noreferrer">UGC directory</a>. Website links are as listed, not individually certified.</p>
    <div className="grid sm:grid-cols-2 gap-4">{campusPhotos.map(photo=><CampusPhoto key={photo.path} photo={photo}/>)}</div>
  </div>;
}
