"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Layers, Lock, MapPin } from "lucide-react";
import { anonymizeForPublic, computeWardBreakdown } from "@/lib/analytics";
import { DEPARTMENTS } from "@/lib/seed-data";
import { isVerifiedStatus } from "@/lib/state-machine";
import { useStore } from "@/lib/store";
import { CATEGORIES } from "@/lib/types";
import { PortalShell } from "@/components/PortalShell";
import { LeafletMap, type MapMarkerItem } from "@/components/LeafletMap";

export default function PublicMapPage() {
  const { state } = useStore();
  const [category, setCategory] = useState("All");
  const [departmentId, setDepartmentId] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showDensity, setShowDensity] = useState(true);

  const filtered = useMemo(() => {
    return state.complaints.filter((c) => {
      const matchCat = category === "All" || c.category === category;
      const matchDept = departmentId === "All" || c.departmentId === departmentId;
      const matchStatus =
        statusFilter === "All"
          ? true
          : statusFilter === "Verified"
            ? isVerifiedStatus(c.status)
            : statusFilter === "Awaiting Verification"
              ? c.status === "Awaiting Citizen Verification"
              : statusFilter === "Disputed / Escalated"
                ? c.status === "Disputed / Reopened" || c.status === "Escalated"
                : ["Submitted", "Received", "Assigned", "In Progress"].includes(c.status);
      return matchCat && matchDept && matchStatus;
    });
  }, [state.complaints, category, departmentId, statusFilter]);

  const markers: MapMarkerItem[] = useMemo(() => {
    return filtered.map((c) => {
      const anon = anonymizeForPublic(c);
      return {
        id: anon.id,
        label: anon.category,
        sublabel: `Ward: ${anon.ward}`,
        department: anon.departmentName,
        category: anon.category,
        status: anon.status,
        lat: anon.lat,
        lng: anon.lng,
        cesScore: anon.cesScore,
      };
    });
  }, [filtered]);

  const wardCounts = useMemo(() => computeWardBreakdown(filtered), [filtered]);

  return (
    <PortalShell portal="public">
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <Link
              href="/public"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#44403C] hover:text-[#1C1917] mb-1.5"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Transparency Stats
            </Link>
            <h1 className="text-2xl sm:text-3xl font-semibold font-display text-[#1C1917]">
              Public Complaint Map
            </h1>
            <p className="text-sm text-[#44403C]">
              Explore anonymized complaint density and verification outcomes across city wards.
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-md border border-[#E6C9BC] bg-[#FDF8F5] px-3.5 py-2 text-xs font-bold text-[#9A3412]">
            <Lock className="h-3.5 w-3.5" /> Coordinates rounded • PII hidden
          </div>
        </div>

        {/* Filter Bar */}
        <div className="rounded-md border border-[#DDD7CB] bg-white p-4 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-[11px] font-bold uppercase text-[#57534E] mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-[#C4BCB0] px-3 py-2 text-xs bg-white outline-none"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-[#57534E] mb-1">
              Department
            </label>
            <select
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              className="w-full rounded-lg border border-[#C4BCB0] px-3 py-2 text-xs bg-white outline-none"
            >
              <option value="All">All Departments</option>
              {DEPARTMENTS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.shortName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-[#57534E] mb-1">
              Verification Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full rounded-lg border border-[#C4BCB0] px-3 py-2 text-xs bg-white outline-none"
            >
              <option value="All">All Statuses</option>
              <option value="Verified">Citizen Verified</option>
              <option value="Awaiting Verification">Awaiting Verification</option>
              <option value="Disputed / Escalated">Disputed / Escalated</option>
              <option value="Active">In Progress / Pending</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => setShowDensity((v) => !v)}
            className={`inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-bold transition cursor-pointer ${
              showDensity
                ? "border-[#9A3412] bg-[#FDF8F5] text-[#9A3412]"
                : "border-[#DDD7CB] bg-white text-[#44403C]"
            }`}
          >
            <Layers className="h-4 w-4" />
            Density Overlay: {showDensity ? "ON" : "OFF"}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Interactive Map */}
          <div className="lg:col-span-8 rounded-md border border-[#DDD7CB] bg-white p-3 shadow-xs space-y-3">
            <LeafletMap
              mode="public"
              center={[18.528, 73.852]}
              zoom={12}
              markers={markers}
              showDensity={showDensity}
              height="490px"
            />
            <div className="flex flex-wrap items-center justify-between gap-3 px-2 pb-1 text-xs">
              <div className="flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#44403C]">
                  <span className="h-3 w-3 rounded-full bg-[#166534]" /> Verified
                </span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#44403C]">
                  <span className="h-3 w-3 rounded-full bg-[#B45309]" /> Awaiting Verify
                </span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#44403C]">
                  <span className="h-3 w-3 rounded-full bg-[#991B1B]" /> Disputed / Escalated
                </span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#44403C]">
                  <span className="h-3 w-3 rounded-full bg-[#9A3412]" /> In Progress
                </span>
              </div>
              <span className="font-bold text-[#1C1917]">
                Showing {filtered.length} complaint{filtered.length === 1 ? "" : "s"}
              </span>
            </div>
          </div>

          {/* Count by Location Sidebar */}
          <div className="lg:col-span-4 rounded-md border border-[#DDD7CB] bg-white p-5 shadow-xs space-y-4">
            <h2 className="text-base font-semibold font-display text-[#1C1917] flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#9A3412]" />
              Complaint Count by Area
            </h2>
            <div className="space-y-2.5 max-h-[450px] overflow-y-auto pr-1">
              {wardCounts.length === 0 ? (
                <p className="text-xs text-[#57534E]">No complaints match your filters.</p>
              ) : (
                wardCounts.map((w) => (
                  <div
                    key={w.ward}
                    className="rounded-md border border-[#EFECE5] bg-[#F6F4EF]/70 p-3 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#1C1917]">{w.ward}</p>
                      <p className="text-[11px] text-[#57534E] mt-0.5">
                        {w.verified} verified • {w.awaiting} awaiting • {w.disputed} disputed
                      </p>
                    </div>
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1C1917] text-xs font-semibold font-display text-white tabular-nums shrink-0">
                      {w.total}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
