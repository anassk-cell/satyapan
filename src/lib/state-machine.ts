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
        bg: "bg-[#EFECE5]",
        text: "text-[#44403C]",
        dot: "bg-[#78716C]",
        border: "border-[#DDD7CB]",
      };
    case "Assigned":
      return {
        bg: "bg-[#EFECE5]",
        text: "text-[#292524]",
        dot: "bg-[#57534E]",
        border: "border-[#C4BCB0]",
      };
    case "In Progress":
      return {
        bg: "bg-[#F5F2EC]",
        text: "text-[#1C1917]",
        dot: "bg-[#1C1917]",
        border: "border-[#B8B0A0]",
      };
    case "Evidence Submitted":
      return {
        bg: "bg-[#FDF8F5]",
        text: "text-[#9A3412]",
        dot: "bg-[#9A3412]",
        border: "border-[#E6C9BC]",
      };
    case "Awaiting Citizen Verification":
      return {
        bg: "bg-[#FEF7EC]",
        text: "text-[#92400E]",
        dot: "bg-[#B45309]",
        border: "border-[#E9CFA0]",
      };
    case "Citizen Verified":
    case "Resolved After Re-verification":
      return {
        bg: "bg-[#F0F7F2]",
        text: "text-[#166534]",
        dot: "bg-[#166534]",
        border: "border-[#B7D7C1]",
      };
    case "Disputed / Reopened":
      return {
        bg: "bg-[#FDF2F2]",
        text: "text-[#991B1B]",
        dot: "bg-[#991B1B]",
        border: "border-[#E5B8B8]",
      };
    case "Escalated":
      return {
        bg: "bg-[#FDF2F2]",
        text: "text-[#7F1D1D]",
        dot: "bg-[#7F1D1D]",
        border: "border-[#D69E9E]",
      };
  }
}

export function isSlaBreached(slaDeadline: string, status: ComplaintStatus): boolean {
  if (isVerifiedStatus(status)) return false;
  return new Date(slaDeadline).getTime() < Date.now();
}
