"use client";

import React from "react";
import { AlertTriangle, CheckCircle2, Info, ShieldAlert, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export function ToastViewport() {
  const { toasts, dismissToast } = useStore();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
    >
      {toasts.map((t) => {
        const style =
          t.variant === "success"
            ? "border-emerald-200 bg-emerald-50 text-emerald-950"
            : t.variant === "danger"
              ? "border-red-200 bg-red-50 text-red-950"
              : t.variant === "warning"
                ? "border-amber-200 bg-amber-50 text-amber-950"
                : "border-slate-200 bg-white text-slate-900";
        const Icon =
          t.variant === "success"
            ? CheckCircle2
            : t.variant === "danger"
              ? ShieldAlert
              : t.variant === "warning"
                ? AlertTriangle
                : Info;
        return (
          <div
            key={t.id}
            className={cn(
              "pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 shadow-lg transition-all",
              style
            )}
          >
            <Icon className="h-5 w-5 shrink-0 mt-0.5" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold leading-snug">{t.title}</p>
              <p className="mt-0.5 text-xs opacity-85 leading-snug">{t.description}</p>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              className="shrink-0 rounded-md p-1 opacity-60 hover:opacity-100 cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
