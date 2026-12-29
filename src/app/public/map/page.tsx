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
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#14243A] mb-1.5"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Transparency Stats
            </Link>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#14243A]">
              Public Complaint Map
            </h1>
            <p className="text-sm text-slate-600">
              Explore anonymized complaint density and verification outcomes across city wards.
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3.5 py-2 text-xs font-bold text-[#0F9D8A]">
            <Lock className="h-3.5 w-3.5" /> Coordinates rounded • PII hidden
          </div>
        </div>

        {/* Filter Bar */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white outline-none"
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
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
              Department
            </label>
            <select
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white outline-none"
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
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
              Verification Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white outline-none"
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
                ? "border-[#0F9D8A] bg-teal-50 text-[#0F9D8A]"
                : "border-slate-200 bg-white text-slate-600"
            }`}
          >
            <Layers className="h-4 w-4" />
            Density Overlay: {showDensity ? "ON" : "OFF"}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Interactive Map */}
          <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-3 shadow-xs space-y-3">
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
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-600">
                  <span className="h-3 w-3 rounded-full bg-[#16A34A]" /> Verified
                </span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-600">
                  <span className="h-3 w-3 rounded-full bg-[#F59E0B]" /> Awaiting Verify
                </span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-600">
                  <span className="h-3 w-3 rounded-full bg-[#DC2626]" /> Disputed / Escalated
                </span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-600">
                  <span className="h-3 w-3 rounded-full bg-[#2563EB]" /> In Progress
                </span>
              </div>
              <span className="font-bold text-[#14243A]">
                Showing {filtered.length} complaint{filtered.length === 1 ? "" : "s"}
              </span>
            </div>
          </div>

          {/* Count by Location Sidebar */}
          <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <h2 className="text-base font-extrabold text-[#14243A] flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#0F9D8A]" />
              Complaint Count by Area
            </h2>
            <div className="space-y-2.5 max-h-[450px] overflow-y-auto pr-1">
              {wardCounts.length === 0 ? (
                <p className="text-xs text-slate-500">No complaints match your filters.</p>
              ) : (
                wardCounts.map((w) => (
                  <div
                    key={w.ward}
                    className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#14243A]">{w.ward}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {w.verified} verified • {w.awaiting} awaiting • {w.disputed} disputed
                      </p>
                    </div>
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#14243A] text-xs font-extrabold text-white tabular-nums shrink-0">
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
