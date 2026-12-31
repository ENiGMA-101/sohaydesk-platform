"use client";
import Link from "next/link";
import { DashboardLayout } from "@/components/DashboardLayout";
import { useAuth } from "@/context/AuthContext";
import { roleLabel } from "@/lib/roles";
import type { ReactNode } from "react";
export const panel="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 space-y-4";
export const input="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 focus-visible:ring-2 focus-visible:ring-indigo-500";
export const primary="rounded-lg bg-indigo-600 hover:bg-indigo-700 focus-visible:ring-2 focus-visible:ring-indigo-500 text-white px-4 py-2 font-semibold text-sm disabled:opacity-50";
export const secondary="rounded-lg border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 px-4 py-2 text-sm font-semibold disabled:opacity-50";
export async function accessFetch(url:string,options:RequestInit={}) {
 const r=await fetch(url,{...options,cache:"no-store"});
 const d=await r.json().catch(()=>({error:"Unexpected server response."}));if(!r.ok)throw new Error(d.error||"Request failed.");return d;
}
export function AccessShell({title,allowed,children}:{title:string;allowed:boolean;children:ReactNode}){
 const {user,loading}=useAuth();
 return <DashboardLayout><main className="space-y-5"><div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-semibold">{title}</h1>{user&&<span className="rounded-lg border border-indigo-200 dark:border-indigo-700 bg-indigo-50 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-200 px-3 py-1.5 text-sm font-medium">{roleLabel(user.role)}</span>}</div>{loading?<p>Checking your access…</p>:!user?<p className={panel}>Please <Link href="/login" className="underline text-indigo-700 dark:text-indigo-300">sign in</Link> to continue.</p>:!allowed?<p className={panel}>You do not have permission to access this area. <Link href="/dashboard" className="underline">Return to dashboard</Link>.</p>:children}</main></DashboardLayout>;
}
export function AccessMessage({message}:{message:string}){return message?<p role="status" className="rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-sm">{message}</p>:null;}
