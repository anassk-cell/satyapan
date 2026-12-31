"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, ShieldCheck } from "lucide-react";
import { useStore } from "@/lib/store";
import { PortalShell } from "@/components/PortalShell";
import { StatusBadge } from "@/components/StatusBadge";
import { formatDate } from "@/lib/utils";

export default function TrackPage() {
  const { state } = useStore();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = query.trim().toUpperCase();
    const found = state.complaints.find((c) => c.id.toUpperCase() === cleaned);
    if (!found) {
      setError(`No complaint found with ID "${cleaned}". Try GRV-2041, GRV-2040, or GRV-2039.`);
      return;
    }
    setError("");
    router.push(`/citizen/complaints/${found.id}`);
  };

  const quickIds = state.complaints.slice(0, 4);

  return (
    <PortalShell portal="public">
      <div className="mx-auto max-w-3xl py-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF8F5] px-3 py-1 text-xs font-bold text-[#9A3412]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Live Status &amp; Verification Lookup
          </div>
          <h1 className="text-3xl font-semibold font-display text-[#1C1917]">Track a Complaint</h1>
          <p className="text-sm text-[#44403C]">
            Enter your unique Complaint ID to view its 7-stage verification timeline and evidence
            status.
          </p>
        </div>

        <form
          onSubmit={handleTrack}
          className="rounded-md border border-[#DDD7CB] bg-white p-6 shadow-sm space-y-4"
        >
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Enter Complaint ID (e.g., GRV-2041)"
                className="w-full rounded-md border border-[#C4BCB0] pl-10 pr-4 py-3 text-sm font-medium focus:border-[#9A3412] focus:ring-2 focus:ring-blue-100 outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-md bg-[#1C1917] px-6 py-3 text-sm font-bold text-white hover:bg-[#292524] transition cursor-pointer"
            >
              Track Status
            </button>
          </div>
          {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
        </form>

        <div className="rounded-md border border-[#DDD7CB] bg-white p-5 space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-[#57534E]">
            Recent Sample IDs (Click to Open)
          </p>
          <div className="divide-y divide-slate-100">
            {quickIds.map((c) => (
              <Link
                key={c.id}
                href={`/citizen/complaints/${c.id}`}
                className="flex items-center justify-between gap-4 py-3 hover:bg-[#F6F4EF] px-2 rounded-lg transition"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-bold text-[#9A3412]">{c.id}</span>
                    <StatusBadge status={c.status} size="xs" />
                  </div>
                  <p className="mt-1 text-sm font-semibold text-[#1C1917] truncate">{c.title}</p>
                  <p className="text-xs text-[#57534E]">
                    {c.ward} • Filed {formatDate(c.createdAt)}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
