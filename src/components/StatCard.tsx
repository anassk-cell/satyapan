import React from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Accent = "navy" | "blue" | "teal" | "amber" | "red" | "green" | "slate";

const accentBorder: Record<Accent, string> = {
  navy: "border-t-[#14243A]",
  blue: "border-t-[#2563EB]",
  teal: "border-t-[#0F9D8A]",
  amber: "border-t-[#D97706]",
  red: "border-t-[#DC2626]",
  green: "border-t-[#16A34A]",
  slate: "border-t-slate-400",
};

const accentText: Record<Accent, string> = {
  navy: "text-[#14243A]",
  blue: "text-[#1D4ED8]",
  teal: "text-[#0F9D8A]",
  amber: "text-[#B45309]",
  red: "text-[#DC2626]",
  green: "text-[#15803D]",
  slate: "text-slate-600",
};

export function StatCard({
  label,
  value,
  sublabel,
  icon: Icon,
  accent = "blue",
  highlight = false,
  className,
}: {
  label: string;
  value: string | number;
  sublabel?: string;
  icon: LucideIcon;
  accent?: Accent;
  highlight?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-md border border-t-2 bg-white px-4 py-3.5 transition-colors",
        accentBorder[accent],
        highlight ? "border-amber-300 bg-amber-50/40" : "border-slate-200",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-slate-600 leading-tight">{label}</p>
        <Icon className={cn("h-4 w-4 shrink-0 opacity-75", accentText[accent])} />
      </div>
      <p className="mt-2 text-2xl font-bold tracking-tight text-[#14243A] tabular-nums">
        {value}
      </p>
      {sublabel && (
        <p className="mt-1 text-[11px] text-slate-500 leading-snug">{sublabel}</p>
      )}
    </div>
  );
}
