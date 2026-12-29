import React from "react";
import { getStatusBadgeStyle } from "@/lib/state-machine";
import type { ComplaintStatus, PriorityLevel } from "@/lib/types";
import { cn } from "@/lib/utils";

export function StatusBadge({
  status,
  size = "sm",
  pulse = false,
}: {
  status: ComplaintStatus;
  size?: "xs" | "sm" | "md";
  pulse?: boolean;
}) {
  const s = getStatusBadgeStyle(status);
  const shouldPulse = pulse || status === "Awaiting Citizen Verification" || status === "Escalated";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-semibold whitespace-nowrap",
        s.bg,
        s.text,
        s.border,
        size === "xs" && "px-2 py-0.5 text-[11px]",
        size === "sm" && "px-2.5 py-1 text-xs",
        size === "md" && "px-3 py-1.5 text-sm"
      )}
    >
      <span className="relative flex h-2 w-2 shrink-0">
        {shouldPulse && (
          <span
            className={cn(
              "animate-ping absolute inline-flex h-full w-full rounded-full opacity-60",
              s.dot
            )}
          />
        )}
        <span className={cn("relative inline-flex rounded-full h-2 w-2", s.dot)} />
      </span>
      {status}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: PriorityLevel }) {
  const map: Record<PriorityLevel, string> = {
    Low: "bg-slate-100 text-slate-600 border-slate-200",
    Medium: "bg-blue-50 text-blue-700 border-blue-200",
    High: "bg-amber-50 text-amber-800 border-amber-200",
    Critical: "bg-red-50 text-red-700 border-red-200",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide",
        map[priority]
      )}
    >
      {priority}
    </span>
  );
}
