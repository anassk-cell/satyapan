"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Eye,
  ShieldAlert,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";
import { isVerifiedStatus } from "@/lib/state-machine";
import { useStore } from "@/lib/store";
import { DISPUTE_REASONS } from "@/lib/types";
import { PortalShell } from "@/components/PortalShell";
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";
import { CESCard } from "@/components/CESCard";
import { StatusBadge } from "@/components/StatusBadge";
import { formatDateTime } from "@/lib/utils";

export default function VerifyResolutionPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { getComplaint, confirmResolution, disputeResolution } = useStore();
  const complaint = getComplaint(params.id);

  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [confirmRemarks, setConfirmRemarks] = useState(
    "I inspected the location and confirm the issue has been genuinely fixed."
  );

  const [disputeOpen, setDisputeOpen] = useState(false);
  const [disputeReason, setDisputeReason] = useState(DISPUTE_REASONS[0]);
  const [disputeRemarks, setDisputeRemarks] = useState("");
  const [disputePhoto, setDisputePhoto] = useState<string | undefined>(undefined);
  const [error, setError] = useState("");

  if (!complaint) {
    return (
      <PortalShell portal="citizen">
        <div className="py-16 text-center space-y-3">
          <h1 className="text-2xl font-semibold font-display text-[#1C1917]">Complaint Not Found</h1>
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

  const latestEvidence =
    complaint.evidences.length > 0
      ? complaint.evidences[complaint.evidences.length - 1]
      : null;

  const alreadyVerified = isVerifiedStatus(complaint.status);
  const canAct =
    complaint.status === "Awaiting Citizen Verification" ||
    complaint.status === "Evidence Submitted";

  const handleConfirm = () => {
    const res = confirmResolution(complaint.id, confirmRemarks);
    if (!res.ok) {
      setError(res.error || "Unable to confirm right now.");
      return;
    }
    setConfirmModalOpen(false);
  };

  const handleDisputeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setDisputePhoto(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleDisputeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!disputeRemarks.trim()) {
      setError("Please describe why you are disputing this resolution.");
      return;
    }
    const res = disputeResolution(complaint.id, disputeReason, disputeRemarks, disputePhoto);
    if (!res.ok) {
      setError(res.error || "Could not submit dispute.");
      return;
    }
    setError("");
    setDisputeOpen(false);
  };

  return (
    <PortalShell portal="citizen">
      <div className="space-y-6 max-w-6xl mx-auto">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <Link
            href={`/citizen/complaints/${complaint.id}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#44403C] hover:text-[#1C1917]"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Tracking ({complaint.id})
          </Link>
          <Link
            href="/public"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6C9BC] bg-[#FDF8F5] px-3 py-1.5 text-xs font-bold text-[#9A3412] hover:bg-[#F5E9E2]"
          >
            <Eye className="h-3.5 w-3.5" /> View Live Public Truth Gap
          </Link>
        </div>

        {/* Hero Header */}
        <div className="rounded-md bg-[#1C1917] text-white p-6 sm:p-7 shadow-md">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="rounded-full bg-[#FDF8F5]0/20 border border-teal-400/30 px-2.5 py-0.5 text-[11px] font-bold text-[#FDE68A] uppercase tracking-wider">
                  Citizen Verification Gate
                </span>
                <span className="font-mono text-sm font-bold text-[#E7E2D8]">{complaint.id}</span>
                <StatusBadge status={complaint.status} size="xs" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-semibold font-display leading-tight">
                Verify Resolution: {complaint.title}
              </h1>
              <p className="text-sm text-slate-300">
                Inspect the before/after repair proof and decide whether this complaint is truly
                resolved.
              </p>
            </div>
            <div className="rounded-md bg-white/10 border border-white/15 p-3.5 text-xs max-w-xs shrink-0">
              <p className="font-bold text-amber-300 flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" /> Silence ≠ Acceptance
              </p>
              <p className="mt-1 text-slate-300 leading-snug">
                No response keeps this complaint <strong>unverified</strong> in the Public Truth
                Gap.
              </p>
            </div>
          </div>
        </div>

        {/* Verified success state */}
        {alreadyVerified && (
          <div className="rounded-md border border-[#B7D7C1] bg-[#F0F7F2] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="h-8 w-8 text-[#166534] shrink-0" />
              <div>
                <h2 className="text-base font-semibold font-display text-emerald-900">
                  Closure Verified by Citizen
                </h2>
                <p className="text-xs text-[#166534] mt-0.5">
                  Confirmed at {complaint.verifiedAt ? formatDateTime(complaint.verifiedAt) : "—"}.
                  Public Dashboard verified-closure statistics have been updated.
                </p>
              </div>
            </div>
            <Link
              href="/public"
              className="rounded-md bg-[#166534] px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 shrink-0"
            >
              See Updated Public Dashboard →
            </Link>
          </div>
        )}

        {/* Disputed / Escalated banner */}
        {(complaint.status === "Disputed / Reopened" || complaint.status === "Escalated") && (
          <div className="rounded-md border border-red-200 bg-red-50 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <ShieldAlert className="h-8 w-8 text-[#991B1B] shrink-0" />
              <div>
                <h2 className="text-base font-semibold font-display text-red-900">
                  Status: {complaint.status} (Unverified)
                </h2>
                <p className="text-xs text-red-800 mt-0.5">
                  The officer has been notified to re-inspect and submit fresh evidence. This
                  closure remains counted in the Public <strong>Truth Gap</strong>.
                </p>
              </div>
            </div>
            <Link
              href={`/officer/complaints/${complaint.id}`}
              className="rounded-md bg-[#991B1B] px-4 py-2.5 text-xs font-bold text-white hover:bg-red-700 shrink-0"
            >
              Inspect in Officer Portal →
            </Link>
          </div>
        )}

        {error && (
          <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-red-700">
            {error}
          </div>
        )}

        {/* Main Content Grid */}
        {!latestEvidence ? (
          <div className="rounded-md border border-[#DDD7CB] bg-white p-10 text-center space-y-3">
            <AlertTriangle className="h-8 w-8 text-amber-500 mx-auto" />
            <h2 className="text-lg font-semibold font-display text-[#1C1917]">
              No Resolution Evidence Submitted Yet
            </h2>
            <p className="text-sm text-[#44403C] max-w-md mx-auto">
              Officers must upload proof before citizen verification opens. You can switch to the
              Officer Portal to submit evidence for this complaint.
            </p>
            <Link
              href={`/officer/complaints/${complaint.id}/evidence`}
              className="inline-flex items-center gap-2 rounded-md bg-[#1C1917] px-5 py-2.5 text-sm font-bold text-white"
            >
              Submit Evidence as Officer →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Interactive Before/After Comparison Slider + Remarks */}
            <div className="lg:col-span-7 space-y-6">
              <div className="rounded-md border border-[#DDD7CB] bg-white p-5 sm:p-6 shadow-xs space-y-4">
                <h2 className="text-base font-semibold font-display text-[#1C1917]">
                  Before / After Evidence Comparison
                </h2>
                <BeforeAfterSlider
                  beforeUrl={latestEvidence.beforePhotoUrl || complaint.photoUrl}
                  afterUrl={latestEvidence.afterPhotoUrl}
                  beforeLabel="Before (Reported)"
                  afterLabel="After (Officer Proof)"
                />
              </div>

              <div className="rounded-md border border-[#DDD7CB] bg-white p-6 shadow-xs space-y-4">
                <h2 className="text-base font-semibold font-display text-[#1C1917]">
                  Officer&apos;s Resolution Report
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="rounded-md bg-[#F6F4EF] p-3.5 border border-[#EFECE5]">
                    <p className="text-slate-400 font-semibold uppercase">Action Taken</p>
                    <p className="mt-1 font-bold text-[#1C1917]">{latestEvidence.actionTaken}</p>
                  </div>
                  <div className="rounded-md bg-[#F6F4EF] p-3.5 border border-[#EFECE5]">
                    <p className="text-slate-400 font-semibold uppercase">Completion Timestamp</p>
                    <p className="mt-1 font-bold text-[#1C1917]">
                      {formatDateTime(latestEvidence.completedAt)}
                    </p>
                  </div>
                </div>
                <div className="rounded-md bg-[#F6F4EF] p-4 border border-[#EFECE5] text-sm text-[#292524] leading-relaxed">
                  <p className="text-[11px] font-bold uppercase text-slate-400 mb-1">
                    Resolution Remarks
                  </p>
                  {latestEvidence.remarks}
                </div>
                {latestEvidence.supportingDocName && (
                  <p className="text-xs text-[#44403C]">
                    Attached Supporting Record:{" "}
                    <span className="font-mono font-bold text-[#9A3412]">
                      {latestEvidence.supportingDocName}
                    </span>
                  </p>
                )}
              </div>
            </div>

            {/* Right: CES Card + Decision Buttons */}
            <div className="lg:col-span-5 space-y-6">
              <CESCard ces={latestEvidence.ces} />

              {/* Primary Decision Panel */}
              <div className="rounded-md border border-[#DDD7CB] bg-white p-6 shadow-sm space-y-4">
                <h2 className="text-base font-semibold font-display text-[#1C1917]">
                  Your Verification Decision
                </h2>
                <p className="text-xs text-[#44403C] leading-relaxed">
                  Did the department actually fix{" "}
                  <strong>&ldquo;{complaint.title}&rdquo;</strong> at {complaint.ward}?
                </p>

                <div className="grid grid-cols-1 gap-3">
                  <button
                    type="button"
                    disabled={!canAct}
                    onClick={() => setConfirmModalOpen(true)}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-[#166534] px-5 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-45 disabled:cursor-not-allowed transition cursor-pointer"
                  >
                    <CheckCircle2 className="h-5 w-5" />
                    Confirm Resolution
                  </button>

                  <button
                    type="button"
                    disabled={!canAct}
                    onClick={() => setDisputeOpen(true)}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-md border-2 border-[#991B1B] bg-white px-5 py-3 text-sm font-bold text-[#991B1B] hover:bg-red-50 disabled:opacity-45 disabled:cursor-not-allowed transition cursor-pointer"
                  >
                    <ShieldAlert className="h-5 w-5" />
                    Dispute Resolution
                  </button>
                </div>

                {!canAct && (
                  <p className="text-[11px] text-center text-[#57534E]">
                    This complaint is currently <strong>{complaint.status}</strong>. Verification
                    actions open when new evidence is submitted.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Confirm Modal */}
        {confirmModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
            <div className="w-full max-w-md rounded-md bg-white p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold font-display text-[#1C1917] flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-[#166534]" /> Confirm Resolution
                </h3>
                <button
                  type="button"
                  onClick={() => setConfirmModalOpen(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-[#EFECE5] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <p className="text-xs text-[#44403C] leading-relaxed">
                By confirming, <strong>{complaint.id}</strong> becomes{" "}
                <strong className="text-[#166534]">Citizen Verified</strong>, your timestamp is
                logged, and the Public Transparency Truth Gap decreases by 1.
              </p>
              <textarea
                rows={3}
                value={confirmRemarks}
                onChange={(e) => setConfirmRemarks(e.target.value)}
                className="w-full rounded-md border border-[#C4BCB0] px-3 py-2 text-xs focus:border-[#166534] outline-none"
                placeholder="Optional feedback..."
              />
              <div className="flex gap-2.5 justify-end pt-1">
                <button
                  type="button"
                  onClick={() => setConfirmModalOpen(false)}
                  className="rounded-md border border-[#DDD7CB] px-4 py-2 text-xs font-bold text-[#44403C] hover:bg-[#F6F4EF] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleConfirm();
                    router.refresh();
                  }}
                  className="rounded-md bg-[#166534] px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  Yes, Mark Citizen Verified
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Dispute Modal */}
        {disputeOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
            <form
              onSubmit={handleDisputeSubmit}
              className="w-full max-w-lg rounded-md bg-white p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold font-display text-[#1C1917] flex items-center gap-2">
                  <ShieldAlert className="h-5 w-5 text-[#991B1B]" /> Dispute Resolution
                </h3>
                <button
                  type="button"
                  onClick={() => setDisputeOpen(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-[#EFECE5] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <p className="text-xs text-[#44403C]">
                Disputing reopens <strong>{complaint.id}</strong> and keeps it strictly{" "}
                <strong>unverified</strong> until properly fixed and re-confirmed by you.
              </p>

              <div>
                <label className="block text-xs font-bold text-[#292524] mb-1">
                  Reason for Dispute *
                </label>
                <select
                  value={disputeReason}
                  onChange={(e) => setDisputeReason(e.target.value)}
                  className="w-full rounded-md border border-[#C4BCB0] px-3 py-2.5 text-xs bg-white focus:border-[#991B1B] outline-none"
                >
                  {DISPUTE_REASONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#292524] mb-1">
                  Additional Remarks *
                </label>
                <textarea
                  rows={3}
                  value={disputeRemarks}
                  onChange={(e) => setDisputeRemarks(e.target.value)}
                  placeholder="Describe what is still broken or wrong with the submitted evidence..."
                  className="w-full rounded-md border border-[#C4BCB0] px-3 py-2 text-xs focus:border-[#991B1B] outline-none"
                />
              </div>

              <label className="flex items-center justify-center gap-2 rounded-md border border-dashed border-[#C4BCB0] bg-[#F6F4EF] px-4 py-3 text-xs font-semibold text-[#44403C] cursor-pointer hover:bg-[#EFECE5]">
                <Upload className="h-4 w-4" />
                {disputePhoto ? "Supporting photo attached ✓" : "Upload optional supporting photo"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleDisputeUpload}
                  className="sr-only"
                />
              </label>

              <div className="flex gap-2.5 justify-end pt-1">
                <button
                  type="button"
                  onClick={() => setDisputeOpen(false)}
                  className="rounded-md border border-[#DDD7CB] px-4 py-2 text-xs font-bold text-[#44403C] hover:bg-[#F6F4EF] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-[#991B1B] px-5 py-2 text-xs font-bold text-white hover:bg-red-700 cursor-pointer"
                >
                  Submit Dispute &amp; Reopen
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </PortalShell>
  );
}
