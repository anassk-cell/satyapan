import { DEPARTMENTS } from "./seed-data";
import { isClaimedClosedStatus, isSlaBreached, isVerifiedStatus } from "./state-machine";
import type { Complaint } from "./types";
import { hoursBetween } from "./utils";

export interface TransparencyMetrics {
  total: number;
  officerClaimedClosures: number;
  citizenVerifiedClosures: number;
  awaitingVerification: number;
  disputedClosures: number;
  escalated: number;
  pending: number;
  inProgress: number;
  slaBreached: number;
  truthGap: number; // Officer-Claimed Closures - Citizen-Verified Closures
  verifiedClosureRate: number; // % of claimed closures verified by citizens
  reopenRate: number; // % of complaints reopened/disputed
  slaBreachRate: number; // % of complaints breached SLA
  avgTimeToVerifiedHours: number;
}

export function computeMetrics(complaints: Complaint[]): TransparencyMetrics {
  const total = complaints.length;
  const citizenVerifiedClosures = complaints.filter((c) => isVerifiedStatus(c.status)).length;
  const awaitingVerification = complaints.filter(
    (c) => c.status === "Awaiting Citizen Verification" || c.status === "Evidence Submitted"
  ).length;
  const disputedClosures = complaints.filter((c) => c.status === "Disputed / Reopened").length;
  const escalated = complaints.filter((c) => c.status === "Escalated").length;
  const inProgress = complaints.filter((c) => c.status === "In Progress").length;
  const pending = complaints.filter(
    (c) => c.status === "Submitted" || c.status === "Received" || c.status === "Assigned"
  ).length;
  const slaBreached = complaints.filter((c) => isSlaBreached(c.slaDeadline, c.status)).length;

  // Claimed closures = complaints where an officer submitted evidence claiming completion
  const officerClaimedClosures = complaints.filter(
    (c) => Boolean(c.claimedClosureAt) || isClaimedClosedStatus(c.status)
  ).length;

  const truthGap = Math.max(0, officerClaimedClosures - citizenVerifiedClosures);

  const verifiedClosureRate =
    officerClaimedClosures > 0
      ? Math.round((citizenVerifiedClosures / officerClaimedClosures) * 100)
      : 0;

  const reopenedAny = complaints.filter(
    (c) => c.reopenCount > 0 || c.status === "Disputed / Reopened"
  ).length;
  const reopenRate = total > 0 ? Math.round((reopenedAny / total) * 100) : 0;
  const slaBreachRate = total > 0 ? Math.round((slaBreached / total) * 100) : 0;

  const verifiedList = complaints.filter((c) => c.verifiedAt);
  const avgTimeToVerifiedHours =
    verifiedList.length > 0
      ? Math.round(
          verifiedList.reduce((acc, c) => acc + hoursBetween(c.createdAt, c.verifiedAt!), 0) /
            verifiedList.length
        )
      : 0;

  return {
    total,
    officerClaimedClosures,
    citizenVerifiedClosures,
    awaitingVerification,
    disputedClosures,
    escalated,
    pending,
    inProgress,
    slaBreached,
    truthGap,
    verifiedClosureRate,
    reopenRate,
    slaBreachRate,
    avgTimeToVerifiedHours,
  };
}

export function computeDepartmentBreakdown(complaints: Complaint[]) {
  return DEPARTMENTS.map((dept) => {
    const list = complaints.filter((c) => c.departmentId === dept.id);
    const m = computeMetrics(list);
    return {
      departmentId: dept.id,
      name: dept.shortName,
      fullName: dept.name,
      slaHours: dept.slaHours,
      total: m.total,
      claimed: m.officerClaimedClosures,
      verified: m.citizenVerifiedClosures,
      disputed: m.disputedClosures,
      awaiting: m.awaitingVerification,
      escalated: m.escalated,
      truthGap: m.truthGap,
      slaBreached: m.slaBreached,
      verifiedRate: m.verifiedClosureRate,
    };
  });
}

export function computeCategoryBreakdown(complaints: Complaint[]) {
  const counts: Record<string, { name: string; count: number; verified: number; disputed: number }> = {};
  for (const c of complaints) {
    if (!counts[c.category]) {
      counts[c.category] = { name: c.category, count: 0, verified: 0, disputed: 0 };
    }
    counts[c.category].count += 1;
    if (isVerifiedStatus(c.status)) counts[c.category].verified += 1;
    if (c.status === "Disputed / Reopened") counts[c.category].disputed += 1;
  }
  return Object.values(counts).sort((a, b) => b.count - a.count);
}

