"use client";

import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  FilePlus2,
  FileText,
  Hourglass,
  ShieldAlert,
  UserCheck,
} from "lucide-react";
import { isVerifiedStatus } from "@/lib/state-machine";
import { useStore } from "@/lib/store";
import { PortalShell } from "@/components/PortalShell";
import { StatCard } from "@/components/StatCard";
import { StatusBadge } from "@/components/StatusBadge";
import { formatDate } from "@/lib/utils";

export default function CitizenDashboardPage() {
  const { state } = useStore();
  const citizen = state.currentCitizen;

  // Show citizen's own complaints (seeded demo citizen owns GRV-2041, GRV-2040, GRV-2039, GRV-2038 + any newly filed!)
  const myComplaints = state.complaints.filter(
    (c) => !citizen || c.citizenId === citizen.id || c.id === "GRV-2041"
  );

  const total = myComplaints.length;
  const pending = myComplaints.filter(
    (c) => c.status === "Submitted" || c.status === "Received" || c.status === "Assigned"
  ).length;
  const inProgress = myComplaints.filter((c) => c.status === "In Progress").length;
  const awaiting = myComplaints.filter(
    (c) => c.status === "Awaiting Citizen Verification" || c.status === "Evidence Submitted"
  );
  const verified = myComplaints.filter((c) => isVerifiedStatus(c.status)).length;
  const disputed = myComplaints.filter(
    (c) => c.status === "Disputed / Reopened" || c.status === "Escalated"
  ).length;

  return (
    <PortalShell portal="citizen">
      <div className="space-y-6">
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#14243A]">
              Welcome back, {citizen?.name.split(" ")[0] ?? "Citizen"}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Track your complaints and verify whether officer-reported repairs actually worked.
            </p>
          </div>
          <Link
            href="/citizen/new"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#1D4ED8] transition shrink-0"
          >
            <FilePlus2 className="h-4 w-4" />
            File New Complaint
          </Link>
        </div>

        {/* Action-Required Verification Banner */}
        {awaiting.length > 0 && (
          <div className="rounded-2xl border border-amber-300 bg-gradient-to-r from-amber-50 to-white p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-400 text-[#14243A]">
                <UserCheck className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm font-extrabold text-[#14243A]">
                  {awaiting.length} complaint{awaiting.length > 1 ? "s" : ""} awaiting your
                  verification
                </p>
                <p className="mt-0.5 text-xs text-slate-600 max-w-2xl">
                  <strong>{awaiting[0].id}</strong> ({awaiting[0].title}) has resolution evidence
                  submitted. Silence never counts as acceptance — inspect the before/after proof
                  and confirm or dispute.
                </p>
              </div>
            </div>
            <Link
              href={`/citizen/complaints/${awaiting[0].id}/verify`}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#14243A] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#1E3352] transition shrink-0"
            >
              Verify {awaiting[0].id} Now <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
          <StatCard label="Total" value={total} icon={FileText} accent="navy" />
          <StatCard label="Pending" value={pending} icon={Clock} accent="slate" />
          <StatCard label="In Progress" value={inProgress} icon={Hourglass} accent="blue" />
          <StatCard
            label="Awaiting Verify"
            value={awaiting.length}
            icon={AlertTriangle}
            accent="amber"
            highlight={awaiting.length > 0}
          />
          <StatCard label="Verified" value={verified} icon={CheckCircle2} accent="green" />
          <StatCard label="Disputed" value={disputed} icon={ShieldAlert} accent="red" />
        </div>

        {/* Complaints Table */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="text-base font-extrabold text-[#14243A]">Your Complaints</h2>
              <p className="text-xs text-slate-500">
                Click any complaint to track its 7-stage timeline or verify resolution proof.
              </p>
            </div>
            <Link
              href="/citizen/history"
              className="text-xs font-bold text-[#2563EB] hover:underline"
            >
              View Full History →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3">Complaint ID</th>
                  <th className="px-5 py-3">Title &amp; Ward</th>
                  <th className="px-5 py-3">Department</th>
                  <th className="px-5 py-3">Submitted</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {myComplaints.map((c) => {
                  const needsVerify =
                    c.status === "Awaiting Citizen Verification" ||
                    c.status === "Evidence Submitted";
                  return (
                    <tr key={c.id} className="hover:bg-slate-50/80 transition">
                      <td className="px-5 py-3.5 font-mono text-xs font-bold text-[#2563EB] whitespace-nowrap">
                        {c.id}
                      </td>
                      <td className="px-5 py-3.5 min-w-[220px]">
                        <p className="font-bold text-[#14243A] leading-snug">{c.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {c.category} • {c.ward}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600 whitespace-nowrap">
                        {c.departmentName}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-500 whitespace-nowrap">
                        {formatDate(c.createdAt)}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <StatusBadge status={c.status} size="xs" />
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          {needsVerify ? (
                            <Link
                              href={`/citizen/complaints/${c.id}/verify`}
                              className="rounded-lg bg-[#0F9D8A] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#0B7D6E] transition"
                            >
                              Verify Now
                            </Link>
                          ) : null}
                          <Link
                            href={`/citizen/complaints/${c.id}`}
                            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                          >
                            View Details
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
