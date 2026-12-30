"use client";
import { RefreshCw } from "lucide-react";

export function RecordLoadError({message,retry,showingPrevious = false,compact = false}:{
  message:string; retry:()=>void; showingPrevious?:boolean; compact?:boolean;
}) {
  return <div role="alert" className={compact ? "space-y-2 text-xs text-slate-600 dark:text-slate-300" : "flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 dark:border-amber-900 p-4 text-sm text-amber-900 dark:text-amber-200 bg-amber-50/50 dark:bg-amber-950/20"}>
    <div><p className="font-medium">{message}</p>{showingPrevious && <p className="mt-1 text-xs">Showing the last successfully loaded records.</p>}</div>
    <button type="button" onClick={retry} className="inline-flex items-center gap-1.5 rounded-md border border-current px-2.5 py-1.5 text-xs font-medium hover:opacity-75"><RefreshCw className="h-3.5 w-3.5"/>Retry</button>
  </div>;
}
