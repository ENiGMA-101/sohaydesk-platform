"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import Image from "next/image";
import { ExternalLink, Calendar, MapPin, GraduationCap } from "lucide-react";
import { campusPhotos, campuses, photoLicense, upcomingPublicEvents, learningResources, sources, districtsByDivision } from "@/data/bangladesh";

export function DistrictSelect({value,onChange,online=false,className,required=true}: {value:string;onChange:(v:string)=>void;online?:boolean;className?:string;required?:boolean}) {
  return <select value={value} onChange={e=>onChange(e.target.value)} required={required} className={className || "w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"}>
    <option value="">Select district</option>
    {online && <option value="Online, Bangladesh">Online / Bangladesh-wide</option>}
    {districtsByDivision.map(group => <optgroup key={group.division} label={group.division}>{group.districts.map(d=><option key={d} value={`${d}, Bangladesh`}>{d}</option>)}</optgroup>)}
  </select>;
}
export function CampusPhoto({photo,small=false}: {photo:typeof campusPhotos[number];small?:boolean}) {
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
  const [q,setQ]=useState(""); const [kind,setKind]=useState("all");
  const rows=campuses.filter(c=>(kind==="all"||c.kind===kind)&&[c.name,c.shortName].some(x=>x.toLowerCase().includes(q.toLowerCase())));
  return <div className="space-y-6"><div><h1 className="text-3xl font-medium">Bangladesh campus directory</h1><p className="text-sm text-slate-500 mt-2">A selected directory of universities listed by Bangladesh UGC. Independent institutions, not claimed as SohayDesk partners.</p></div>
    <div className="grid sm:grid-cols-2 gap-4">{campusPhotos.map(photo=><CampusPhoto key={photo.path} photo={photo}/>)}</div>
    <div className="flex flex-wrap gap-3"><input className="flex-1 min-w-40 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2 bg-white dark:bg-slate-900" placeholder="Search university or acronym" value={q} onChange={e=>setQ(e.target.value)}/><select className="rounded-lg border border-slate-200 dark:border-slate-800 px-4 bg-white dark:bg-slate-900" value={kind} onChange={e=>setKind(e.target.value)}><option value="all">All types</option><option value="Public">Public</option><option value="Private">Private</option></select></div>
    <p className="text-sm text-slate-500">{rows.length} listed institutions</p>
    <div className="grid sm:grid-cols-2 gap-3">{rows.map(c=><a key={c.name} href={c.url} target="_blank" rel="noreferrer" className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 bg-white dark:bg-slate-900 flex justify-between items-center gap-3"><span><strong className="block text-sm">{c.name}</strong><span className="text-xs text-slate-500">{c.shortName} · {c.kind}</span></span><ExternalLink className="w-4 h-4 text-indigo-600 shrink-0"/></a>)}</div>
    {!rows.length && <p className="text-sm text-slate-500">No matches in the selected directory.</p>}
    <p className="text-sm text-slate-500">Complete official lists: <a className="underline" href={sources.publicUniversities} target="_blank" rel="noreferrer">public universities</a> · <a className="underline" href={sources.privateUniversities} target="_blank" rel="noreferrer">private universities</a> · <a className="underline" href={sources.universities} target="_blank" rel="noreferrer">UGC directory</a></p>
  </div>;
}
