"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { isSlaBreached, isVerifiedStatus } from "@/lib/state-machine";
import { useStore } from "@/lib/store";
import { PortalShell } from "@/components/PortalShell";
import { PriorityBadge, StatusBadge } from "@/components/StatusBadge";
import { formatDate, formatRelativeSla } from "@/lib/utils";

const FILTERS = [
  "All",
  "New",
  "Assigned",
  "In Progress",
  "Awaiting Verification",
  "Disputed",
  "Escalated",
  "SLA Breached",
  "Verified",
] as const;

type QueueFilter = (typeof FILTERS)[number];

export default function OfficerComplaintsPage() {
  const { state } = useStore();
  const [filter, setFilter] = useState<QueueFilter>("All");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    return state.complaints.filter((c) => {
      const matchFilter =
        filter === "All"
          ? true
          : filter === "New"
            ? c.status === "Submitted" || c.status === "Received"
            : filter === "Assigned"
              ? c.status === "Assigned"
              : filter === "In Progress"
                ? c.status === "In Progress"
                : filter === "Awaiting Verification"
                  ? c.status === "Awaiting Citizen Verification" || c.status === "Evidence Submitted"
                  : filter === "Disputed"
                    ? c.status === "Disputed / Reopened"
                    : filter === "Escalated"
                      ? c.status === "Escalated"
                      : filter === "SLA Breached"
                        ? isSlaBreached(c.slaDeadline, c.status)
                        : isVerifiedStatus(c.status);

      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        c.id.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.ward.toLowerCase().includes(q);
      return matchFilter && matchSearch;
    });
  }, [state.complaints, filter, search]);

  return (
    <PortalShell portal="officer">
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold font-display text-[#1C1917]">
            Complaint Management
          </h1>
          <p className="mt-1 text-sm text-[#44403C]">
            Filter assigned complaints by lifecycle status or SLA risk and take action.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  filter === f
                    ? "bg-[#1C1917] text-white"
                    : "bg-white border border-[#DDD7CB] text-[#44403C] hover:bg-[#F6F4EF]"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="relative w-full lg:w-72">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ID, title, ward..."
              className="w-full rounded-md border border-[#DDD7CB] bg-white pl-9 pr-3 py-2 text-xs focus:border-[#9A3412] outline-none"
            />
          </div>
        </div>

        <div className="rounded-md border border-[#DDD7CB] bg-white shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EFECE5] bg-[#F6F4EF]/70 text-[11px] font-bold uppercase tracking-wider text-[#57534E]">
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Title &amp; Category</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Received</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">SLA</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filtered.map((c) => {
                  const sla = formatRelativeSla(c.slaDeadline, isVerifiedStatus(c.status));
                  return (
                    <tr key={c.id} className="hover:bg-[#F6F4EF]/80 transition">
                      <td className="px-4 py-3.5 font-mono font-bold text-[#9A3412] whitespace-nowrap">
                        {c.id}
                      </td>
                      <td className="px-4 py-3.5 min-w-[210px]">
                        <p className="font-bold text-[#1C1917] text-sm">{c.title}</p>
                        <p className="text-[11px] text-[#57534E]">{c.category}</p>
                      </td>
                      <td className="px-4 py-3.5 text-[#44403C] whitespace-nowrap">{c.ward}</td>
                      <td className="px-4 py-3.5 text-[#57534E] whitespace-nowrap">
                        {formatDate(c.createdAt)}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <PriorityBadge priority={c.priority} />
                      </td>
                      <td
                        className={`px-4 py-3.5 font-bold whitespace-nowrap ${
                          sla.breached
                            ? "text-red-600"
                            : sla.urgent
                              ? "text-amber-600"
                              : "text-[#44403C]"
                        }`}
                      >
                        {sla.label}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <StatusBadge status={c.status} size="xs" />
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <Link
                          href={`/officer/complaints/${c.id}`}
                          className="rounded-lg bg-[#1C1917] px-3 py-1.5 font-bold text-white hover:bg-[#292524] transition"
                        >
                          Investigate
                        </Link>
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-sm text-[#57534E]">
                      No complaints match this filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
