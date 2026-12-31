"use client";

import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  FileText,
  Hourglass,
  Inbox,
  ShieldAlert,
  UserCheck,
} from "lucide-react";
import { computeMetrics } from "@/lib/analytics";
import { isSlaBreached, isVerifiedStatus } from "@/lib/state-machine";
import { useStore } from "@/lib/store";
import { PortalShell } from "@/components/PortalShell";
import { StatCard } from "@/components/StatCard";
import { PriorityBadge, StatusBadge } from "@/components/StatusBadge";
import { formatRelativeSla } from "@/lib/utils";

export default function OfficerDashboardPage() {
  const { state } = useStore();
  const complaints = state.complaints;
  const m = computeMetrics(complaints);

  const newCount = complaints.filter(
    (c) => c.status === "Submitted" || c.status === "Received"
  ).length;

  const escalations = complaints.filter(
    (c) =>
      c.status === "Disputed / Reopened" ||
      c.status === "Escalated" ||
      isSlaBreached(c.slaDeadline, c.status)
  );

  const upcomingSla = [...complaints]
    .filter((c) => !isVerifiedStatus(c.status))
    .sort((a, b) => new Date(a.slaDeadline).getTime() - new Date(b.slaDeadline).getTime())
    .slice(0, 5);

  const highPriority = complaints
    .filter((c) => !isVerifiedStatus(c.status) && (c.priority === "Critical" || c.priority === "High"))
    .slice(0, 5);

  return (
    <PortalShell portal="officer">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#DDD7CB] pb-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#1C1917]">
              Officer Dashboard
            </h1>
            <p className="mt-1 text-sm text-[#57534E]">
              Assigned complaints, SLA deadlines, and disputed closures.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/officer/radar"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#C4BCB0] bg-white px-3.5 py-2 text-xs font-medium text-[#292524] hover:bg-[#F6F4EF] transition"
            >
              Radar
            </Link>
            <Link
              href="/officer/complaints"
              className="inline-flex items-center gap-1.5 rounded-md bg-[#1C1917] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#292524] transition"
            >
              View Queue <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Summary KPI Strip — restrained neutral palette */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <StatCard label="Assigned" value={m.total} icon={FileText} accent="slate" />
          <StatCard label="New" value={newCount} icon={Inbox} accent="slate" />
          <StatCard label="In progress" value={m.inProgress} icon={Hourglass} accent="slate" />
          <StatCard
            label="Awaiting verify"
            value={m.awaitingVerification}
            icon={UserCheck}
            accent="navy"
          />
          <StatCard
            label="Disputed"
            value={m.disputedClosures + m.escalated}
            icon={ShieldAlert}
            accent="red"
          />
          <StatCard
            label="SLA breached"
            value={m.slaBreached}
            icon={AlertTriangle}
            accent={m.slaBreached > 0 ? "red" : "slate"}
          />
        </div>

        {/* Needs Attention — quiet panel with pulsing red border to catch the eye */}
        {escalations.length > 0 && (
          <div className="rounded-md border border-red-400/60 bg-white overflow-hidden pulse-border-red">
            <div className="border-b border-[#DDD7CB] px-5 py-3 flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-[#1C1917]">
                Needs attention{" "}
                <span className="ml-1 font-normal text-[#57534E] tabular-nums">
                  ({escalations.length})
                </span>
              </h2>
              <Link
                href="/officer/complaints?filter=Disputed"
                className="text-xs font-medium text-[#44403C] hover:text-[#1C1917]"
              >
                View all →
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:gap-px bg-[#EFECE5]">
              {escalations.slice(0, 4).map((c) => {
                const sla = formatRelativeSla(c.slaDeadline, false);
                return (
                  <Link
                    key={c.id}
                    href={`/officer/complaints/${c.id}`}
                    className="bg-white px-5 py-3.5 hover:bg-[#F6F4EF] transition flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="font-mono text-xs text-[#57534E]">{c.id}</span>
                        <StatusBadge status={c.status} size="xs" />
                      </div>
                      <p className="mt-1 text-sm font-medium text-[#1C1917] truncate">{c.title}</p>
                      <p className="text-xs text-[#57534E] mt-0.5">
                        {c.ward} ·{" "}
                        <span className={sla.breached ? "text-red-700 font-medium" : ""}>
                          {sla.label}
                        </span>
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-400 shrink-0 mt-1" />
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* High-Priority Complaints */}
          <div className="lg:col-span-7 rounded-md border border-[#DDD7CB] bg-white overflow-hidden">
            <div className="border-b border-[#DDD7CB] px-5 py-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#1C1917]">
                High-priority complaints
              </h2>
              <Link
                href="/officer/complaints"
                className="text-xs font-medium text-[#44403C] hover:text-[#1C1917]"
              >
                Full queue →
              </Link>
            </div>
            <div className="divide-y divide-slate-100">
              {highPriority.map((c) => (
                <div
                  key={c.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5 hover:bg-[#F6F4EF] transition"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="font-mono text-xs text-[#57534E]">{c.id}</span>
                      <PriorityBadge priority={c.priority} />
                      <StatusBadge status={c.status} size="xs" />
                    </div>
                    <p className="mt-1 text-sm font-medium text-[#1C1917] truncate">{c.title}</p>
                    <p className="text-xs text-[#57534E]">
                      {c.ward} · {c.departmentName}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {c.status === "In Progress" && (
                      <Link
                        href={`/officer/complaints/${c.id}/evidence`}
                        className="rounded-md bg-[#1C1917] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#292524] transition"
                      >
                        Submit evidence
                      </Link>
                    )}
                    <Link
                      href={`/officer/complaints/${c.id}`}
                      className="rounded-md border border-[#C4BCB0] bg-white px-3 py-1.5 text-xs font-medium text-[#292524] hover:bg-[#F6F4EF] transition"
                    >
                      Open
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Upcoming SLAs */}
          <div className="lg:col-span-5 rounded-md border border-[#DDD7CB] bg-white overflow-hidden">
            <div className="border-b border-[#DDD7CB] px-5 py-3 flex items-center gap-2">
              <Clock className="h-3.5 w-3.5 text-[#57534E]" />
              <h2 className="text-sm font-semibold text-[#1C1917]">Upcoming SLAs</h2>
            </div>
            <div className="divide-y divide-slate-100">
              {upcomingSla.map((c) => {
                const sla = formatRelativeSla(c.slaDeadline, false);
                return (
                  <Link
                    key={c.id}
                    href={`/officer/complaints/${c.id}`}
                    className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-[#F6F4EF] transition"
                  >
                    <div className="min-w-0">
                      <span className="font-mono text-xs text-[#57534E]">{c.id}</span>
                      <p className="text-sm font-medium text-[#1C1917] truncate">{c.title}</p>
                      <p className="text-xs text-[#57534E]">{c.status}</p>
                    </div>
                    <span
                      className={`shrink-0 text-xs tabular-nums ${
                        sla.breached
                          ? "font-semibold text-red-700"
                          : sla.urgent
                            ? "font-medium text-amber-700"
                            : "text-[#57534E]"
                      }`}
                    >
                      {sla.label}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
