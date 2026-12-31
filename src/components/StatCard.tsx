import React from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Accent = "navy" | "blue" | "teal" | "amber" | "red" | "green" | "slate";

const iconTone: Record<Accent, string> = {
  navy: "text-[#1C1917]",
  blue: "text-[#57534E]",
  teal: "text-[#9A3412]",
  amber: "text-[#92400E]",
  red: "text-[#991B1B]",
  green: "text-[#166534]",
  slate: "text-[#78716C]",
};

const valueTone: Record<Accent, string> = {
  navy: "text-[#1C1917]",
  blue: "text-[#1C1917]",
  teal: "text-[#1C1917]",
  amber: "text-[#92400E]",
  red: "text-[#991B1B]",
  green: "text-[#166534]",
  slate: "text-[#1C1917]",
};

export function StatCard({
  label,
  value,
  sublabel,
  icon: Icon,
  accent = "slate",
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
        "rounded-md border bg-white px-4 py-3.5 transition-colors",
        highlight
          ? "border-[#9A3412]/60 bg-[#FDF8F5]"
          : "border-[#DDD7CB] hover:border-[#B8B0A0]",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-[#57534E] leading-tight">{label}</p>
        <Icon className={cn("h-4 w-4 shrink-0 opacity-80", iconTone[accent])} />
      </div>
      <p
        className={cn(
          "mt-2 font-display text-2xl font-semibold tracking-tight tabular-nums",
          highlight ? "text-[#9A3412]" : valueTone[accent]
        )}
      >
        {value}
      </p>
      {sublabel && (
        <p className="mt-1 text-[11px] text-[#57534E] leading-snug">{sublabel}</p>
      )}
    </div>
  );
}
