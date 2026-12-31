"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  CheckCircle2,
  Clock,
  Lock,
  MapPin,
  MessageSquarePlus,
  ShieldAlert,
} from "lucide-react";
import { isVerifiedStatus } from "@/lib/state-machine";
import { useStore } from "@/lib/store";
import { PortalShell } from "@/components/PortalShell";
import { PriorityBadge, StatusBadge } from "@/components/StatusBadge";
import { CESCard } from "@/components/CESCard";
import { LeafletMap } from "@/components/LeafletMap";
import { formatDateTime, formatRelativeSla } from "@/lib/utils";

export default function OfficerComplaintDetailsPage() {
  const params = useParams<{ id: string }>();
  const { state, getComplaint, transitionStatus, addInternalRemark } = useStore();
  const complaint = getComplaint(params.id);
  const [remark, setRemark] = useState("");

  if (!complaint) {
    return (
      <PortalShell portal="officer">
        <div className="py-16 text-center space-y-3">
          <h1 className="text-2xl font-semibold font-display text-[#1C1917]">Complaint Not Found</h1>
          <Link
            href="/officer/complaints"
            className="inline-flex items-center gap-2 rounded-md bg-[#1C1917] px-4 py-2 text-sm font-bold text-white"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Queue
          </Link>
        </div>
      </PortalShell>
    );
  }

  const officerName = state.currentOfficer?.name ?? "Rajesh Kulkarni";
  const sla = formatRelativeSla(complaint.slaDeadline, isVerifiedStatus(complaint.status));
  const latestEvidence =
    complaint.evidences.length > 0
      ? complaint.evidences[complaint.evidences.length - 1]
      : null;

  const canAccept = complaint.status === "Submitted" || complaint.status === "Received";
  const canStart = complaint.status === "Assigned" || complaint.status === "Disputed / Reopened" || complaint.status === "Escalated";
  const canSubmitEvidence =
    complaint.status === "In Progress" ||
    complaint.status === "Escalated" ||
    complaint.status === "Disputed / Reopened";
  const canEscalate =
    !isVerifiedStatus(complaint.status) && complaint.status !== "Escalated";

  const handleRemarkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!remark.trim()) return;
    addInternalRemark(complaint.id, remark);
    setRemark("");
  };

  return (
    <PortalShell portal="officer">
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <Link
            href="/officer/complaints"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#44403C] hover:text-[#1C1917]"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Queue
          </Link>
          <Link
            href={`/citizen/complaints/${complaint.id}/verify`}
            className="text-xs font-bold text-[#9A3412] hover:underline"
          >
            Preview Citizen Verification View →
          </Link>
        </div>

        {/* Summary Card */}
        <div className="rounded-md border border-[#DDD7CB] bg-white p-6 shadow-xs flex flex-col lg:flex-row lg:items-start justify-between gap-5">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-sm font-semibold font-display text-[#9A3412]">
                {complaint.id}
              </span>
              <StatusBadge status={complaint.status} />
              <PriorityBadge priority={complaint.priority} />
            </div>
            <h1 className="text-2xl font-semibold font-display text-[#1C1917]">{complaint.title}</h1>
            <p className="text-sm text-[#44403C] max-w-3xl leading-relaxed">
              {complaint.description}
            </p>
            <div className="flex flex-wrap gap-4 pt-1 text-xs text-[#57534E]">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" /> {complaint.locationAddress}
              </span>
              <span
                className={`inline-flex items-center gap-1 font-bold ${
                  sla.breached ? "text-red-600" : sla.urgent ? "text-amber-600" : "text-[#44403C]"
                }`}
              >
                <Clock className="h-3.5 w-3.5" /> {sla.label}
              </span>
            </div>
          </div>

          {canSubmitEvidence && (
            <Link
              href={`/officer/complaints/${complaint.id}/evidence`}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-[#9A3412] px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#7C2D12] transition shrink-0"
            >
              <Camera className="h-4 w-4" /> Submit Resolution Evidence
            </Link>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Investigation Details */}
          <div className="lg:col-span-7 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-md border border-[#DDD7CB] bg-white p-4 space-y-2">
                <p className="text-xs font-bold uppercase text-[#57534E]">Original Citizen Photo</p>
                <img
                  src={complaint.photoUrl}
                  alt={complaint.title}
                  className="aspect-[16/10] w-full rounded-md object-cover border border-[#DDD7CB]"
                />
              </div>
              <div className="rounded-md border border-[#DDD7CB] bg-white p-4 space-y-2">
                <p className="text-xs font-bold uppercase text-[#57534E]">Site Map</p>
                <LeafletMap
                  mode="viewer"
                  center={[complaint.lat, complaint.lng]}
                  zoom={15}
                  markers={[
                    {
                      id: complaint.id,
                      label: complaint.title,
                      sublabel: complaint.ward,
                      status: complaint.status,
                      lat: complaint.lat,
                      lng: complaint.lng,
                    },
                  ]}
                  height="168px"
                />
              </div>
            </div>

            {latestEvidence && <CESCard ces={latestEvidence.ces} />}

            {/* Internal Remarks */}
            <div className="rounded-md border border-[#DDD7CB] bg-white p-6 space-y-4">
              <h2 className="text-base font-semibold font-display text-[#1C1917] flex items-center gap-2">
                <MessageSquarePlus className="h-4 w-4 text-[#9A3412]" /> Internal Action Remarks
              </h2>
              <form onSubmit={handleRemarkSubmit} className="flex gap-2">
                <input
                  type="text"
                  value={remark}
                  onChange={(e) => setRemark(e.target.value)}
                  placeholder="Log site inspection notes or crew dispatch..."
                  className="flex-1 rounded-md border border-[#C4BCB0] px-3.5 py-2 text-xs focus:border-[#9A3412] outline-none"
                />
                <button
                  type="submit"
                  className="rounded-md bg-[#1C1917] px-4 py-2 text-xs font-bold text-white hover:bg-[#292524] cursor-pointer"
                >
                  Add Note
                </button>
              </form>
              <div className="space-y-2">
                {complaint.internalRemarks.length === 0 ? (
                  <p className="text-xs text-slate-400">No internal notes logged yet.</p>
                ) : (
                  complaint.internalRemarks.map((rm) => (
                    <div
                      key={rm.id}
                      className="rounded-lg bg-[#F6F4EF] border border-[#EFECE5] p-3 text-xs"
                    >
                      <div className="flex items-center justify-between font-bold text-[#1C1917]">
                        <span>{rm.actor}</span>
                        <span className="text-[10px] font-normal text-slate-400">
                          {formatDateTime(rm.timestamp)}
                        </span>
                      </div>
                      <p className="mt-1 text-[#44403C]">{rm.text}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Citizen Disputes (if any) */}
            {complaint.verifications.some((v) => v.decision === "Disputed") && (
              <div className="rounded-md border border-red-200 bg-red-50 p-5 space-y-2">
                <h3 className="text-sm font-semibold font-display text-red-900 flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4" /> Citizen Dispute Feedback
                </h3>
                {complaint.verifications
                  .filter((v) => v.decision === "Disputed")
                  .map((v) => (
                    <div key={v.id} className="text-xs text-red-800 space-y-1">
                      <p className="font-bold">{v.disputeReason}</p>
                      <p>{v.remarks}</p>
                      <p className="text-[10px] opacity-75">{formatDateTime(v.timestamp)}</p>
                    </div>
                  ))}
              </div>
            )}
          </div>

          {/* Right: State-Machine Actions Panel */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-md border border-[#DDD7CB] bg-white p-6 shadow-xs space-y-4">
              <h2 className="text-base font-semibold font-display text-[#1C1917]">Officer Actions</h2>

              <div className="space-y-2.5">
                {canAccept && (
                  <button
                    type="button"
                    onClick={() =>
                      transitionStatus(
                        complaint.id,
                        "Assigned",
                        officerName,
                        "officer",
                        "Accepted complaint and assigned to field team."
                      )
                    }
                    className="w-full rounded-md bg-[#9A3412] py-2.5 text-xs font-bold text-white hover:bg-[#7C2D12] cursor-pointer"
                  >
                    Accept &amp; Assign Complaint
                  </button>
                )}

                {canStart && (
                  <button
                    type="button"
                    onClick={() =>
                      transitionStatus(
                        complaint.id,
                        "In Progress",
                        officerName,
                        "officer",
                        "Field inspection / re-work initiated by officer."
                      )
                    }
                    className="w-full rounded-md bg-indigo-600 py-2.5 text-xs font-bold text-white hover:bg-indigo-700 cursor-pointer"
                  >
                    {complaint.status === "Disputed / Reopened"
                      ? "Reopen Work (Move to In Progress)"
                      : "Start Action (Mark In Progress)"}
                  </button>
                )}

                <Link
                  href={`/officer/complaints/${complaint.id}/evidence`}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-[#9A3412] py-2.5 text-xs font-bold text-white hover:bg-[#7C2D12]"
                >
                  <Camera className="h-4 w-4" />
                  {latestEvidence ? "Upload New Evidence Proof" : "Submit Resolution Evidence"}
                </Link>

                {canEscalate && (
                  <button
                    type="button"
                    onClick={() =>
                      transitionStatus(
                        complaint.id,
                        "Escalated",
                        officerName,
                        "officer",
                        "Officer requested supervisory review / escalation."
                      )
                    }
                    className="w-full rounded-md border border-amber-300 bg-amber-50 py-2.5 text-xs font-bold text-amber-800 hover:bg-amber-100 cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <AlertTriangle className="h-3.5 w-3.5" /> Request Escalation / Reassignment
                  </button>
                )}

                {/* Locked State-Machine Guard Demonstration! */}
                <button
                  type="button"
                  onClick={() =>
                    transitionStatus(
                      complaint.id,
                      "Citizen Verified",
                      officerName,
                      "officer",
                      "Attempted direct closure without citizen."
                    )
                  }
                  className="w-full rounded-md border border-[#DDD7CB] bg-[#EFECE5] py-2.5 text-xs font-bold text-[#57534E] hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Lock className="h-3.5 w-3.5" /> Mark as Citizen Verified (Policy Locked)
                </button>
              </div>

              <div className="rounded-md bg-[#F6F4EF] border border-[#DDD7CB] p-3.5 text-[11px] text-[#44403C] flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#9A3412] shrink-0 mt-0.5" />
                <span>
                  Click the locked button above to see SATYAPAN&apos;s state machine actively block
                  unauthorized self-verification.
                </span>
              </div>
            </div>

            {/* Action History */}
            <div className="rounded-md border border-[#DDD7CB] bg-white p-6 space-y-3">
              <h2 className="text-sm font-semibold font-display text-[#1C1917]">Audit History</h2>
              <div className="divide-y divide-slate-100 text-xs max-h-64 overflow-y-auto">
                {complaint.auditLogs.map((l) => (
                  <div key={l.id} className="py-2">
                    <p className="font-bold text-[#1C1917]">{l.newStatus}</p>
                    <p className="text-[#44403C] mt-0.5">{l.details}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      {l.actor} • {formatDateTime(l.timestamp)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
