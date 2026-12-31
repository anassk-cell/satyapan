"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  MapPin,
  ShieldCheck,
  UserCheck,
  Building2,
} from "lucide-react";
import { isVerifiedStatus } from "@/lib/state-machine";
import { useStore } from "@/lib/store";
import { PortalShell } from "@/components/PortalShell";
import { PriorityBadge, StatusBadge } from "@/components/StatusBadge";
import { ProgressTimeline } from "@/components/ProgressTimeline";
import { CESCard } from "@/components/CESCard";
import { LeafletMap } from "@/components/LeafletMap";
import { formatDateTime, formatRelativeSla } from "@/lib/utils";

export default function ComplaintTrackingPage() {
  const params = useParams<{ id: string }>();
  const { getComplaint } = useStore();
  const complaint = getComplaint(params.id);

  if (!complaint) {
    return (
      <PortalShell portal="citizen">
        <div className="py-16 text-center space-y-3">
          <h1 className="text-2xl font-semibold font-display text-[#1C1917]">Complaint Not Found</h1>
          <p className="text-sm text-[#44403C]">
            Could not locate ID <span className="font-mono font-bold">{params.id}</span>.
          </p>
          <Link
            href="/citizen/dashboard"
            className="inline-flex items-center gap-2 rounded-md bg-[#1C1917] px-4 py-2 text-sm font-bold text-white"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Dashboard
          </Link>
        </div>
      </PortalShell>
    );
  }

  const sla = formatRelativeSla(complaint.slaDeadline, isVerifiedStatus(complaint.status));
  const latestEvidence =
    complaint.evidences.length > 0
      ? complaint.evidences[complaint.evidences.length - 1]
      : null;
  const needsVerification =
    complaint.status === "Awaiting Citizen Verification" ||
    complaint.status === "Evidence Submitted";

  return (
    <PortalShell portal="citizen">
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <Link
            href="/citizen/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#44403C] hover:text-[#1C1917]"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Dashboard
          </Link>
          <Link
            href={`/officer/complaints/${complaint.id}`}
            className="text-xs font-bold text-[#9A3412] hover:underline"
          >
            View in Officer Portal →
          </Link>
        </div>

        {/* Header Summary */}
        <div className="rounded-md border border-[#DDD7CB] bg-white p-6 shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
            <div className="space-y-2 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono text-sm font-semibold font-display text-[#9A3412]">
                  {complaint.id}
                </span>
                <StatusBadge status={complaint.status} size="sm" />
                <PriorityBadge priority={complaint.priority} />
              </div>
              <h1 className="text-2xl font-semibold font-display text-[#1C1917] leading-tight">
                {complaint.title}
              </h1>
              <p className="text-sm text-[#44403C] max-w-3xl leading-relaxed">
                {complaint.description}
              </p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs text-[#57534E]">
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5" /> {complaint.departmentName}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" /> {complaint.locationAddress}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 font-bold ${
                    sla.breached
                      ? "text-red-600"
                      : sla.urgent
                        ? "text-amber-600"
                        : "text-[#44403C]"
                  }`}
                >
                  <Clock className="h-3.5 w-3.5" /> SLA: {sla.label}
                </span>
              </div>
            </div>

            {needsVerification && (
              <Link
                href={`/citizen/complaints/${complaint.id}/verify`}
                className="inline-flex items-center justify-center gap-2 rounded-md bg-[#9A3412] px-5 py-3 text-sm font-bold text-white shadow-md hover:bg-[#7C2D12] transition shrink-0"
              >
                <UserCheck className="h-4 w-4" />
                Verify Resolution Now
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>

        {/* Silence Policy Reminder */}
        {needsVerification && (
          <div className="rounded-md border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 flex items-start gap-2.5">
            <Clock className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <p>
              <strong>Important SATYAPAN Policy:</strong> Your silence never automatically counts as
              acceptance. If you do not respond, <strong>{complaint.id}</strong> remains{" "}
              <em>Awaiting Citizen Verification</em> and is never counted as citizen-verified.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: 7-stage Progress Timeline + Audit Trail */}
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-md border border-[#DDD7CB] bg-white p-6 shadow-xs">
              <div className="flex items-center gap-2 mb-5">
                <ShieldCheck className="h-5 w-5 text-[#9A3412]" />
                <h2 className="text-base font-semibold font-display text-[#1C1917]">
                  Verification Progress Timeline
                </h2>
              </div>
              <ProgressTimeline complaint={complaint} />
            </div>

            {/* Verifications history */}
            {complaint.verifications.length > 0 && (
              <div className="rounded-md border border-[#DDD7CB] bg-white p-6 shadow-xs space-y-3">
                <h2 className="text-base font-semibold font-display text-[#1C1917]">
                  Citizen Verification Decisions
                </h2>
                {complaint.verifications.map((v) => (
                  <div
                    key={v.id}
                    className={`rounded-md border p-4 text-xs ${
                      v.decision === "Confirmed"
                        ? "border-[#B7D7C1] bg-[#F0F7F2]"
                        : "border-red-200 bg-red-50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 font-bold">
                      <span
                        className={
                          v.decision === "Confirmed" ? "text-[#166534]" : "text-red-800"
                        }
                      >
                        {v.decision === "Confirmed" ? "Resolution Confirmed" : "Resolution Disputed"}
                        {v.disputeReason ? ` — ${v.disputeReason}` : ""}
                      </span>
                      <span className="text-[#57534E]">{formatDateTime(v.timestamp)}</span>
                    </div>
                    <p className="mt-1.5 text-[#292524] leading-relaxed">{v.remarks}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Immutable Audit Log */}
            <div className="rounded-md border border-[#DDD7CB] bg-white p-6 shadow-xs space-y-3">
              <h2 className="text-base font-semibold font-display text-[#1C1917]">Audit Trail</h2>
              <div className="divide-y divide-slate-100 text-xs">
                {complaint.auditLogs.length === 0 ? (
                  <p className="text-[#57534E] py-2">No extended audit entries recorded yet.</p>
                ) : (
                  complaint.auditLogs.map((log) => (
                    <div key={log.id} className="py-2.5 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-bold text-[#1C1917]">
                          {log.previousStatus ? `${log.previousStatus} → ` : ""}
                          {log.newStatus}
                        </p>
                        <p className="text-[#44403C] mt-0.5">{log.details}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Actor: {log.actor} ({log.actorRole})
                        </p>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400 whitespace-nowrap">
                        {formatDateTime(log.timestamp)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right: Submitted Photo + CES + Location Map */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-md border border-[#DDD7CB] bg-white p-5 shadow-xs space-y-3">
              <h2 className="text-sm font-semibold font-display text-[#1C1917]">
                Original Submitted Photograph
              </h2>
              <div className="aspect-[16/10] rounded-md overflow-hidden border border-[#DDD7CB] bg-slate-900">
                <img
                  src={complaint.photoUrl}
                  alt={complaint.title}
                  className="h-full w-full object-cover"
                />
              </div>
              <p className="text-[11px] text-[#57534E]">
                Filed {formatDateTime(complaint.createdAt)} • Ward: {complaint.ward}
              </p>
            </div>

            {latestEvidence && (
              <CESCard ces={latestEvidence.ces} compact />
            )}

            <div className="rounded-md border border-[#DDD7CB] bg-white p-5 shadow-xs space-y-3">
              <h2 className="text-sm font-semibold font-display text-[#1C1917]">Complaint Location</h2>
              <LeafletMap
                mode="viewer"
                center={[complaint.lat, complaint.lng]}
                zoom={15}
                markers={[
                  {
                    id: complaint.id,
                    label: complaint.title,
                    sublabel: complaint.ward,
                    department: complaint.departmentName,
                    status: complaint.status,
                    lat: complaint.lat,
                    lng: complaint.lng,
                  },
                ]}
                height="240px"
              />
            </div>
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
