"use client";

import React from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Download,
  FileText,
  Info,
  Lock,
  MapPin,
  Scale,
  ShieldAlert,
} from "lucide-react";
import {
  anonymizeForPublic,
  computeCategoryBreakdown,
  computeDepartmentBreakdown,
  computeMetrics,
  computeMonthlyTrends,
  computeWardBreakdown,
} from "@/lib/analytics";
import { useStore } from "@/lib/store";
import { PortalShell } from "@/components/PortalShell";
import { StatCard } from "@/components/StatCard";
import { StatusBadge } from "@/components/StatusBadge";
import {
  CategoryBarChart,
  DepartmentComparisonChart,
  MonthlyTrendsChart,
} from "@/components/Charts";
import { formatDate } from "@/lib/utils";

export default function PublicDashboardPage() {
  const { state } = useStore();
  const m = computeMetrics(state.complaints);
  const deptRows = computeDepartmentBreakdown(state.complaints);
  const monthly = computeMonthlyTrends(state.complaints);
  const categories = computeCategoryBreakdown(state.complaints);
  const wards = computeWardBreakdown(state.complaints);
  const publicLedger = state.complaints.map(anonymizeForPublic);

  const handleExportCsv = () => {
    const headers = [
      "Complaint ID",
      "Category",
      "Department",
      "Ward (Approx)",
      "Status",
      "Priority",
      "Filed Date",
      "Claimed Closed",
      "Verified Date",
      "Reopen Count",
      "CES Score",
    ];
    const escapeCell = (v: unknown) => {
      const s = v === null || v === undefined ? "" : String(v);
      return `"${s.replace(/"/g, '""')}"`;
    };
    const rows = publicLedger.map((r) => [
      r.id,
      r.category,
      r.departmentName,
      r.ward,
      r.status,
      r.priority,
      r.createdAt,
      r.claimedClosureAt ?? "",
      r.verifiedAt ?? "",
      r.reopenCount,
      r.cesScore ?? "",
    ]);
    const csv = [headers, ...rows].map((row) => row.map(escapeCell).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `satyapan-public-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const verifiedPct =
    m.officerClaimedClosures > 0
      ? Math.round((m.citizenVerifiedClosures / m.officerClaimedClosures) * 100)
      : 0;
  const awaitingPct =
    m.officerClaimedClosures > 0
      ? Math.round((m.awaitingVerification / m.officerClaimedClosures) * 100)
      : 0;
  const disputedPct =
    m.officerClaimedClosures > 0
      ? Math.max(0, 100 - verifiedPct - awaitingPct)
      : 0;

  return (
    <PortalShell portal="public">
      <div className="space-y-6">
        {/* Header + Privacy Badge */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-[11px] font-bold text-[#0F9D8A] mb-2">
              <Lock className="h-3 w-3" /> Open Access • Zero Personal Data Exposed
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#14243A]">
              Public Transparency Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Live comparison of officer-claimed closures versus citizen-verified resolutions
              across municipal departments.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-[#14243A] hover:bg-slate-50 transition cursor-pointer"
            >
              <Download className="h-4 w-4 text-[#0F9D8A]" /> Export CSV
            </button>
            <Link
              href="/public/map"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#14243A] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1E3352] transition"
            >
              <MapPin className="h-4 w-4 text-[#2DD4BF]" /> Open Public Complaint Map
            </Link>
          </div>
        </div>

        {/* Top 6 KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
          <StatCard
            label="Total Received"
            value={m.total}
            icon={FileText}
            accent="navy"
          />
          <StatCard
            label="Officer-Claimed"
            value={m.officerClaimedClosures}
            icon={ClipboardCheck}
            accent="blue"
          />
          <StatCard
            label="Citizen-Verified"
            value={m.citizenVerifiedClosures}
            icon={CheckCircle2}
            accent="green"
          />
          <StatCard
            label="Disputed"
            value={m.disputedClosures}
            icon={ShieldAlert}
            accent="red"
          />
          <StatCard
            label="Pending / Active"
            value={m.pending + m.inProgress}
            icon={Clock}
            accent="slate"
          />
          <StatCard
            label="Overall Truth Gap"
            value={m.truthGap}
            icon={Scale}
            accent="amber"
            highlight={m.truthGap > 0}
          />
        </div>

        {/* Truth Gap Spotlight Card */}
        <div className="rounded-2xl bg-[#14243A] text-white p-6 sm:p-7 shadow-md">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-xs font-bold uppercase tracking-widest text-teal-300">
                Core Transparency Metric
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                Truth Gap = Officer-Claimed − Citizen-Verified
              </h2>
              <div className="inline-flex flex-wrap items-center gap-3 rounded-xl bg-white/10 border border-white/15 px-4 py-3 font-mono text-sm sm:text-base">
                <span className="text-blue-300 font-bold">
                  {m.officerClaimedClosures} Claimed
                </span>
                <span className="text-slate-400">−</span>
                <span className="text-emerald-300 font-bold">
                  {m.citizenVerifiedClosures} Verified
                </span>
                <span className="text-slate-400">=</span>
                <span className="text-amber-300 font-extrabold text-xl">
                  {m.truthGap} Unverified
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed max-w-2xl flex items-start gap-2 pt-1">
                <Info className="h-4 w-4 text-teal-300 shrink-0 mt-0.5" />
                <span>
                  This means <strong>{m.truthGap}</strong> claimed closure
                  {m.truthGap === 1 ? " has" : "s have"} not yet been confirmed by citizens (
                  {m.awaitingVerification} awaiting response, {m.disputedClosures} disputed). A
                  Truth Gap does <em>not</em> automatically mean all {m.truthGap} were falsely
                  closed — it proves transparency instead of assuming success.
                </span>
              </p>
            </div>

            <div className="lg:col-span-5 space-y-3">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-300">Composition of Claimed Closures</span>
                <span className="text-emerald-300">{verifiedPct}% Verified</span>
              </div>
              <div className="h-5 w-full rounded-full overflow-hidden flex bg-slate-800">
                <div
                  className="bg-[#16A34A] transition-all duration-500"
                  style={{ width: `${verifiedPct}%` }}
                  title={`Citizen Verified: ${verifiedPct}%`}
                />
                <div
                  className="bg-[#F59E0B] transition-all duration-500"
                  style={{ width: `${awaitingPct}%` }}
                  title={`Awaiting Verification: ${awaitingPct}%`}
                />
                <div
                  className="bg-[#DC2626] transition-all duration-500"
                  style={{ width: `${disputedPct}%` }}
                  title={`Disputed: ${disputedPct}%`}
                />
              </div>
              <div className="flex flex-wrap gap-4 text-[11px] text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#16A34A]" /> Verified (
                  {m.citizenVerifiedClosures})
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]" /> Awaiting (
                  {m.awaitingVerification})
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#DC2626]" /> Disputed (
                  {m.disputedClosures})
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Analytics Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h2 className="text-base font-extrabold text-[#14243A] mb-1">
              Department-wise Comparison
            </h2>
            <p className="text-xs text-slate-500 mb-4">
              Officer-claimed closures vs. citizen-verified closures vs. disputed items.
            </p>
            <DepartmentComparisonChart data={deptRows} />
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h2 className="text-base font-extrabold text-[#14243A] mb-1">
              Complaint Categories
            </h2>
            <p className="text-xs text-slate-500 mb-4">
              Volume received vs. verified fixes by civic category.
            </p>
            <CategoryBarChart data={categories} />
          </div>
        </div>

        {/* Analytics Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h2 className="text-base font-extrabold text-[#14243A] mb-1">
              Monthly Grievance &amp; Verification Trends
            </h2>
            <p className="text-xs text-slate-500 mb-4">
              Jul–Nov shown as simulated historical baseline; <strong>Dec (Live)</strong> reflects
              real-time state from this session.
            </p>
            <MonthlyTrendsChart data={monthly} />
          </div>

          <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h2 className="text-base font-extrabold text-[#14243A] mb-3">
              Location-wise Distribution
            </h2>
            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {wards.map((w) => (
                <div
                  key={w.ward}
                  className="flex items-center justify-between text-xs border-b border-slate-100 pb-2 last:border-0"
                >
                  <div>
                    <p className="font-bold text-[#14243A]">{w.ward}</p>
                    <p className="text-[10px] text-slate-500">
                      {w.verified} verified • {w.disputed} disputed
                    </p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-extrabold text-[#14243A] tabular-nums">
                    {w.total}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Anonymized Transparency Ledger */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          <div className="border-b border-slate-100 px-5 py-4 flex items-center justify-between flex-wrap gap-2">
            <div>
              <h2 className="text-base font-extrabold text-[#14243A]">
                Anonymized Public Grievance Ledger
              </h2>
              <p className="text-xs text-slate-500">
                Personal names, mobile numbers, emails, and exact street addresses are excluded.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-md bg-teal-50 px-2.5 py-1 text-[11px] font-bold text-[#0F9D8A]">
              <Lock className="h-3 w-3" /> PII Redacted
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-bold uppercase text-slate-500">
                  <th className="px-5 py-3">Complaint ID</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Department</th>
                  <th className="px-5 py-3">Ward (Approx.)</th>
                  <th className="px-5 py-3">Filed</th>
                  <th className="px-5 py-3">CES Flag</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {publicLedger.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3 font-mono font-bold text-[#2563EB]">{row.id}</td>
                    <td className="px-5 py-3 font-semibold text-[#14243A]">{row.category}</td>
                    <td className="px-5 py-3 text-slate-600">{row.departmentName}</td>
                    <td className="px-5 py-3 text-slate-600">{row.ward}</td>
                    <td className="px-5 py-3 text-slate-500">{formatDate(row.createdAt)}</td>
                    <td className="px-5 py-3 tabular-nums">
                      {row.cesScore !== null ? (
                        <span
                          className={`rounded px-2 py-0.5 font-bold ${
                            row.cesScore >= 80
                              ? "bg-emerald-50 text-emerald-700"
                              : row.cesScore >= 55
                                ? "bg-amber-50 text-amber-800"
                                : "bg-red-50 text-red-700"
                          }`}
                        >
                          {row.cesScore}/100
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={row.status} size="xs" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
