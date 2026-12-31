import React from "react";
import { cn } from "@/lib/utils";

export function SatyapanLogo({
  dark = false,
  size = "md",
  subtitle = false,
}: {
  dark?: boolean;
  size?: "sm" | "md" | "lg";
  subtitle?: boolean;
}) {
  const iconSize = size === "sm" ? 28 : size === "lg" ? 40 : 32;
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <rect
          width="40"
          height="40"
          rx="6"
          fill={dark ? "#9A3412" : "#1C1917"}
        />
        <path
          d="M20 7.5L29.5 11.4V19.6C29.5 25.9 25.4 30.8 20 32.5C14.6 30.8 10.5 25.9 10.5 19.6V11.4L20 7.5Z"
          stroke={dark ? "#FDE68A" : "#D6CFC2"}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <path
          d="M15.4 20.1L18.6 23.3L25.1 16.8"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display font-bold tracking-tight",
            size === "sm" ? "text-base" : size === "lg" ? "text-2xl" : "text-lg",
            dark ? "text-white" : "text-[#1C1917]"
          )}
        >
          SATYAPAN
        </span>
        {subtitle && (
          <span
            className={cn(
              "text-[10px] font-medium tracking-[0.08em] uppercase mt-0.5",
              dark ? "text-stone-300" : "text-[#57534E]"
            )}
          >
            Proof Before Closure
          </span>
        )}
      </div>
    </div>
  );
}
