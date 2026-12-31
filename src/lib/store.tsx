"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { createChainedAuditLog } from "./audit";
import { calculateCES } from "./ces";
import { buildInitialState, DEMO_CITIZEN, DEMO_OFFICER, getDepartmentForCategory } from "./seed-data";
import { canTransition } from "./state-machine";
import type {
  AppNotification,
  Complaint,
  ComplaintCategory,
  ComplaintStatus,
  PriorityLevel,
  StoreState,
  User,
} from "./types";

const STORAGE_KEY = "satyapan_state_v1";
const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/$/, "");

interface ToastMessage {
  id: string;
  title: string;
  description: string;
  variant: "success" | "info" | "warning" | "danger";
}

interface FileComplaintInput {
  title: string;
  category: ComplaintCategory;
  departmentId?: string;
  description: string;
  locationAddress: string;
  ward: string;
  lat: number;
  lng: number;
  photoUrl: string;
  priority: PriorityLevel;
}

interface SubmitEvidenceInput {
  complaintId: string;
  actionTaken: string;
  remarks: string;
  beforePhotoUrl: string;
  afterPhotoUrl: string;
  supportingDocName?: string;
  completedAt: string;
  gpsDistanceMeters: number;
  metadataTimestampValid: boolean;
  imageHammingDistance?: number | null;
  imageSimilarityPercent?: number | null;
}

interface StoreContextValue {
  state: StoreState;
  hydrated: boolean;
  backendConnected: boolean;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (title: string, description: string, variant?: ToastMessage["variant"]) => void;
  resetDemoData: () => void;
  loginCitizen: (user?: User) => void;
  logoutCitizen: () => void;
  loginOfficer: (user?: User) => void;
  logoutOfficer: () => void;
  fileComplaint: (input: FileComplaintInput) => Complaint;
  transitionStatus: (
    complaintId: string,
    target: ComplaintStatus,
    actor: string,
    actorRole: "citizen" | "officer" | "system",
    details: string
  ) => { ok: boolean; error?: string };
  addInternalRemark: (complaintId: string, text: string) => void;
  submitEvidence: (input: SubmitEvidenceInput) => { ok: boolean; error?: string; cesScore?: number };
  confirmResolution: (complaintId: string, remarks: string) => { ok: boolean; error?: string };
  disputeResolution: (
    complaintId: string,
    reason: string,
    remarks: string,
    supportingPhotoUrl?: string
  ) => { ok: boolean; error?: string };
  markNotificationsRead: (role: "citizen" | "officer") => void;
  getComplaint: (id: string) => Complaint | undefined;
}

