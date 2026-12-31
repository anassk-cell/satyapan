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
          <h1 className="text-2xl sm:text-3xl font-semibold font-display text-[#1C1917]">Officer Radar</h1>
          <p className="mt-1 text-sm text-[#44403C]">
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
          <div className="lg:col-span-8 rounded-md border border-[#DDD7CB] bg-white p-5 shadow-xs">
            <h2 className="text-base font-semibold font-display text-[#1C1917] mb-1">
              Department-wise Claimed vs. Citizen-Verified Closures
            </h2>
            <p className="text-xs text-[#57534E] mb-4">
              Visible gap between blue (claimed) and green (verified) bars highlights where
              follow-up verification is needed.
            </p>
            <DepartmentComparisonChart data={deptRows} />
          </div>

          <div className="lg:col-span-4 rounded-md border border-[#DDD7CB] bg-white p-5 shadow-xs">
            <h2 className="text-base font-semibold font-display text-[#1C1917] mb-1">
              Status Distribution
            </h2>
            <p className="text-xs text-[#57534E] mb-4">Current lifecycle breakdown.</p>
            <StatusDistributionDonut data={statusDist} />
          </div>
        </div>

        <div className="rounded-md border border-[#DDD7CB] bg-white p-5">
          <h2 className="text-sm font-bold text-[#1C1917] mb-0.5">
            Monthly Activity
          </h2>
          <p className="text-xs text-[#57534E] mb-4">
            Computed directly from complaint record timestamps.
          </p>
          <MonthlyTrendsChart data={monthly} />
        </div>

        {/* Departments Requiring Attention Table */}
        <div className="rounded-md border border-[#DDD7CB] bg-white shadow-xs overflow-hidden">
          <div className="border-b border-[#EFECE5] px-5 py-4">
            <h2 className="text-base font-semibold font-display text-[#1C1917]">
              Departments Requiring Attention
            </h2>
            <p className="text-xs text-[#57534E]">
              Sorted by largest Truth Gap and SLA breaches.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F6F4EF]/70 border-b border-[#EFECE5] text-[11px] font-bold uppercase text-[#57534E]">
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
                  <tr key={d.departmentId} className="hover:bg-[#F6F4EF]">
                    <td className="px-5 py-3.5 font-bold text-[#1C1917]">{d.fullName}</td>
                    <td className="px-5 py-3.5 text-right tabular-nums">{d.total}</td>
                    <td className="px-5 py-3.5 text-right tabular-nums text-[#9A3412] font-semibold">
                      {d.claimed}
                    </td>
                    <td className="px-5 py-3.5 text-right tabular-nums text-[#166534] font-semibold">
                      {d.verified}
                    </td>
                    <td className="px-5 py-3.5 text-right tabular-nums">
                      <span
                        className={`font-semibold ${
                          d.truthGap >= 2 ? "text-amber-700" : "text-[#44403C]"
                        }`}
                      >
                        {d.truthGap}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right tabular-nums">
                      <span
                        className={d.slaBreached > 0 ? "font-bold text-red-600" : "text-[#57534E]"}
                      >
                        {d.slaBreached}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right font-bold tabular-nums text-[#1C1917]">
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
