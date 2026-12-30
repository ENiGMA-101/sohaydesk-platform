"use client";

import React from "react";
import Link from "next/link";

interface LogoProps {
  className?: string;
  showTagline?: boolean;
  size?: "sm" | "md" | "lg";
}

export function SohayLogo({ className = "", showTagline = false, size = "md" }: LogoProps) {
  const iconSizes = {
    sm: "w-7 h-7",
    md: "w-9 h-9",
    lg: "w-12 h-12",
  };

  const textSizes = {
    sm: "text-lg",
    md: "text-xl",
    lg: "text-2xl",
  };

  return (
    <Link href="/dashboard" className={`flex items-center gap-2.5 group select-none ${className}`}>
      {/* Original SohayDesk Emblem: Interconnected diamond of assistance and collaborative hands */}
      <div className={`relative flex items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-200 dark:shadow-none transition-transform group-hover:scale-105 ${iconSizes[size]}`}>
        <svg
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-5/6 h-5/6 stroke-current"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Central convergence node representing Bangladesh student and community nexus */}
          <circle cx="16" cy="16" r="3.5" fill="#10B981" stroke="#10B981" />
          {/* Left supporting wing (Assistance / Sohay) */}
          <path d="M7 16C7 11.0294 11.0294 7 16 7" stroke="white" />
          <path d="M5 16C5 22.0751 9.92487 27 16 27" stroke="white" strokeDasharray="1 3" />
          {/* Right collaborative arch (Action / Desk) */}
          <path d="M25 16C25 20.9706 20.9706 25 16 25" stroke="#10B981" />
          <path d="M27 16C27 9.92487 22.0751 5 16 5" stroke="white" strokeDasharray="1 3" />
          {/* Connecting bridge points */}
          <circle cx="7" cy="16" r="1.5" fill="white" />
          <circle cx="25" cy="16" r="1.5" fill="#10B981" />
          <circle cx="16" cy="7" r="1.5" fill="white" />
          <circle cx="16" cy="25" r="1.5" fill="#10B981" />
        </svg>
      </div>

      <div className="flex flex-col leading-none">
        <div className="flex items-center gap-1">
          <span className={`font-bold tracking-tight text-slate-900 dark:text-white ${textSizes[size]}`}>
            Sohay<span className="text-indigo-600 dark:text-indigo-400">Desk</span>
          </span>
          <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
            BD
          </span>
        </div>
        {showTagline && (
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5 tracking-wider">
            Connect. Collaborate. Contribute.
          </span>
        )}
      </div>
    </Link>
  );
}
