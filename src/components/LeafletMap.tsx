"use client";

import dynamic from "next/dynamic";
import type { MapMarkerItem } from "./LeafletMapInner";

const LeafletMapInner = dynamic(() => import("./LeafletMapInner"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[360px] rounded-xl border border-slate-200 bg-slate-100 flex items-center justify-center text-sm font-medium text-slate-500 animate-pulse">
      Loading interactive map...
    </div>
  ),
});

export type { MapMarkerItem };
export { LeafletMapInner as LeafletMap };
