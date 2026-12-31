"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Camera,
  CheckCircle2,
  FileText,
  Sparkles,
  Upload,
} from "lucide-react";
import { calculateCES } from "@/lib/ces";
import { compareBeforeAfterImages, type ImageComparisonResult } from "@/lib/image-verify";
import { useStore } from "@/lib/store";
import { OFFICER_ACTIONS } from "@/lib/types";
import { PortalShell } from "@/components/PortalShell";
import { CESCard } from "@/components/CESCard";
import { StatusBadge } from "@/components/StatusBadge";
import { getSamplePhotosForCategory } from "@/lib/utils";

export default function SubmitEvidencePage() {
  const params = useParams<{ id: string }>();
  const { getComplaint, submitEvidence } = useStore();
  const complaint = getComplaint(params.id);

  const samplePair = getSamplePhotosForCategory(complaint?.category ?? "Roads and potholes");

  const [actionTaken, setActionTaken] = useState(OFFICER_ACTIONS[0]);
  const [remarks, setRemarks] = useState(
    "Completed field inspection, repaired damaged section with standard civic materials, swept debris, and confirmed safe public access."
  );
  const [beforePhotoUrl, setBeforePhotoUrl] = useState(complaint?.photoUrl || samplePair.before);
  const [afterPhotoUrl, setAfterPhotoUrl] = useState(samplePair.after);
  const [supportingDocName, setSupportingDocName] = useState(`WorkOrder_${params.id}.pdf`);
  const [completedAt, setCompletedAt] = useState(() =>
    new Date().toISOString().slice(0, 16)
  );
  const [gpsDistanceMeters, setGpsDistanceMeters] = useState(18);
  const [metadataTimestampValid, setMetadataTimestampValid] = useState(true);
  const [imageComparison, setImageComparison] = useState<ImageComparisonResult | null>(null);
  const [submittedDone, setSubmittedDone] = useState(false);

  const safeCompletedIso = useMemo(() => {
    const parsed = new Date(completedAt);
    return Number.isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
  }, [completedAt]);

  useEffect(() => {
    let cancelled = false;
    void compareBeforeAfterImages(beforePhotoUrl, afterPhotoUrl).then((result) => {
      if (!cancelled) setImageComparison(result);
    });
    return () => {
      cancelled = true;
    };
  }, [beforePhotoUrl, afterPhotoUrl]);

  const liveCes = useMemo(() => {
    if (!complaint) return null;
    return calculateCES({
      beforePhotoUrl,
      afterPhotoUrl,
      remarks,
      actionTaken,
      supportingDocName,
      gpsDistanceMeters,
      metadataTimestampValid,
      completedAt: safeCompletedIso,
      complaintCreatedAt: complaint.createdAt,
      imageHammingDistance: imageComparison?.hammingDistance ?? null,
      imageSimilarityPercent: imageComparison?.similarityPercent ?? null,
    });
  }, [
    complaint,
    beforePhotoUrl,
    afterPhotoUrl,
    remarks,
    actionTaken,
    supportingDocName,
    gpsDistanceMeters,
    metadataTimestampValid,
    safeCompletedIso,
    imageComparison,
  ]);

  if (!complaint || !liveCes) {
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

  const handleUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (v: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setter(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const applyPreset = (preset: "strong" | "suspicious") => {
    if (preset === "strong") {
      setBeforePhotoUrl(complaint.photoUrl || samplePair.before);
      setAfterPhotoUrl(samplePair.after);
      setRemarks(
        "Completed full field repair at verified coordinates, cleaned site, and tested safe operation. Work order attached for citizen inspection."
      );
      setSupportingDocName(`WorkOrder_${complaint.id}.pdf`);
      setGpsDistanceMeters(15);
      setMetadataTimestampValid(true);
    } else {
      setAfterPhotoUrl("/images/suspicious-after.svg");
      setRemarks("Done.");
      setSupportingDocName("");
      setGpsDistanceMeters(1650);
      setMetadataTimestampValid(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = submitEvidence({
      complaintId: complaint.id,
      actionTaken,
      remarks,
      beforePhotoUrl,
      afterPhotoUrl,
      supportingDocName: supportingDocName.trim() || undefined,
      completedAt: safeCompletedIso,
      gpsDistanceMeters,
      metadataTimestampValid,
      imageHammingDistance: imageComparison?.hammingDistance ?? null,
      imageSimilarityPercent: imageComparison?.similarityPercent ?? null,
    });
    if (res.ok) {
      setSubmittedDone(true);
    }
  };

  if (submittedDone) {
    return (
      <PortalShell portal="officer">
        <div className="mx-auto max-w-2xl py-8">
          <div className="rounded-md border border-amber-200 bg-white p-8 shadow-sm text-center space-y-5">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-[#92400E]">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-amber-700">
                Evidence Submitted — Closure Claimed, Not Yet Verified
              </p>
              <h1 className="mt-1 text-2xl font-semibold font-display text-[#1C1917]">
                {complaint.id} is Awaiting Citizen Verification
              </h1>
              <p className="mt-2 text-sm text-[#44403C]">
                Proposed CES: <strong>{liveCes.score}/100 ({liveCes.band})</strong>. Citizen has
                been notified. The Public Truth Gap reflects this unverified closure until the
                citizen confirms.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href={`/citizen/complaints/${complaint.id}/verify`}
                className="inline-flex items-center justify-center gap-2 rounded-md bg-[#9A3412] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#7C2D12]"
              >
                Open Citizen Verify Screen <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/public"
                className="inline-flex items-center justify-center gap-2 rounded-md border border-[#DDD7CB] bg-white px-5 py-2.5 text-sm font-bold text-[#1C1917] hover:bg-[#F6F4EF]"
              >
                Check Public Truth Gap
              </Link>
            </div>
          </div>
        </div>
      </PortalShell>
    );
  }

  return (
    <PortalShell portal="officer">
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <Link
            href={`/officer/complaints/${complaint.id}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#44403C] hover:text-[#1C1917]"
          >
            <ArrowLeft className="h-4 w-4" /> Back to {complaint.id}
          </Link>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => applyPreset("strong")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#B7D7C1] bg-[#F0F7F2] px-3 py-1.5 text-[11px] font-bold text-[#166534] hover:bg-emerald-100 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" /> Preset: Valid Proof
            </button>
            <button
              type="button"
              onClick={() => applyPreset("suspicious")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-[11px] font-bold text-red-700 hover:bg-red-100 cursor-pointer"
            >
              <AlertTriangle className="h-3.5 w-3.5" /> Preset: Suspicious Proof
            </button>
          </div>
        </div>

        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-xs font-bold text-[#9A3412]">{complaint.id}</span>
            <StatusBadge status={complaint.status} size="xs" />
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-semibold font-display text-[#1C1917]">
            Submit Resolution Evidence
          </h1>
          <p className="mt-1 text-sm text-[#44403C]">
            Provide verifiable proof for <strong>{complaint.title}</strong>. CES updates live as
            you fill this form.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Form Fields */}
          <div className="lg:col-span-7 space-y-5">
            <div className="rounded-md border border-[#DDD7CB] bg-white p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#292524] mb-1.5">
                  Action Taken *
                </label>
                <select
                  value={actionTaken}
                  onChange={(e) => setActionTaken(e.target.value)}
                  className="w-full rounded-md border border-[#C4BCB0] px-3.5 py-2.5 text-sm bg-white focus:border-[#9A3412] outline-none"
                >
                  {OFFICER_ACTIONS.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#292524] mb-1.5">
                  Resolution Description * ({remarks.trim().length} chars)
                </label>
                <textarea
                  rows={3}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="w-full rounded-md border border-[#C4BCB0] px-3.5 py-2.5 text-sm focus:border-[#9A3412] outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#292524] mb-1.5">
                    Completion Date &amp; Time
                  </label>
                  <input
                    type="datetime-local"
                    value={completedAt}
                    onChange={(e) => setCompletedAt(e.target.value)}
                    className="w-full rounded-md border border-[#C4BCB0] px-3 py-2 text-xs focus:border-[#9A3412] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#292524] mb-1.5">
                    Supporting Document (Optional)
                  </label>
                  <div className="relative">
                    <FileText className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={supportingDocName}
                      onChange={(e) => setSupportingDocName(e.target.value)}
                      placeholder="WorkOrder_XXXX.pdf"
                      className="w-full rounded-md border border-[#C4BCB0] pl-8 pr-3 py-2 text-xs focus:border-[#9A3412] outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Photo Uploads */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="space-y-2">
                  <p className="text-xs font-bold text-[#292524] flex items-center gap-1.5">
                    <Camera className="h-3.5 w-3.5 text-red-500" /> Before Photograph
                  </p>
                  <img
                    src={beforePhotoUrl}
                    alt="Before repair"
                    className="aspect-[16/10] w-full rounded-md object-cover border border-[#DDD7CB]"
                  />
                  <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#9A3412] cursor-pointer hover:underline">
                    <Upload className="h-3.5 w-3.5" /> Replace before photo
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleUpload(e, setBeforePhotoUrl)}
                      className="sr-only"
                    />
                  </label>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-bold text-[#292524] flex items-center gap-1.5">
                    <Camera className="h-3.5 w-3.5 text-emerald-600" /> After Photograph *
                  </p>
                  <img
                    src={afterPhotoUrl}
                    alt="After repair"
                    className="aspect-[16/10] w-full rounded-md object-cover border border-[#DDD7CB]"
                  />
                  <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#9A3412] cursor-pointer hover:underline">
                    <Upload className="h-3.5 w-3.5" /> Upload after photo
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleUpload(e, setAfterPhotoUrl)}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>

              {/* Real dHash Comparison Readout + Simulated Telemetry */}
              {imageComparison && (
                <div className="rounded-md bg-[#FDF8F5]/70 border border-[#E6C9BC] p-3.5 text-xs flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-[#1C1917]">
                      On-Device Perceptual Hash (dHash) Check
                    </p>
                    <p className="text-[11px] text-[#44403C] font-mono">
                      Before: {imageComparison.beforeHash} • After: {imageComparison.afterHash}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-white border border-[#DDD7CB] px-2.5 py-0.5 font-bold text-[#1C1917] tabular-nums">
                      {imageComparison.similarityPercent}% similar (d={imageComparison.hammingDistance})
                    </span>
                    {imageComparison.isNearDuplicate && (
                      <span className="rounded-full bg-red-100 px-2.5 py-0.5 font-bold text-red-700">
                        Near-duplicate!
                      </span>
                    )}
                    {imageComparison.isUnrelatedScene && (
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-bold text-amber-800">
                        Scene mismatch
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Simulated EXIF/GPS Metadata Inspector */}
              <div className="rounded-md bg-[#F6F4EF] border border-[#DDD7CB] p-4 space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#57534E]">
                  Simulated Photo Telemetry (Demo Testing)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block font-semibold text-[#292524] mb-1">
                      GPS Offset from Site: <strong>{gpsDistanceMeters}m</strong>
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={2000}
                      step={10}
                      value={gpsDistanceMeters}
                      onChange={(e) => setGpsDistanceMeters(Number(e.target.value))}
                      className="w-full accent-[#9A3412]"
                    />
                  </div>
                  <label className="flex items-center gap-2 font-semibold text-[#292524] cursor-pointer pt-4">
                    <input
                      type="checkbox"
                      checked={metadataTimestampValid}
                      onChange={(e) => setMetadataTimestampValid(e.target.checked)}
                      className="h-4 w-4 accent-[#9A3412]"
                    />
                    EXIF timestamp matches work window
                  </label>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-[#1C1917] py-3.5 text-sm font-bold text-white shadow-md hover:bg-[#292524] transition cursor-pointer"
            >
              Submit Evidence &amp; Notify Citizen for Verification <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Live CES Preview Column */}
          <div className="lg:col-span-5 space-y-4">
            <CESCard ces={liveCes} />
            <div className="rounded-md border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
              <strong>What happens next?</strong>
              <ul className="mt-1.5 space-y-1 list-disc pl-4">
                <li>
                  Status transitions to <strong>Awaiting Citizen Verification</strong>.
                </li>
                <li>
                  Officer-Claimed Closures rises by 1, while Citizen-Verified stays unchanged until
                  confirmed.
                </li>
                <li>Citizen can confirm or dispute using your submitted evidence.</li>
              </ul>
            </div>
          </div>
        </form>
      </div>
    </PortalShell>
  );
}
