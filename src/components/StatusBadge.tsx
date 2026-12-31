import React from "react";
import { getStatusBadgeStyle } from "@/lib/state-machine";
import type { ComplaintStatus, PriorityLevel } from "@/lib/types";
import { cn } from "@/lib/utils";

export function StatusBadge({
  status,
  size = "sm",
}: {
  status: ComplaintStatus;
  size?: "xs" | "sm" | "md";
  pulse?: boolean;
}) {
  const s = getStatusBadgeStyle(status);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-medium whitespace-nowrap",
        s.text,
        size === "xs" && "text-[11px]",
        size === "sm" && "text-xs",
        size === "md" && "text-sm"
      )}
    >
      <span className={cn("inline-flex rounded-full h-1.5 w-1.5 shrink-0", s.dot)} />
      {status}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: PriorityLevel }) {
  const map: Record<PriorityLevel, string> = {
    Low: "text-slate-500",
    Medium: "text-blue-700",
    High: "text-amber-700",
    Critical: "text-red-700 font-semibold",
  };
  return (
    <span className={cn("inline-flex items-center text-xs font-medium", map[priority])}>
      {priority}
    </span>
  );
}
