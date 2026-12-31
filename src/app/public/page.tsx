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
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#DDD7CB] pb-5">
          <div className="min-w-0">
            <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#1C1917]">
              Public Transparency Dashboard
            </h1>
            <p className="mt-1 text-sm text-[#44403C]">
              Officer-claimed closures compared against citizen-verified resolutions. No personal citizen data is published here.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#C4BCB0] bg-white px-3.5 py-2 text-xs font-semibold text-[#1C1917] hover:bg-[#F6F4EF] transition cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-[#9A3412]" /> Export CSV
            </button>
            <Link
              href="/public/map"
              className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#1C1917] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#292524] transition"
            >
              <MapPin className="h-3.5 w-3.5" /> Complaint Map
            </Link>
          </div>
        </div>

        {/* Top 6 KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <StatCard
            label="Total received"
            value={m.total}
            icon={FileText}
            accent="navy"
          />
          <StatCard
            label="Officer-claimed"
            value={m.officerClaimedClosures}
            icon={ClipboardCheck}
            accent="blue"
          />
          <StatCard
            label="Citizen-verified"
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
            label="Open / active"
            value={m.pending + m.inProgress}
            icon={Clock}
            accent="slate"
          />
          <StatCard
            label="Truth gap"
            value={m.truthGap}
            icon={Scale}
            accent="amber"
            highlight={m.truthGap > 0}
          />
        </div>

        {/* Truth Gap Summary Panel */}
        <div className="rounded-md border border-[#DDD7CB] bg-[#1C1917] text-white p-5 sm:p-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-2.5">
              <p className="text-xs font-medium text-slate-300">
                Verification Gap
              </p>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                {m.officerClaimedClosures} claimed − {m.citizenVerifiedClosures} verified ={" "}
                <span className="text-amber-300 tabular-nums">{m.truthGap} unverified</span>
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed max-w-2xl flex items-start gap-2 pt-0.5">
                <Info className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                <span>
                  {m.awaitingVerification} awaiting citizen response and {m.disputedClosures} disputed. Silence never auto-closes a complaint.
                </span>
              </p>
            </div>

            <div className="lg:col-span-5 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-medium">
                <span className="text-slate-300">Claimed closures breakdown</span>
                <span className="text-emerald-300 tabular-nums">{verifiedPct}% verified</span>
              </div>
              <div className="h-3 w-full rounded-sm overflow-hidden flex bg-slate-800">
                <div
                  className="bg-[#166534] transition-all duration-500"
                  style={{ width: `${verifiedPct}%` }}
                  title={`Citizen Verified: ${verifiedPct}%`}
                />
                <div
                  className="bg-[#B45309] transition-all duration-500"
                  style={{ width: `${awaitingPct}%` }}
                  title={`Awaiting Verification: ${awaitingPct}%`}
                />
                <div
                  className="bg-[#991B1B] transition-all duration-500"
                  style={{ width: `${disputedPct}%` }}
                  title={`Disputed: ${disputedPct}%`}
                />
              </div>
              <div className="flex flex-wrap gap-4 text-[11px] text-slate-300 tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-xs bg-[#166534]" /> Verified ({m.citizenVerifiedClosures})
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-xs bg-[#B45309]" /> Awaiting ({m.awaitingVerification})
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-xs bg-[#991B1B]" /> Disputed ({m.disputedClosures})
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Analytics Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-md border border-[#DDD7CB] bg-white p-5">
            <h2 className="text-sm font-bold text-[#1C1917] mb-0.5">
              Department-wise Comparison
            </h2>
            <p className="text-xs text-[#57534E] mb-4">
              Officer-claimed closures vs. citizen-verified resolutions vs. disputed items.
            </p>
            <DepartmentComparisonChart data={deptRows} />
          </div>

          <div className="lg:col-span-5 rounded-md border border-[#DDD7CB] bg-white p-5">
            <h2 className="text-sm font-bold text-[#1C1917] mb-0.5">
              Complaint Categories
            </h2>
            <p className="text-xs text-[#57534E] mb-4">
              Volume received vs. verified fixes by category.
            </p>
            <CategoryBarChart data={categories} />
          </div>
        </div>

        {/* Analytics Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-8 rounded-md border border-[#DDD7CB] bg-white p-5">
            <h2 className="text-sm font-bold text-[#1C1917] mb-0.5">
              Monthly Activity
            </h2>
            <p className="text-xs text-[#57534E] mb-4">
              Computed directly from complaint record timestamps.
            </p>
            <MonthlyTrendsChart data={monthly} />
          </div>

          <div className="lg:col-span-4 rounded-md border border-[#DDD7CB] bg-white p-5">
            <h2 className="text-sm font-bold text-[#1C1917] mb-3">
              Wards
            </h2>
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {wards.map((w) => (
                <div
                  key={w.ward}
                  className="flex items-center justify-between text-xs border-b border-[#EFECE5] pb-2 last:border-0"
                >
                  <div>
                    <p className="font-semibold text-[#1C1917]">{w.ward}</p>
                    <p className="text-[11px] text-[#57534E]">
                      {w.verified} verified · {w.disputed} disputed
                    </p>
                  </div>
                  <span className="font-bold text-[#1C1917] tabular-nums">
                    {w.total}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Anonymized Transparency Ledger */}
        <div className="rounded-md border border-[#DDD7CB] bg-white overflow-hidden">
          <div className="border-b border-[#DDD7CB] px-5 py-3.5 flex items-center justify-between flex-wrap gap-2">
            <div>
              <h2 className="text-sm font-bold text-[#1C1917]">
                Public Grievance Ledger
              </h2>
              <p className="text-xs text-[#57534E]">
                Names, phone numbers, emails, and exact street addresses are excluded.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#57534E]">
              <Lock className="h-3.5 w-3.5 text-[#9A3412]" /> PII excluded
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F6F4EF] border-b border-[#DDD7CB] text-[11px] font-semibold text-[#57534E]">
                  <th className="px-4 py-2.5">ID</th>
                  <th className="px-4 py-2.5">Category</th>
                  <th className="px-4 py-2.5">Department</th>
                  <th className="px-4 py-2.5">Ward</th>
                  <th className="px-4 py-2.5">Filed</th>
                  <th className="px-4 py-2.5">CES</th>
                  <th className="px-4 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {publicLedger.map((row) => (
                  <tr key={row.id} className="hover:bg-[#F6F4EF]">
                    <td className="px-4 py-2.5 font-mono font-semibold text-[#7C2D12] whitespace-nowrap">{row.id}</td>
                    <td className="px-4 py-2.5 font-medium text-[#1C1917] whitespace-nowrap">{row.category}</td>
                    <td className="px-4 py-2.5 text-[#44403C] whitespace-nowrap">{row.departmentName}</td>
                    <td className="px-4 py-2.5 text-[#44403C] whitespace-nowrap">{row.ward}</td>
                    <td className="px-4 py-2.5 text-[#57534E] whitespace-nowrap">{formatDate(row.createdAt)}</td>
                    <td className="px-4 py-2.5 tabular-nums font-semibold whitespace-nowrap">
                      {row.cesScore !== null ? (
                        <span
                          className={
                            row.cesScore >= 80
                              ? "text-[#166534]"
                              : row.cesScore >= 55
                                ? "text-amber-700"
                                : "text-red-700"
                          }
                        >
                          {row.cesScore}/100
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap">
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
