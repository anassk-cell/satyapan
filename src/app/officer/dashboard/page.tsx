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
  Radar,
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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#14243A]">
              Officer Command Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Monitor assigned complaints, SLA deadlines, disputed closures, and Truth Gap impact.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <Link
              href="/officer/radar"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-[#14243A] hover:bg-slate-50"
            >
              <Radar className="h-4 w-4 text-[#0F9D8A]" /> Officer Radar
            </Link>
            <Link
              href="/officer/complaints"
              className="inline-flex items-center gap-2 rounded-xl bg-[#14243A] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#1E3352]"
            >
              Manage Queue <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
          <StatCard label="Total Assigned" value={m.total} icon={FileText} accent="navy" />
          <StatCard label="New" value={newCount} icon={Inbox} accent="blue" />
          <StatCard label="In Progress" value={m.inProgress} icon={Hourglass} accent="slate" />
          <StatCard
            label="Awaiting Verify"
            value={m.awaitingVerification}
            icon={UserCheck}
            accent="amber"
          />
          <StatCard
            label="Disputed"
            value={m.disputedClosures + m.escalated}
            icon={ShieldAlert}
            accent="red"
            highlight={m.disputedClosures > 0}
          />
          <StatCard
            label="SLA Breached"
            value={m.slaBreached}
            icon={AlertTriangle}
            accent="red"
          />
        </div>

        {/* Escalation & Disputed Notification Strip */}
        {escalations.length > 0 && (
          <div className="rounded-2xl border border-red-200 bg-red-50/80 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h2 className="text-sm font-extrabold text-red-900 flex items-center gap-2">
                <ShieldAlert className="h-4 w-4" />
                Escalation &amp; Dispute Alerts ({escalations.length})
              </h2>
              <Link
                href="/officer/complaints?filter=Disputed"
                className="text-xs font-bold text-red-800 hover:underline"
              >
                View All Alerts →
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {escalations.slice(0, 4).map((c) => (
                <Link
                  key={c.id}
                  href={`/officer/complaints/${c.id}`}
                  className="rounded-xl border border-red-200 bg-white p-3.5 hover:border-red-400 transition flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-red-700">{c.id}</span>
                      <StatusBadge status={c.status} size="xs" />
                    </div>
                    <p className="mt-1 text-xs font-bold text-[#14243A] truncate">{c.title}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {c.ward} • {formatRelativeSla(c.slaDeadline, false).label}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-red-400 shrink-0 mt-1" />
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* High-Priority Complaints */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-4 flex items-center justify-between">
              <h2 className="text-base font-extrabold text-[#14243A]">
                High-Priority Complaints
              </h2>
              <Link
                href="/officer/complaints"
                className="text-xs font-bold text-[#2563EB] hover:underline"
              >
                Full Queue →
              </Link>
            </div>
            <div className="divide-y divide-slate-100">
              {highPriority.map((c) => (
                <div
                  key={c.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5 hover:bg-slate-50 transition"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-[#2563EB]">{c.id}</span>
                      <PriorityBadge priority={c.priority} />
                      <StatusBadge status={c.status} size="xs" />
                    </div>
                    <p className="mt-1 text-sm font-bold text-[#14243A] truncate">{c.title}</p>
                    <p className="text-xs text-slate-500">
                      {c.ward} • {c.departmentName}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {c.status === "In Progress" && (
                      <Link
                        href={`/officer/complaints/${c.id}/evidence`}
                        className="rounded-lg bg-[#0F9D8A] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#0B7D6E]"
                      >
                        Submit Evidence
                      </Link>
                    )}
                    <Link
                      href={`/officer/complaints/${c.id}`}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Open
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Upcoming SLA Deadlines */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-4 flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#D97706]" />
              <h2 className="text-base font-extrabold text-[#14243A]">SLA Deadline Watch</h2>
            </div>
            <div className="divide-y divide-slate-100">
              {upcomingSla.map((c) => {
                const sla = formatRelativeSla(c.slaDeadline, false);
                return (
                  <Link
                    key={c.id}
                    href={`/officer/complaints/${c.id}`}
                    className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-slate-50 transition"
                  >
                    <div className="min-w-0">
                      <span className="font-mono text-xs font-bold text-[#14243A]">{c.id}</span>
                      <p className="text-xs font-semibold text-slate-700 truncate">{c.title}</p>
                      <p className="text-[11px] text-slate-400">{c.status}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        sla.breached
                          ? "bg-red-100 text-red-700"
                          : sla.urgent
                            ? "bg-amber-100 text-amber-800"
                            : "bg-slate-100 text-slate-600"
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
