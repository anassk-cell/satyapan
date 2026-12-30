"use client";

import React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  RotateCcw,
  Scale,
} from "lucide-react";
import {
  computeDepartmentBreakdown,
  computeMetrics,
  computeMonthlyTrends,
  computeStatusDistribution,
} from "@/lib/analytics";
import { useStore } from "@/lib/store";
import { PortalShell } from "@/components/PortalShell";
import { StatCard } from "@/components/StatCard";
import {
  DepartmentComparisonChart,
  MonthlyTrendsChart,
  StatusDistributionDonut,
} from "@/components/Charts";

export default function OfficerRadarPage() {
  const { state } = useStore();
  const m = computeMetrics(state.complaints);
  const deptRows = computeDepartmentBreakdown(state.complaints).sort(
    (a, b) => b.truthGap - a.truthGap || b.slaBreached - a.slaBreached
  );
  const monthly = computeMonthlyTrends(state.complaints);
  const statusDist = computeStatusDistribution(state.complaints);

  return (
    <PortalShell portal="officer">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#14243A]">Officer Radar</h1>
          <p className="mt-1 text-sm text-slate-600">
            Department accountability telemetry — tracking verified closures, reopens, SLA
            breaches, and Truth Gap.
          </p>
        </div>

        {/* 5 Radar KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
          <StatCard
            label="Verified Closure Rate"
            value={`${m.verifiedClosureRate}%`}
            sublabel={`${m.citizenVerifiedClosures} of ${m.officerClaimedClosures} claimed`}
            icon={CheckCircle2}
            accent="green"
          />
          <StatCard
            label="Reopen Rate"
            value={`${m.reopenRate}%`}
            sublabel="Disputed / reopened issues"
            icon={RotateCcw}
            accent="red"
          />
          <StatCard
            label="SLA Breach Rate"
            value={`${m.slaBreachRate}%`}
            sublabel={`${m.slaBreached} breached SLA`}
            icon={AlertTriangle}
            accent="amber"
          />
          <StatCard
            label="Avg Time to Verify"
            value={`${m.avgTimeToVerifiedHours}h`}
            sublabel="Created → Citizen Verified"
            icon={Clock}
            accent="blue"
          />
          <StatCard
            label="Truth Gap"
            value={m.truthGap}
            sublabel="Claimed − Verified"
            icon={Scale}
            accent="navy"
            highlight={m.truthGap > 0}
          />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h2 className="text-base font-extrabold text-[#14243A] mb-1">
              Department-wise Claimed vs. Citizen-Verified Closures
            </h2>
            <p className="text-xs text-slate-500 mb-4">
              Visible gap between blue (claimed) and green (verified) bars highlights where
              follow-up verification is needed.
            </p>
            <DepartmentComparisonChart data={deptRows} />
          </div>

          <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h2 className="text-base font-extrabold text-[#14243A] mb-1">
              Status Distribution
            </h2>
            <p className="text-xs text-slate-500 mb-4">Current lifecycle breakdown.</p>
            <StatusDistributionDonut data={statusDist} />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="text-base font-extrabold text-[#14243A] mb-1">
            Monthly Resolution &amp; Verification Trends
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Jul–Nov shown as simulated historical baseline; <strong>Dec (Live)</strong> updates
            directly from current complaints.
          </p>
          <MonthlyTrendsChart data={monthly} />
        </div>

        {/* Departments Requiring Attention Table */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="text-base font-extrabold text-[#14243A]">
              Departments Requiring Attention
            </h2>
            <p className="text-xs text-slate-500">
              Sorted by largest Truth Gap and SLA breaches.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-bold uppercase text-slate-500">
                  <th className="px-5 py-3">Department</th>
                  <th className="px-5 py-3 text-right">Total</th>
                  <th className="px-5 py-3 text-right">Claimed</th>
                  <th className="px-5 py-3 text-right">Verified</th>
                  <th className="px-5 py-3 text-right">Truth Gap</th>
                  <th className="px-5 py-3 text-right">SLA Breached</th>
                  <th className="px-5 py-3 text-right">Verification Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {deptRows.map((d) => (
                  <tr key={d.departmentId} className="hover:bg-slate-50">
                    <td className="px-5 py-3.5 font-bold text-[#14243A]">{d.fullName}</td>
                    <td className="px-5 py-3.5 text-right tabular-nums">{d.total}</td>
                    <td className="px-5 py-3.5 text-right tabular-nums text-blue-700 font-semibold">
                      {d.claimed}
                    </td>
                    <td className="px-5 py-3.5 text-right tabular-nums text-emerald-700 font-semibold">
                      {d.verified}
                    </td>
                    <td className="px-5 py-3.5 text-right tabular-nums">
                      <span
                        className={`rounded-full px-2 py-0.5 font-bold ${
                          d.truthGap >= 2
                            ? "bg-amber-100 text-amber-800"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {d.truthGap}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right tabular-nums">
                      <span
                        className={d.slaBreached > 0 ? "font-bold text-red-600" : "text-slate-500"}
                      >
                        {d.slaBreached}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right font-bold tabular-nums text-[#14243A]">
                      {d.verifiedRate}%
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
