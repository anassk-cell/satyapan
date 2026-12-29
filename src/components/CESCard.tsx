import React from "react";
import { AlertTriangle, CheckCircle2, Info, ShieldAlert } from "lucide-react";
import type { CESResult } from "@/lib/types";
import { cn } from "@/lib/utils";

export function CESCard({
  ces,
  compact = false,
}: {
  ces: CESResult;
  compact?: boolean;
}) {
  const color =
    ces.band === "High"
      ? {
          ring: "stroke-[#16A34A]",
          text: "text-emerald-700",
          bg: "bg-emerald-50",
          border: "border-emerald-200",
          badge: "bg-emerald-100 text-emerald-800",
        }
      : ces.band === "Moderate"
        ? {
            ring: "stroke-[#F59E0B]",
            text: "text-amber-700",
            bg: "bg-amber-50",
            border: "border-amber-200",
            badge: "bg-amber-100 text-amber-800",
          }
        : {
            ring: "stroke-[#DC2626]",
            text: "text-red-700",
            bg: "bg-red-50",
            border: "border-red-200",
            badge: "bg-red-100 text-red-800",
          };

  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - ces.score / 100);

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4">
        <div className="flex items-center gap-4">
          <div className="relative h-20 w-20 shrink-0">
            <svg viewBox="0 0 80 80" className="h-20 w-20 -rotate-90">
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="8"
              />
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className={cn("transition-all duration-500", color.ring)}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
              <span className={cn("text-xl font-extrabold tabular-nums", color.text)}>
                {ces.score}
              </span>
              <span className="text-[10px] font-semibold text-slate-400">/ 100</span>
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-bold text-[#14243A]">
                Closure Evidence Score (CES)
              </h3>
              <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-bold", color.badge)}>
                {ces.band} Quality
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500 max-w-md leading-relaxed">
              Automated completeness check covering photos, GPS proximity, timestamps, and work
              remarks.
            </p>
          </div>
        </div>
      </div>

      {/* Warning flags if any */}
      {ces.flags.length > 0 && (
        <div className="border-b border-red-100 bg-red-50/70 px-5 py-3">
          <p className="text-xs font-bold text-red-800 flex items-center gap-1.5">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            Evidence Quality Flags ({ces.flags.length})
          </p>
          <ul className="mt-1.5 space-y-1">
            {ces.flags.map((f, i) => (
              <li key={i} className="text-xs text-red-700 flex items-center gap-1.5">
                <span className="h-1 w-1 rounded-full bg-red-500 shrink-0" />
                {f}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Individual checks */}
      {!compact && (
        <div className="divide-y divide-slate-100 px-5">
          {ces.checks.map((c) => (
            <div key={c.id} className="flex items-start justify-between gap-3 py-3">
              <div className="flex items-start gap-2.5 min-w-0">
                {c.passed ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : c.warning ? (
                  <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                ) : (
                  <ShieldAlert className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                )}
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-800">{c.label}</p>
                  <p className="text-[11px] text-slate-500 leading-snug">{c.detail}</p>
                </div>
              </div>
              <span className="shrink-0 rounded bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700 tabular-nums">
                {c.points}/{c.maxPoints}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Core SATYAPAN disclaimer */}
      <div className="flex items-start gap-2 bg-slate-50 border-t border-slate-100 px-5 py-3 text-[11px] text-slate-600">
        <Info className="h-3.5 w-3.5 text-[#0F9D8A] shrink-0 mt-0.5" />
        <span>
          <strong>Important:</strong> CES is an indicator of evidence completeness —{" "}
          <em>not</em> proof that the issue is resolved. Human review and explicit citizen
          verification remain mandatory.
        </span>
      </div>
    </div>
  );
}
