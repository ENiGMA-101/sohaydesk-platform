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
    md: "w-8 h-8 sm:w-9 sm:h-9",
    lg: "w-12 h-12",
  };

  const textSizes = {
    sm: "text-lg",
    md: "text-base sm:text-xl",
    lg: "text-2xl",
  };

  return (
    <Link href="/dashboard" className={`flex shrink-0 items-center gap-2 select-none ${className}`}>
      {/* Original SohayDesk Emblem: Interconnected diamond of assistance and collaborative hands */}
      <div className={`relative flex items-center justify-center shrink-0 rounded-lg bg-indigo-600 text-white ${iconSizes[size]}`}>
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
          <span className={`font-semibold text-slate-900 dark:text-white ${textSizes[size]}`}>
            SohayDesk
          </span>
          <span className="hidden sm:inline text-xs font-medium px-1 text-slate-500 dark:text-slate-400">
            BD
          </span>
        </div>
        {showTagline && (
          <span className="hidden sm:block text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
            Connect. Collaborate. Contribute.
          </span>
        )}
      </div>
    </Link>
  );
}
