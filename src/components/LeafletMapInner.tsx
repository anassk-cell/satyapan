"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import { isVerifiedStatus } from "@/lib/state-machine";
import type { ComplaintStatus } from "@/lib/types";

export interface MapMarkerItem {
  id: string;
  label: string;
  sublabel?: string;
  department?: string;
  category?: string;
  status: ComplaintStatus;
  lat: number;
  lng: number;
  cesScore?: number | null;
}

function getMarkerColor(status: ComplaintStatus): string {
  if (isVerifiedStatus(status)) return "#166534";
  if (status === "Awaiting Citizen Verification" || status === "Evidence Submitted") return "#B45309";
  if (status === "Disputed / Reopened" || status === "Escalated") return "#991B1B";
  if (status === "In Progress") return "#9A3412";
  return "#64748B";
}

export default function LeafletMapInner({
  mode,
  center = [18.528, 73.848],
  zoom = 12,
  markers = [],
  pickedLocation,
  onPickLocation,
  height = "360px",
  showDensity = false,
}: {
  mode: "picker" | "viewer" | "public";
  center?: [number, number];
  zoom?: number;
  markers?: MapMarkerItem[];
  pickedLocation?: { lat: number; lng: number };
  onPickLocation?: (lat: number, lng: number) => void;
  height?: string;
  showDensity?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const onPickRef = useRef(onPickLocation);
  onPickRef.current = onPickLocation;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center,
      zoom,
      scrollWheelZoom: mode === "public",
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    if (mode === "picker") {
      map.on("click", (e: L.LeafletMouseEvent) => {
        onPickRef.current?.(
          Math.round(e.latlng.lat * 10000) / 10000,
          Math.round(e.latlng.lng * 10000) / 10000
        );
      });
    }

    // Handle responsive resize
    setTimeout(() => map.invalidateSize(), 120);

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update markers & density overlays reactively
  useEffect(() => {
    const group = layerGroupRef.current;
    const map = mapRef.current;
    if (!group || !map) return;

    group.clearLayers();

    if (mode === "picker" && pickedLocation) {
      L.circleMarker([pickedLocation.lat, pickedLocation.lng], {
        radius: 10,
        color: "#FFFFFF",
        weight: 3,
        fillColor: "#9A3412",
        fillOpacity: 1,
      })
        .bindPopup(
          `<div style="font-size:12px;"><strong>Selected Complaint Pin</strong><br/>${pickedLocation.lat.toFixed(4)}, ${pickedLocation.lng.toFixed(4)}</div>`
        )
        .addTo(group);

      L.circle([pickedLocation.lat, pickedLocation.lng], {
        radius: 160,
        color: "#9A3412",
        weight: 1,
        fillColor: "#9A3412",
        fillOpacity: 0.12,
      }).addTo(group);
      return;
    }

    for (const m of markers) {
      const color = getMarkerColor(m.status);

      if (mode === "public" && showDensity) {
        L.circle([m.lat, m.lng], {
          radius: 480,
          color: "transparent",
          fillColor: color,
          fillOpacity: 0.16,
        }).addTo(group);
      }

      const circle = L.circleMarker([m.lat, m.lng], {
        radius: mode === "viewer" ? 11 : 9,
        color: "#FFFFFF",
        weight: 2.5,
        fillColor: color,
        fillOpacity: 0.94,
      });

      const cesLine =
        typeof m.cesScore === "number"
          ? `<div style="margin-top:4px;font-size:11px;color:#475569;">Evidence Score (CES): <strong>${m.cesScore}/100</strong></div>`
          : "";

      const privacyNote =
        mode === "public"
          ? `<div style="margin-top:6px;padding-top:5px;border-top:1px solid #e2e8f0;font-size:10px;color:#9A3412;font-weight:600;">Anonymized • Citizen PII Hidden</div>`
          : "";

      circle.bindPopup(
        `<div style="min-width:190px;font-family:system-ui,sans-serif;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <strong style="font-size:12px;color:#1C1917;">${m.id}</strong>
            <span style="font-size:10px;font-weight:700;color:${color};">${m.status}</span>
          </div>
          <div style="font-size:12px;color:#1F2937;margin-top:4px;font-weight:600;">${m.label}</div>
          ${m.department ? `<div style="font-size:11px;color:#64748B;margin-top:2px;">${m.department}</div>` : ""}
          ${m.sublabel ? `<div style="font-size:11px;color:#64748B;margin-top:2px;">${m.sublabel}</div>` : ""}
          ${cesLine}
          ${privacyNote}
        </div>`
      );
      circle.addTo(group);
    }

    if (mode === "viewer" && markers.length === 1) {
      map.setView([markers[0].lat, markers[0].lng], 15);
    }
  }, [mode, markers, pickedLocation, showDensity]);

  return (
    <div
      ref={containerRef}
      style={{ height }}
      className="w-full rounded-md overflow-hidden border border-[#DDD7CB] bg-[#EFECE5]"
    />
  );
}
