export type UserRole = "citizen" | "officer" | "public";

export type ComplaintStatus =
  | "Submitted"
  | "Received"
  | "Assigned"
  | "In Progress"
  | "Evidence Submitted"
  | "Awaiting Citizen Verification"
  | "Citizen Verified"
  | "Disputed / Reopened"
  | "Escalated"
  | "Resolved After Re-verification";

export type ComplaintCategory =
  | "Roads and potholes"
  | "Water supply"
  | "Garbage and sanitation"
  | "Streetlights"
  | "Drainage"
  | "Public infrastructure"
  | "Other";

export type PriorityLevel = "Low" | "Medium" | "High" | "Critical";

export interface User {
  id: string;
  name: string;
  email: string;
  mobile: string;
  role: UserRole;
  departmentId?: string;
  officerCode?: string;
  designation?: string;
}

export interface Department {
  id: string;
  name: string;
  shortName: string;
  slaHours: number;
  headTitle: string;
  categories: ComplaintCategory[];
}

export interface CESCheck {
  id: string;
  label: string;
  passed: boolean;
  warning?: boolean;
  points: number;
  maxPoints: number;
  detail: string;
}

export interface CESResult {
  score: number; // 0-100
  band: "High" | "Moderate" | "Low";
  checks: CESCheck[];
  flags: string[];
}

export interface Evidence {
  id: string;
  complaintId: string;
  officerId: string;
  officerName: string;
  actionTaken: string;
  remarks: string;
  beforePhotoUrl: string;
  afterPhotoUrl: string;
  supportingDocName?: string;
  completedAt: string;
  submittedAt: string;
  gpsDistanceMeters: number;
  metadataTimestampValid: boolean;
  ces: CESResult;
}

export interface Verification {
  id: string;
  complaintId: string;
  citizenId: string;
  decision: "Confirmed" | "Disputed";
  disputeReason?: string;
  remarks: string;
  supportingPhotoUrl?: string;
  timestamp: string;
}

export interface AuditLog {
  id: string;
  complaintId: string;
  previousStatus: ComplaintStatus | null;
  newStatus: ComplaintStatus;
  actor: string;
  actorRole: UserRole | "system";
  timestamp: string;
  details: string;
  prevHash?: string;
  hash?: string;
}

export interface Complaint {
  id: string;
  citizenId: string;
  citizenName: string; // NEVER exposed on Public Dashboard/Map
  citizenMobile: string; // NEVER exposed on Public Dashboard/Map
  title: string;
  description: string;
  category: ComplaintCategory;
  departmentId: string;
  departmentName: string;
  assignedOfficerId?: string;
  assignedOfficerName?: string;
  ward: string;
  locationAddress: string;
  lat: number;
  lng: number;
  photoUrl: string;
  priority: PriorityLevel;
  status: ComplaintStatus;
  createdAt: string;
  updatedAt: string;
  slaDeadline: string;
  reopenCount: number;
  reminderCount: number;
  evidences: Evidence[];
  verifications: Verification[];
  internalRemarks: { id: string; actor: string; text: string; timestamp: string }[];
  auditLogs: AuditLog[];
  claimedClosureAt?: string;
  verifiedAt?: string;
}

export interface AppNotification {
  id: string;
  role: "citizen" | "officer";
  complaintId: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  severity: "info" | "warning" | "success" | "danger";
}

export interface StoreState {
  complaints: Complaint[];
  notifications: AppNotification[];
  currentCitizen: User | null;
  currentOfficer: User | null;
  nextComplaintNumber: number;
}

export const CATEGORIES: ComplaintCategory[] = [
  "Roads and potholes",
  "Water supply",
  "Garbage and sanitation",
  "Streetlights",
  "Drainage",
  "Public infrastructure",
  "Other",
];

export const DISPUTE_REASONS = [
  "Issue is not fixed at all",
  "Work is incomplete or temporary",
  "Wrong location shown in evidence photo",
  "Poor repair quality / problem recurred",
  "Suspicious or misleading photograph",
  "Other (please describe)",
];

export const OFFICER_ACTIONS = [
  "Pothole filled and hot-mix asphalt compacted",
  "Damaged LED fixture replaced and tested",
  "Garbage cleared, swept, and disinfected",
  "Leaking pipeline collar sealed and pressure tested",
  "Storm drain desilted and grate cleared",
  "Public infrastructure repaired and bolted",
  "Site inspected and corrective action completed",
];
