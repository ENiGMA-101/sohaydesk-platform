"use client";
import { UserRound } from "lucide-react";

export function Avatar({src, name, className = "w-10 h-10 rounded-full"}: {
  src?: string | null; name?: string | null; className?: string;
}) {
  const initials = name?.trim().split(/\s+/).slice(0,2).map(n => Array.from(n)[0]).join("").toUpperCase();
  const usable = src && (/^https?:\/\//i.test(src) || src.startsWith("/")) && !src.includes("images.unsplash.com");
  return <span role="img" aria-label={name || "Account"} className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium ${className}`}>
    {initials || <UserRound className="w-1/2 h-1/2" />}
    {usable && <img src={src} alt="" className="absolute inset-0 w-full h-full object-cover opacity-0" ref={img => { if (img?.complete && img.naturalWidth > 0) img.style.opacity = "1"; }} onLoad={e => { e.currentTarget.style.opacity = "1"; }} onError={e => { e.currentTarget.style.opacity = "0"; }} />}
  </span>;
}