export function computeStatusDistribution(complaints: Complaint[]) {
  const buckets = [
    {
      name: "Citizen Verified",
      value: complaints.filter((c) => isVerifiedStatus(c.status)).length,
      color: "#166534",
    },
    {
      name: "Awaiting Verification",
      value: complaints.filter(
        (c) => c.status === "Awaiting Citizen Verification" || c.status === "Evidence Submitted"
      ).length,
      color: "#B45309",
    },
    {
      name: "In Progress",
      value: complaints.filter((c) => c.status === "In Progress").length,
      color: "#44403C",
    },
    {
      name: "Pending / Assigned",
      value: complaints.filter(
        (c) => c.status === "Submitted" || c.status === "Received" || c.status === "Assigned"
      ).length,
      color: "#A8A29E",
    },
    {
      name: "Disputed / Reopened",
      value: complaints.filter((c) => c.status === "Disputed / Reopened").length,
      color: "#991B1B",
    },
    {
      name: "Escalated",
      value: complaints.filter((c) => c.status === "Escalated").length,
      color: "#7F1D1D",
    },
  ];
  return buckets.filter((b) => b.value > 0);
}

export function computeMonthlyTrends(complaints: Complaint[]) {
  const buckets = new Map<
    string,
    { sortKey: string; month: string; received: number; claimed: number; verified: number; truthGap: number }
  >();

  const getBucket = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    const year = d.getFullYear();
    const monthIdx = d.getMonth();
    const sortKey = `${year}-${String(monthIdx + 1).padStart(2, "0")}`;
    const label = d.toLocaleString("en-IN", { month: "short", year: "2-digit" });
    if (!buckets.has(sortKey)) {
      buckets.set(sortKey, { sortKey, month: label, received: 0, claimed: 0, verified: 0, truthGap: 0 });
    }
    return buckets.get(sortKey)!;
  };

  for (const c of complaints) {
    const createdBucket = getBucket(c.createdAt);
    if (createdBucket) createdBucket.received += 1;

    if (c.claimedClosureAt || isClaimedClosedStatus(c.status)) {
      const claimedBucket = getBucket(c.claimedClosureAt ?? c.updatedAt);
      if (claimedBucket) claimedBucket.claimed += 1;
    }

    if (isVerifiedStatus(c.status)) {
      const verifiedBucket = getBucket(c.verifiedAt ?? c.updatedAt);
      if (verifiedBucket) verifiedBucket.verified += 1;
    }
  }

  return Array.from(buckets.values())
    .sort((a, b) => a.sortKey.localeCompare(b.sortKey))
    .map(({ month, received, claimed, verified }) => ({
      month,
      received,
      claimed,
      verified,
      truthGap: Math.max(0, claimed - verified),
    }));
}

export function computeWardBreakdown(complaints: Complaint[]) {
  const wards: Record<
    string,
    { ward: string; total: number; verified: number; awaiting: number; disputed: number; lat: number; lng: number }
  > = {};
  for (const c of complaints) {
    if (!wards[c.ward]) {
      wards[c.ward] = { ward: c.ward, total: 0, verified: 0, awaiting: 0, disputed: 0, lat: c.lat, lng: c.lng };
    }
    wards[c.ward].total += 1;
    if (isVerifiedStatus(c.status)) wards[c.ward].verified += 1;
    if (c.status === "Awaiting Citizen Verification") wards[c.ward].awaiting += 1;
    if (c.status === "Disputed / Reopened" || c.status === "Escalated") wards[c.ward].disputed += 1;
  }
  return Object.values(wards).sort((a, b) => b.total - a.total);
}

/**
 * Strips all personal identifiable information for Public Transparency views.
 */
export function anonymizeForPublic(c: Complaint) {
  return {
    id: c.id,
    category: c.category,
    departmentId: c.departmentId,
    departmentName: c.departmentName,
    ward: c.ward,
    lat: Math.round(c.lat * 1000) / 1000, // rounded ~100m grid for privacy
    lng: Math.round(c.lng * 1000) / 1000,
    status: c.status,
    priority: c.priority,
    createdAt: c.createdAt,
    claimedClosureAt: c.claimedClosureAt,
    verifiedAt: c.verifiedAt,
    reopenCount: c.reopenCount,
    cesScore: c.evidences.length > 0 ? c.evidences[c.evidences.length - 1].ces.score : null,
    isVerified: isVerifiedStatus(c.status),
    isClaimed: Boolean(c.claimedClosureAt) || isClaimedClosedStatus(c.status),
  };
}
