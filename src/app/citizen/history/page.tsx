"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Filter, Search } from "lucide-react";
import { isVerifiedStatus } from "@/lib/state-machine";
import { useStore } from "@/lib/store";
import { PortalShell } from "@/components/PortalShell";
import { StatusBadge } from "@/components/StatusBadge";
import { formatDate } from "@/lib/utils";

type FilterTab = "all" | "verified" | "pending" | "disputed" | "escalated";

export default function CitizenHistoryPage() {
  const { state } = useStore();
  const [tab, setTab] = useState<FilterTab>("all");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const base = state.complaints.filter(
      (c) => !state.currentCitizen || c.citizenId === state.currentCitizen.id || c.id === "GRV-2041"
    );
    return base.filter((c) => {
      const matchTab =
        tab === "all"
          ? true
          : tab === "verified"
            ? isVerifiedStatus(c.status)
            : tab === "pending"
              ? ["Submitted", "Received", "Assigned", "In Progress", "Evidence Submitted", "Awaiting Citizen Verification"].includes(c.status)
              : tab === "disputed"
                ? c.status === "Disputed / Reopened"
                : c.status === "Escalated";
      const q = search.trim().toLowerCase();
      const matchQuery =
        !q ||
        c.id.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.departmentName.toLowerCase().includes(q) ||
        c.ward.toLowerCase().includes(q);
      return matchTab && matchQuery;
    });
  }, [state.complaints, state.currentCitizen, tab, search]);

  const tabs: { id: FilterTab; label: string }[] = [
    { id: "all", label: "All Complaints" },
    { id: "verified", label: "Verified" },
    { id: "pending", label: "Pending / Active" },
    { id: "disputed", label: "Disputed" },
    { id: "escalated", label: "Escalated" },
  ];

  return (
    <PortalShell portal="citizen">
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-extrabold text-[#14243A]">Complaint History</h1>
          <p className="mt-1 text-sm text-slate-600">
            Search and review all your submitted grievances, verification outcomes, and disputes.
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  tab === t.id
                    ? "bg-[#14243A] text-white"
                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="relative w-full md:w-72">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ID, title, department..."
              className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs focus:border-[#2563EB] outline-none"
            />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <Filter className="h-7 w-7 text-slate-300 mx-auto" />
              <p className="text-sm font-bold text-slate-700">No matching complaints</p>
              <p className="text-xs text-slate-500">Try clearing your search or changing filters.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filtered.map((c) => (
                <div
                  key={c.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 hover:bg-slate-50/70 transition"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-[#2563EB]">{c.id}</span>
                      <StatusBadge status={c.status} size="xs" />
                      {c.reopenCount > 0 && (
                        <span className="rounded bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                          Reopened {c.reopenCount}x
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-bold text-[#14243A]">{c.title}</p>
                    <p className="text-xs text-slate-500">
                      {c.departmentName} • {c.ward} • Filed {formatDate(c.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {c.status === "Awaiting Citizen Verification" && (
                      <Link
                        href={`/citizen/complaints/${c.id}/verify`}
                        className="rounded-lg bg-[#0F9D8A] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#0B7D6E]"
                      >
                        Verify Resolution
                      </Link>
                    )}
                    <Link
                      href={`/citizen/complaints/${c.id}`}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Track Timeline
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </PortalShell>
  );
}
