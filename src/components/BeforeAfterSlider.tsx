"use client";

import React, { useRef, useState } from "react";
import { MoveHorizontal } from "lucide-react";

export function BeforeAfterSlider({
  beforeUrl,
  afterUrl,
  beforeLabel = "Before (Citizen Photo)",
  afterLabel = "After (Officer Evidence)",
}: {
  beforeUrl: string;
  afterUrl: string;
  beforeLabel?: string;
  afterLabel?: string;
}) {
  const [position, setPosition] = useState(50);
  const [mode, setMode] = useState<"slider" | "side">("slider");
  const containerRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(0, Math.min(100, pct)));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <p className="text-xs font-semibold text-[#44403C]">
          {mode === "slider"
            ? "Drag handle left or right to inspect repair difference"
            : "Viewing original complaint and submitted repair side by side"}
        </p>
        <div className="inline-flex rounded-lg border border-[#DDD7CB] bg-[#F6F4EF] p-0.5 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setMode("slider")}
            className={`rounded-md px-2.5 py-1 transition cursor-pointer ${
              mode === "slider"
                ? "bg-white text-[#1C1917] shadow-xs"
                : "text-[#57534E] hover:text-[#292524]"
            }`}
          >
            Compare Slider
          </button>
          <button
            type="button"
            onClick={() => setMode("side")}
            className={`rounded-md px-2.5 py-1 transition cursor-pointer ${
              mode === "side"
                ? "bg-white text-[#1C1917] shadow-xs"
                : "text-[#57534E] hover:text-[#292524]"
            }`}
          >
            Side-by-Side
          </button>
        </div>
      </div>

      {mode === "slider" ? (
        <div
          ref={containerRef}
          className="relative w-full aspect-[16/10] rounded-md overflow-hidden border border-[#DDD7CB] bg-slate-900 select-none touch-none cursor-ew-resize"
          onPointerDown={(e) => {
            draggingRef.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            updateFromClientX(e.clientX);
          }}
          onPointerMove={(e) => {
            if (!draggingRef.current) return;
            updateFromClientX(e.clientX);
          }}
          onPointerUp={() => {
            draggingRef.current = false;
          }}
        >
          {/* After image (bottom full layer) */}
          <img
            src={afterUrl}
            alt={afterLabel}
            draggable={false}
            className="absolute inset-0 h-full w-full object-cover"
          />

          {/* Before image (clipped left layer) */}
          <div
            className="absolute inset-0 overflow-hidden"
            style={{ width: `${position}%` }}
          >
            <img
              src={beforeUrl}
              alt={beforeLabel}
              draggable={false}
              className="absolute inset-0 h-full w-full object-cover"
              style={{
                width: containerRef.current
                  ? `${containerRef.current.offsetWidth}px`
                  : "100%",
                maxWidth: "none",
              }}
            />
          </div>

          {/* Corner labels */}
          <span className="pointer-events-none absolute top-3 left-3 rounded-md bg-red-600/90 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white shadow">
            {beforeLabel}
          </span>
          <span className="pointer-events-none absolute top-3 right-3 rounded-md bg-emerald-600/90 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white shadow">
            {afterLabel}
          </span>

          {/* Divider handle */}
          <div
            className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_12px_rgba(0,0,0,0.6)]"
            style={{ left: `${position}%`, transform: "translateX(-50%)" }}
          >
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#1C1917] shadow-lg ring-2 ring-[#9A3412]">
              <MoveHorizontal className="h-5 w-5" />
            </div>
          </div>

          {/* Accessible range input for keyboard navigation */}
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(position)}
            onChange={(e) => setPosition(Number(e.target.value))}
            aria-label="Compare before and after evidence photos"
            className="sr-only"
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-md border border-[#DDD7CB] overflow-hidden bg-slate-900">
            <div className="bg-red-600 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-white">
              {beforeLabel}
            </div>
            <img
              src={beforeUrl}
              alt={beforeLabel}
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
          <div className="rounded-md border border-[#DDD7CB] overflow-hidden bg-slate-900">
            <div className="bg-emerald-600 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-white">
              {afterLabel}
            </div>
            <img
              src={afterUrl}
              alt={afterLabel}
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
        </div>
      )}
    </div>
  );
}