const StoreContext = createContext<StoreContextValue | null>(null);

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (typeof data?.detail === "string") detail = data.detail;
    } catch {
      // ignore non-json error body
    }
    throw new Error(detail);
  }
  return res.json() as Promise<T>;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StoreState>(() => buildInitialState());
  const [hydrated, setHydrated] = useState(false);
  const [backendConnected, setBackendConnected] = useState(false);
  const backendRef = useRef(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (title: string, description: string, variant: ToastMessage["variant"] = "info") => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [{ id, title, description, variant }, ...prev].slice(0, 4));
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4800);
    },
    []
  );

  const syncFromBackend = useCallback(async () => {
    const [complaints, notifications] = await Promise.all([
      apiFetch<Complaint[]>("/api/complaints"),
      apiFetch<AppNotification[]>("/api/notifications"),
    ]);
    let nextNum = 2042;
    for (const c of complaints) {
      const match = /^GRV-(\d+)$/.exec(c.id);
      if (match) nextNum = Math.max(nextNum, Number(match[1]) + 1);
    }
    setState((prev) => ({
      ...prev,
      complaints,
      notifications,
      nextComplaintNumber: nextNum,
    }));
  }, []);

  // Hydrate from FastAPI + SQLite backend if available, else localStorage
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        await apiFetch<{ status: string }>("/health");
        if (!active) return;
        await syncFromBackend();
        if (!active) return;
        backendRef.current = true;
        setBackendConnected(true);
      } catch {
        // Fallback cleanly to localStorage for standalone frontend demos
        try {
          const raw = window.localStorage.getItem(STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw) as StoreState;
            if (Array.isArray(parsed.complaints) && parsed.complaints.length > 0 && active) {
              setState(parsed);
            }
          }
        } catch {
          // keep seed state
        }
      } finally {
        if (active) setHydrated(true);
      }
    })();
    return () => {
      active = false;
    };
  }, [syncFromBackend]);

  // Persist changes to localStorage as local cache / offline fallback
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage quota fallback silently ignored
    }
  }, [state, hydrated]);

  // Cross-tab synchronization
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue && !backendRef.current) {
        try {
          const parsed = JSON.parse(e.newValue) as StoreState;
          if (Array.isArray(parsed.complaints)) setState(parsed);
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const resetDemoData = useCallback(() => {
    if (backendRef.current) {
      void apiFetch("/api/demo/reset", { method: "POST" })
        .then(() => syncFromBackend())
        .then(() =>
          pushToast(
            "Database Reset",
            "SQLite demo records restored to initial state.",
            "info"
          )
        )
        .catch((err) => pushToast("Reset Failed", String(err.message), "danger"));
      return;
    }
    const fresh = buildInitialState();
    setState(fresh);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
    pushToast(
      "Demo Data Reset",
      "GRV-2041 and all synthetic records restored to initial demo state.",
      "info"
    );
  }, [pushToast, syncFromBackend]);

  const loginCitizen = useCallback((user: User = DEMO_CITIZEN) => {
    setState((prev) => ({ ...prev, currentCitizen: user }));
  }, []);

  const logoutCitizen = useCallback(() => {
    setState((prev) => ({ ...prev, currentCitizen: null }));
  }, []);

  const loginOfficer = useCallback((user: User = DEMO_OFFICER) => {
    setState((prev) => ({ ...prev, currentOfficer: user }));
  }, []);

  const logoutOfficer = useCallback(() => {
    setState((prev) => ({ ...prev, currentOfficer: null }));
  }, []);

  const getComplaint = useCallback(
    (id: string) => state.complaints.find((c) => c.id.toUpperCase() === id.toUpperCase()),
    [state.complaints]
  );

  const sealAuditLogs = useCallback((complaintId: string, logIds: string[]) => {
    if (backendRef.current) return; // backend seals with real SHA-256 directly
    setState((prev) => {
      const target = prev.complaints.find((c) => c.id === complaintId);
      if (!target) return prev;
      const snapshot = [...target.auditLogs];
      void (async () => {
        const working = [...snapshot];
        const sealedById = new Map<string, (typeof working)[number]>();
        for (const id of logIds) {
          const idx = working.findIndex((l) => l.id === id);
          if (idx === -1) continue;
          const prior = working.slice(0, idx);
          const entry = working[idx];
          const sealed = await createChainedAuditLog(prior, {
            id: entry.id,
            complaintId: entry.complaintId,
            previousStatus: entry.previousStatus,
            newStatus: entry.newStatus,
            actor: entry.actor,
            actorRole: entry.actorRole,
            timestamp: entry.timestamp,
            details: entry.details,
          });
          working[idx] = sealed;
          sealedById.set(id, sealed);
        }
        if (sealedById.size === 0) return;
        setState((curr) => ({
          ...curr,
          complaints: curr.complaints.map((c) =>
            c.id !== complaintId
              ? c
              : {
                  ...c,
                  auditLogs: c.auditLogs.map((l) => sealedById.get(l.id) ?? l),
                }
          ),
        }));
      })();
      return prev;
    });
  }, []);

  const fileComplaint = useCallback(
    (input: FileComplaintInput): Complaint => {
      const dept = getDepartmentForCategory(input.category);
      const nowIso = new Date().toISOString();
      const slaDeadline = new Date(Date.now() + dept.slaHours * 60 * 60 * 1000).toISOString();
      const num = state.nextComplaintNumber;
      const id = `GRV-${num}`;
      const citizen = state.currentCitizen ?? DEMO_CITIZEN;
      const logId = `AL-${id}-1`;

      const optimistic: Complaint = {
        id,
        citizenId: citizen.id,
        citizenName: citizen.name,
        citizenMobile: citizen.mobile,
        title: input.title.trim(),
        description: input.description.trim(),
        category: input.category,
        departmentId: input.departmentId || dept.id,
        departmentName: dept.name,
        assignedOfficerId: DEMO_OFFICER.id,
        assignedOfficerName: DEMO_OFFICER.name,
        ward: input.ward || "Shivajinagar",
        locationAddress: input.locationAddress.trim(),
        lat: input.lat,
        lng: input.lng,
        photoUrl: input.photoUrl,
        priority: input.priority,
        status: "Submitted",
        createdAt: nowIso,
        updatedAt: nowIso,
        slaDeadline,
        reopenCount: 0,
        reminderCount: 0,
        evidences: [],
        verifications: [],
        internalRemarks: [],
        auditLogs: [
          {
            id: logId,
            complaintId: id,
            previousStatus: null,
            newStatus: "Submitted",
            actor: citizen.name,
            actorRole: "citizen",
            timestamp: nowIso,
            details: `Complaint registered in ${dept.name} (SLA: ${dept.slaHours}h).`,
          },
        ],
      };

      const notif: AppNotification = {
        id: `NOTIF-${Date.now()}`,
        role: "officer",
        complaintId: id,
        title: `New Complaint: ${id}`,
        message: `${optimistic.title} (${optimistic.ward}) awaits review.`,
        timestamp: nowIso,
        read: false,
        severity: "info",
      };

      setState((prev) => ({
        ...prev,
        complaints: [optimistic, ...prev.complaints],
        notifications: [notif, ...prev.notifications],
        nextComplaintNumber: prev.nextComplaintNumber + 1,
      }));

      if (backendRef.current) {
        void apiFetch<Complaint>("/api/complaints", {
          method: "POST",
          body: JSON.stringify({
            title: input.title,
            category: input.category,
            departmentId: input.departmentId,
            description: input.description,
            locationAddress: input.locationAddress,
            ward: input.ward,
            lat: input.lat,
            lng: input.lng,
            photoUrl: input.photoUrl,
            priority: input.priority,
            citizenId: citizen.id,
          }),
        })
          .then(() => syncFromBackend())
          .catch((err) => pushToast("Sync Warning", String(err.message), "warning"));
      } else {
        sealAuditLogs(id, [logId]);
      }

      pushToast(
        `Complaint ${id} Filed`,
        `Routed to ${dept.shortName}. SLA deadline set (${dept.slaHours}h).`,
        "success"
      );

      return optimistic;
    },
    [state.currentCitizen, state.nextComplaintNumber, pushToast, sealAuditLogs, syncFromBackend]
  );

  const transitionStatus = useCallback(
    (
      complaintId: string,
      target: ComplaintStatus,
      actor: string,
      actorRole: "citizen" | "officer" | "system",
      details: string
    ) => {
      const existing = state.complaints.find((c) => c.id === complaintId);
      if (!existing) return { ok: false, error: "Complaint not found." };

      const check = canTransition(existing.status, target, actorRole);
      if (!check.allowed) {
        pushToast("Action Blocked by State Machine", check.reason || "Invalid transition.", "danger");
        return { ok: false, error: check.reason };
      }

      const nowIso = new Date().toISOString();
      const logId = `AL-${complaintId}-${Date.now()}`;
      setState((prev) => ({
        ...prev,
        complaints: prev.complaints.map((c) => {
          if (c.id !== complaintId) return c;
          return {
            ...c,
            status: target,
            updatedAt: nowIso,
            auditLogs: [
              ...c.auditLogs,
              {
                id: logId,
                complaintId: c.id,
                previousStatus: c.status,
                newStatus: target,
                actor,
                actorRole,
                timestamp: nowIso,
                details,
              },
            ],
          };
        }),
      }));

      if (backendRef.current) {
        void apiFetch<Complaint>(`/api/complaints/${complaintId}/transition`, {
          method: "POST",
          body: JSON.stringify({ target, actor, actorRole, details }),
        })
          .then(() => syncFromBackend())
          .catch((err) => {
            void syncFromBackend();
            pushToast("Transition Rejected", String(err.message), "danger");
          });
      } else {
        sealAuditLogs(complaintId, [logId]);
      }

      pushToast(`${complaintId} Updated`, `Status moved to "${target}".`, "info");
      return { ok: true };
    },
    [state.complaints, pushToast, sealAuditLogs, syncFromBackend]
  );

  const addInternalRemark = useCallback(
    (complaintId: string, text: string) => {
      const officer = state.currentOfficer ?? DEMO_OFFICER;
      const nowIso = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        complaints: prev.complaints.map((c) => {
          if (c.id !== complaintId) return c;
          return {
            ...c,
            updatedAt: nowIso,
            internalRemarks: [
              ...c.internalRemarks,
              {
                id: `RM-${Date.now()}`,
                actor: officer.name,
                text: text.trim(),
                timestamp: nowIso,
              },
            ],
          };
        }),
      }));

      if (backendRef.current) {
        void apiFetch(`/api/complaints/${complaintId}/remarks`, {
          method: "POST",
          body: JSON.stringify({ actor: officer.name, text }),
        })
          .then(() => syncFromBackend())
          .catch((err) => pushToast("Sync Warning", String(err.message), "warning"));
      }

      pushToast("Internal Remark Added", `Logged to ${complaintId} history.`, "success");
    },
    [state.currentOfficer, pushToast, syncFromBackend]
  );

  const submitEvidence = useCallback(
    (input: SubmitEvidenceInput) => {
      const existing = state.complaints.find((c) => c.id === input.complaintId);
      if (!existing) return { ok: false, error: "Complaint not found." };

      const evidenceCheck = canTransition(existing.status, "Evidence Submitted", "officer");
      if (!evidenceCheck.allowed) {
        pushToast(
          "Action Blocked by State Machine",
          evidenceCheck.reason || "Cannot submit evidence from current status.",
          "danger"
        );
        return { ok: false, error: evidenceCheck.reason };
      }

      const verifyGateCheck = canTransition(
        "Evidence Submitted",
        "Awaiting Citizen Verification",
        "system"
      );
      if (!verifyGateCheck.allowed) {
        return { ok: false, error: verifyGateCheck.reason };
      }

      const officer = state.currentOfficer ?? DEMO_OFFICER;
      const nowIso = new Date().toISOString();
      const ces = calculateCES({
        beforePhotoUrl: input.beforePhotoUrl,
        afterPhotoUrl: input.afterPhotoUrl,
        remarks: input.remarks,
        actionTaken: input.actionTaken,
        supportingDocName: input.supportingDocName,
        gpsDistanceMeters: input.gpsDistanceMeters,
        metadataTimestampValid: input.metadataTimestampValid,
        completedAt: input.completedAt,
        complaintCreatedAt: existing.createdAt,
        imageHammingDistance: input.imageHammingDistance,
        imageSimilarityPercent: input.imageSimilarityPercent,
      });

      const evidence = {
        id: `EV-${Date.now().toString().slice(-5)}`,
        complaintId: existing.id,
        officerId: officer.id,
        officerName: officer.name,
        actionTaken: input.actionTaken,
        remarks: input.remarks,
        beforePhotoUrl: input.beforePhotoUrl,
        afterPhotoUrl: input.afterPhotoUrl,
        supportingDocName: input.supportingDocName,
        completedAt: input.completedAt,
        submittedAt: nowIso,
        gpsDistanceMeters: input.gpsDistanceMeters,
        metadataTimestampValid: input.metadataTimestampValid,
        ces,
      };

      const citizenNotif: AppNotification = {
        id: `NOTIF-${Date.now()}`,
        role: "citizen",
        complaintId: existing.id,
        title: `Verify Resolution: ${existing.id}`,
        message: `Evidence uploaded (CES ${ces.score}/100). Please confirm or dispute the fix.`,
        timestamp: nowIso,
        read: false,
        severity: ces.band === "Low" ? "danger" : "warning",
      };

      const ts = Date.now();
      const logAId = `AL-${existing.id}-${ts}-a`;
      const logBId = `AL-${existing.id}-${ts}-b`;

      setState((prev) => ({
        ...prev,
        complaints: prev.complaints.map((c) => {
          if (c.id !== existing.id) return c;
          return {
            ...c,
            status: "Awaiting Citizen Verification",
            updatedAt: nowIso,
            claimedClosureAt: c.claimedClosureAt ?? nowIso,
            evidences: [...c.evidences, evidence],
            auditLogs: [
              ...c.auditLogs,
              {
                id: logAId,
                complaintId: c.id,
                previousStatus: c.status,
                newStatus: "Evidence Submitted",
                actor: officer.name,
                actorRole: "officer",
                timestamp: nowIso,
                details: `Submitted resolution proof (${input.actionTaken}). CES indicator: ${ces.score}/100 (${ces.band}).`,
              },
              {
                id: logBId,
                complaintId: c.id,
                previousStatus: "Evidence Submitted",
                newStatus: "Awaiting Citizen Verification",
                actor: "SATYAPAN State Machine",
                actorRole: "system",
                timestamp: new Date(ts + 1000).toISOString(),
                details:
                  "Truth Gap updated (+1 claimed, 0 verified). Awaiting explicit citizen confirmation.",
              },
            ],
          };
        }),
        notifications: [citizenNotif, ...prev.notifications],
      }));

      if (backendRef.current) {
        void apiFetch(`/api/complaints/${existing.id}/evidence`, {
          method: "POST",
          body: JSON.stringify({
            officerId: officer.id,
            actionTaken: input.actionTaken,
            remarks: input.remarks,
            beforePhotoUrl: input.beforePhotoUrl,
            afterPhotoUrl: input.afterPhotoUrl,
            supportingDocName: input.supportingDocName,
            completedAt: input.completedAt,
            gpsDistanceMeters: input.gpsDistanceMeters,
            metadataTimestampValid: input.metadataTimestampValid,
            imageHammingDistance: input.imageHammingDistance,
            imageSimilarityPercent: input.imageSimilarityPercent,
          }),
        })
          .then(() => syncFromBackend())
          .catch((err) => {
            void syncFromBackend();
            pushToast("Evidence Rejected", String(err.message), "danger");
          });
      } else {
        sealAuditLogs(existing.id, [logAId, logBId]);
      }

      pushToast(
        "Evidence Submitted — NOT Yet Verified",
        `${existing.id} moved to Awaiting Citizen Verification (CES: ${ces.score}/100).`,
        ces.band === "Low" ? "warning" : "info"
      );

      return { ok: true, cesScore: ces.score };
    },
    [state.complaints, state.currentOfficer, pushToast, sealAuditLogs, syncFromBackend]
  );

  const confirmResolution = useCallback(
    (complaintId: string, remarks: string) => {
      const existing = state.complaints.find((c) => c.id === complaintId);
      if (!existing) return { ok: false, error: "Complaint not found." };

      const targetStatus: ComplaintStatus =
        existing.reopenCount > 0 ? "Resolved After Re-verification" : "Citizen Verified";
      const check = canTransition(existing.status, targetStatus, "citizen");
      if (!check.allowed) return { ok: false, error: check.reason };

      const citizen = state.currentCitizen ?? DEMO_CITIZEN;
      const nowIso = new Date().toISOString();

      const officerNotif: AppNotification = {
        id: `NOTIF-${Date.now()}`,
        role: "officer",
        complaintId: existing.id,
        title: `Verified Closure: ${existing.id}`,
        message: `Citizen confirmed the resolution. Public Truth Gap decreased by 1.`,
        timestamp: nowIso,
        read: false,
        severity: "success",
      };

      const logId = `AL-${existing.id}-${Date.now()}`;
      setState((prev) => ({
        ...prev,
        complaints: prev.complaints.map((c) => {
          if (c.id !== complaintId) return c;
          return {
            ...c,
            status: targetStatus,
            updatedAt: nowIso,
            verifiedAt: nowIso,
            verifications: [
              ...c.verifications,
              {
                id: `VR-${Date.now()}`,
                complaintId: c.id,
                citizenId: citizen.id,
                decision: "Confirmed",
                remarks: remarks.trim() || "Citizen confirmed the issue has been resolved.",
                timestamp: nowIso,
              },
            ],
            auditLogs: [
              ...c.auditLogs,
              {
                id: logId,
                complaintId: c.id,
                previousStatus: c.status,
                newStatus: targetStatus,
                actor: citizen.name,
                actorRole: "citizen",
                timestamp: nowIso,
                details: `Citizen verified resolution. Timestamp recorded & public transparency dashboard updated.`,
              },
            ],
          };
        }),
        notifications: [officerNotif, ...prev.notifications],
      }));

      if (backendRef.current) {
        void apiFetch(`/api/complaints/${complaintId}/verify`, {
          method: "POST",
          body: JSON.stringify({ citizenId: citizen.id, remarks }),
        })
          .then(() => syncFromBackend())
          .catch((err) => {
            void syncFromBackend();
            pushToast("Verification Rejected", String(err.message), "danger");
          });
      } else {
        sealAuditLogs(existing.id, [logId]);
      }

      pushToast(
        `${complaintId} Citizen Verified!`,
        `Public Dashboard & Truth Gap updated live.`,
        "success"
      );
      return { ok: true };
    },
    [state.complaints, state.currentCitizen, pushToast, sealAuditLogs, syncFromBackend]
  );

  const disputeResolution = useCallback(
    (complaintId: string, reason: string, remarks: string, supportingPhotoUrl?: string) => {
      const existing = state.complaints.find((c) => c.id === complaintId);
      if (!existing) return { ok: false, error: "Complaint not found." };

      const citizen = state.currentCitizen ?? DEMO_CITIZEN;
      const nowIso = new Date().toISOString();
      const newReopenCount = existing.reopenCount + 1;
      const shouldEscalate = newReopenCount >= 2;
      const nextStatus: ComplaintStatus = shouldEscalate ? "Escalated" : "Disputed / Reopened";

      const check = canTransition(existing.status, nextStatus, "citizen");
      if (!check.allowed) {
        pushToast(
          "Action Blocked by State Machine",
          check.reason || "Cannot dispute from current status.",
          "danger"
        );
        return { ok: false, error: check.reason };
      }

      const officerNotif: AppNotification = {
        id: `NOTIF-${Date.now()}`,
        role: "officer",
        complaintId: existing.id,
        title: shouldEscalate
          ? `ESCALATED Dispute: ${existing.id}`
          : `Resolution Disputed: ${existing.id}`,
        message: `${reason}. Complaint remains UNVERIFIED until resolved and re-confirmed.`,
        timestamp: nowIso,
        read: false,
        severity: "danger",
      };

      const logId = `AL-${existing.id}-${Date.now()}`;
      setState((prev) => ({
        ...prev,
        complaints: prev.complaints.map((c) => {
          if (c.id !== complaintId) return c;
          return {
            ...c,
            status: nextStatus,
            updatedAt: nowIso,
            verifiedAt: undefined,
            reopenCount: newReopenCount,
            verifications: [
              ...c.verifications,
              {
                id: `VR-${Date.now()}`,
                complaintId: c.id,
                citizenId: citizen.id,
                decision: "Disputed",
                disputeReason: reason,
                remarks: remarks.trim() || reason,
                supportingPhotoUrl,
                timestamp: nowIso,
              },
            ],
            auditLogs: [
              ...c.auditLogs,
              {
                id: logId,
                complaintId: c.id,
                previousStatus: c.status,
                newStatus: nextStatus,
                actor: citizen.name,
                actorRole: "citizen",
                timestamp: nowIso,
                details: shouldEscalate
                  ? `Repeat dispute (${reason}) auto-escalated to supervisory authority. Remains UNVERIFIED.`
                  : `Citizen disputed closure: "${reason}". Reopened and kept UNVERIFIED in Truth Gap.`,
              },
            ],
          };
        }),
        notifications: [officerNotif, ...prev.notifications],
      }));

      if (backendRef.current) {
        void apiFetch(`/api/complaints/${complaintId}/dispute`, {
          method: "POST",
          body: JSON.stringify({
            citizenId: citizen.id,
            reason,
            remarks,
            supportingPhotoUrl,
          }),
        })
          .then(() => syncFromBackend())
          .catch((err) => {
            void syncFromBackend();
            pushToast("Dispute Rejected", String(err.message), "danger");
          });
      } else {
        sealAuditLogs(existing.id, [logId]);
      }

      pushToast(
        shouldEscalate ? `${complaintId} Escalated` : `${complaintId} Disputed & Reopened`,
        "Complaint remains unverified and officer has been notified.",
        "danger"
      );
      return { ok: true };
    },
    [state.complaints, state.currentCitizen, pushToast, sealAuditLogs, syncFromBackend]
  );

  const markNotificationsRead = useCallback((role: "citizen" | "officer") => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.role === role ? { ...n, read: true } : n)),
    }));
    if (backendRef.current) {
      void apiFetch("/api/notifications/read", {
        method: "POST",
        body: JSON.stringify({ role }),
      }).catch(() => {
        // ignore transient read sync error
      });
    }
  }, []);

  return (
    <StoreContext.Provider
      value={{
        state,
        hydrated,
        backendConnected,
        toasts,
        dismissToast,
        pushToast,
        resetDemoData,
        loginCitizen,
        logoutCitizen,
        loginOfficer,
        logoutOfficer,
        fileComplaint,
        transitionStatus,
        addInternalRemark,
        submitEvidence,
        confirmResolution,
        disputeResolution,
        markNotificationsRead,
        getComplaint,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
