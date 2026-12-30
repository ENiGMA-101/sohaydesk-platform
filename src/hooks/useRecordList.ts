"use client";
import { useCallback, useEffect, useRef, useState } from "react";

type State<T> = {url:string; records:T[]; loading:boolean; error:string; loaded:boolean};

/** Live lists: separate a genuine empty result from a failed request.
 * Abort older requests, retry after reconnect/tab focus, and don't use caches.
 */
export function useRecordList<T = any>(url:string,key:string) {
  const controller = useRef<AbortController | null>(null);
  const [state,setState] = useState<State<T>>({url,records:[],loading:true,error:"",loaded:false});
  const refresh = useCallback(async () => {
    controller.current?.abort();
    const request = new AbortController();
    controller.current = request;
    setState(previous => previous.url === url
      ? {...previous,loading:true,error:""}
      : {url,records:[],loading:true,error:"",loaded:false});
    try {
      const response = await fetch(url,{cache:"no-store",signal:request.signal});
      const body = await response.json().catch(() => null);
      if (!response.ok || !Array.isArray(body?.[key])) {
        throw new Error(typeof body?.error === "string" ? body.error : "Platform records could not be loaded. Please retry.");
      }
      if (!request.signal.aborted) setState({url,records:body[key],loading:false,error:"",loaded:true});
    } catch (err) {
      if (!request.signal.aborted) {
        setState(previous => ({
          url, records:previous.url===url?previous.records:[],
          loaded:previous.url===url && previous.loaded,
          loading:false,error:err instanceof Error ? err.message : "Connection unavailable. Please retry.",
        }));
      }
    }
  },[url,key]);

  useEffect(() => {
    void refresh();
    const reload = () => { if (document.visibilityState === "visible") void refresh(); };
    window.addEventListener("focus",reload);
    window.addEventListener("online",reload);
    document.addEventListener("visibilitychange",reload);
    return () => {
      controller.current?.abort();
      window.removeEventListener("focus",reload);
      window.removeEventListener("online",reload);
      document.removeEventListener("visibilitychange",reload);
    };
  },[refresh]);

  const current = state.url===url ? state : {url,records:[],loading:true,error:"",loaded:false};
  return {...current,refresh};
}
