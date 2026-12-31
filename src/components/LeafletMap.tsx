"use client";

import dynamic from "next/dynamic";
import type { MapMarkerItem } from "./LeafletMapInner";

const LeafletMapInner = dynamic(() => import("./LeafletMapInner"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[360px] rounded-md border border-[#DDD7CB] bg-[#EFECE5] flex items-center justify-center text-sm font-medium text-[#57534E] animate-pulse">
      Loading interactive map...
    </div>
  ),
});

export type { MapMarkerItem };
export { LeafletMapInner as LeafletMap };
