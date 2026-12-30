import type { ComplaintStatus, UserRole } from "./types";

/**
 * SATYAPAN Strict Complaint Lifecycle State Machine
 * Core rules:
 * 1. An officer CANNOT directly mark a complaint as "Citizen Verified" or "Resolved After Re-verification".
 * 2. Evidence submission moves through "Evidence Submitted" -> "Awaiting Citizen Verification" (never auto-closed).
 * 3. Citizen silence NEVER triggers a transition to verified.
 * 4. Disputed complaints remain unverified until re-fixed AND confirmed by the citizen.
 */

export const STATUS_TRANSITIONS: Record<ComplaintStatus, ComplaintStatus[]> = {
  Submitted: ["Received", "Assigned", "Escalated"],
  Received: ["Assigned", "In Progress", "Escalated"],
  Assigned: ["In Progress", "Escalated"],
  "In Progress": ["Evidence Submitted", "Escalated"],
  "Evidence Submitted": ["Awaiting Citizen Verification", "Escalated"],
  "Awaiting Citizen Verification": [
    "Citizen Verified",
    "Disputed / Reopened",
    "Escalated",
    "Resolved After Re-verification",
  ],
  "Citizen Verified": [],
  "Disputed / Reopened": ["In Progress", "Assigned", "Evidence Submitted", "Escalated"],
  Escalated: ["Assigned", "In Progress", "Evidence Submitted", "Awaiting Citizen Verification"],
  "Resolved After Re-verification": [],
};

const OFFICER_FORBIDDEN_TARGETS: ComplaintStatus[] = [
  "Citizen Verified",
  "Resolved After Re-verification",
];

export function canTransition(
  from: ComplaintStatus,
  to: ComplaintStatus,
  role: UserRole | "system"
): { allowed: boolean; reason?: string } {
  if (role === "officer" && OFFICER_FORBIDDEN_TARGETS.includes(to)) {
    return {
      allowed: false,
      reason:
        "Policy lock: Officers cannot mark a complaint as Citizen Verified. Only the citizen can confirm closure after reviewing evidence.",
    };
  }

  if (role === "citizen" && !["Citizen Verified", "Disputed / Reopened", "Resolved After Re-verification", "Escalated"].includes(to)) {
    return {
      allowed: false,
      reason: "Citizens may only verify, dispute, or escalate a complaint.",
    };
  }

  const allowedTargets = STATUS_TRANSITIONS[from] || [];
  if (!allowedTargets.includes(to)) {
    return {
      allowed: false,
      reason: `Invalid transition from "${from}" to "${to}".`,
    };
  }

  return { allowed: true };
}

export function isVerifiedStatus(status: ComplaintStatus): boolean {
  return status === "Citizen Verified" || status === "Resolved After Re-verification";
}

export function isClaimedClosedStatus(status: ComplaintStatus): boolean {
  return (
    status === "Evidence Submitted" ||
    status === "Awaiting Citizen Verification" ||
    status === "Citizen Verified" ||
    status === "Resolved After Re-verification" ||
    status === "Disputed / Reopened"
  );
}

export function getTimelineStages(status: ComplaintStatus): number {
  switch (status) {
    case "Submitted":
      return 1;
    case "Received":
      return 2;
    case "Assigned":
      return 3;
    case "In Progress":
      return 4;
    case "Evidence Submitted":
      return 5;
    case "Awaiting Citizen Verification":
      return 6;
    case "Citizen Verified":
    case "Disputed / Reopened":
    case "Escalated":
    case "Resolved After Re-verification":
      return 7;
    default:
      return 1;
  }
}

export function getStatusBadgeStyle(status: ComplaintStatus): {
  bg: string;
  text: string;
  dot: string;
  border: string;
} {
  switch (status) {
    case "Submitted":
    case "Received":
      return {
        bg: "bg-slate-100",
        text: "text-slate-700",
        dot: "bg-slate-500",
        border: "border-slate-200",
      };
    case "Assigned":
      return {
        bg: "bg-blue-50",
        text: "text-blue-700",
        dot: "bg-blue-500",
        border: "border-blue-200",
      };
    case "In Progress":
      return {
        bg: "bg-indigo-50",
        text: "text-indigo-700",
        dot: "bg-indigo-500",
        border: "border-indigo-200",
      };
    case "Evidence Submitted":
      return {
        bg: "bg-cyan-50",
        text: "text-cyan-800",
        dot: "bg-cyan-600",
        border: "border-cyan-200",
      };
    case "Awaiting Citizen Verification":
      return {
        bg: "bg-amber-50",
        text: "text-amber-800",
        dot: "bg-amber-500",
        border: "border-amber-300",
      };
    case "Citizen Verified":
    case "Resolved After Re-verification":
      return {
        bg: "bg-emerald-50",
        text: "text-emerald-800",
        dot: "bg-emerald-600",
        border: "border-emerald-200",
      };
    case "Disputed / Reopened":
      return {
        bg: "bg-rose-50",
        text: "text-rose-800",
        dot: "bg-rose-600",
        border: "border-rose-200",
      };
    case "Escalated":
      return {
        bg: "bg-red-100",
        text: "text-red-900",
        dot: "bg-red-600",
        border: "border-red-300",
      };
  }
}

export function isSlaBreached(slaDeadline: string, status: ComplaintStatus): boolean {
  if (isVerifiedStatus(status)) return false;
  return new Date(slaDeadline).getTime() < Date.now();
}
