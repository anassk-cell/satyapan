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
  const iconSize = size === "sm" ? 28 : size === "lg" ? 42 : 34;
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
          rx="10"
          fill={dark ? "#0F9D8A" : "#14243A"}
        />
        <path
          d="M20 7L30 11.2V19.6C30 26.2 25.7 31.3 20 33C14.3 31.3 10 26.2 10 19.6V11.2L20 7Z"
          stroke={dark ? "#FFFFFF" : "#0F9D8A"}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M15.2 20.1L18.6 23.5L25.4 16.5"
          stroke="#FFFFFF"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div className="flex flex-col leading-none">
        <span
          className={cn(
            "font-extrabold tracking-tight",
            size === "sm" ? "text-base" : size === "lg" ? "text-2xl" : "text-lg",
            dark ? "text-white" : "text-[#14243A]"
          )}
        >
          SATYAPAN
        </span>
        {subtitle && (
          <span
            className={cn(
              "text-[10px] font-semibold uppercase tracking-[0.12em] mt-0.5",
              dark ? "text-teal-200" : "text-[#0F9D8A]"
            )}
          >
            Proof Before Closure
          </span>
        )}
      </div>
    </div>
  );
}
