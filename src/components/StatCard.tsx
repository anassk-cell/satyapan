import React from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Accent = "navy" | "blue" | "teal" | "amber" | "red" | "green" | "slate";

const accentMap: Record<Accent, { iconBg: string; iconText: string; ring: string }> = {
  navy: { iconBg: "bg-[#14243A]/10", iconText: "text-[#14243A]", ring: "hover:border-[#14243A]/30" },
  blue: { iconBg: "bg-blue-50", iconText: "text-[#2563EB]", ring: "hover:border-blue-300" },
  teal: { iconBg: "bg-teal-50", iconText: "text-[#0F9D8A]", ring: "hover:border-teal-300" },
  amber: { iconBg: "bg-amber-50", iconText: "text-[#D97706]", ring: "hover:border-amber-300" },
  red: { iconBg: "bg-red-50", iconText: "text-[#DC2626]", ring: "hover:border-red-300" },
  green: { iconBg: "bg-emerald-50", iconText: "text-[#16A34A]", ring: "hover:border-emerald-300" },
  slate: { iconBg: "bg-slate-100", iconText: "text-slate-600", ring: "hover:border-slate-300" },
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
  const a = accentMap[accent];
  return (
    <div
      className={cn(
        "rounded-xl border bg-white p-4 sm:p-5 shadow-xs transition-all",
        highlight
          ? "border-amber-400 ring-2 ring-amber-100"
          : "border-slate-200",
        a.ring,
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 truncate">
            {label}
          </p>
          <p className="mt-1.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#14243A] tabular-nums">
            {value}
          </p>
          {sublabel && (
            <p className="mt-1 text-xs text-slate-500 leading-snug">{sublabel}</p>
          )}
        </div>
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
            a.iconBg,
            a.iconText
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}
