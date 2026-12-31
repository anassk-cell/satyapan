import React from "react";
import { AlertTriangle, Check, Clock, ShieldCheck } from "lucide-react";
import { getTimelineStages } from "@/lib/state-machine";
import type { Complaint } from "@/lib/types";
import { cn, formatDateTime } from "@/lib/utils";

export function ProgressTimeline({ complaint }: { complaint: Complaint }) {
  const activeStage = getTimelineStages(complaint.status);

  const findLog = (statuses: string[]) =>
    complaint.auditLogs.find((l) => statuses.includes(l.newStatus));

  const stages = [
    {
      num: 1,
      title: "Complaint Submitted",
      log: findLog(["Submitted"]),
      fallbackText: `Filed ${formatDateTime(complaint.createdAt)}`,
    },
    {
      num: 2,
      title: "Complaint Received",
      log: findLog(["Received"]),
      fallbackText: "Queued & validated by department router",
    },
    {
      num: 3,
      title: "Assigned to Department",
      log: findLog(["Assigned"]),
      fallbackText: `Assigned to ${complaint.departmentName}`,
    },
    {
      num: 4,
      title: "Action in Progress",
      log: findLog(["In Progress"]),
      fallbackText: "Field inspection and repair work",
    },
    {
      num: 5,
      title: "Resolution Evidence Submitted",
      log: findLog(["Evidence Submitted"]),
      fallbackText:
        complaint.evidences.length > 0
          ? `CES ${complaint.evidences[complaint.evidences.length - 1].ces.score}/100 calculated`
          : "Before/after proof & remarks pending",
    },
    {
      num: 6,
      title: "Awaiting Citizen Verification",
      log: findLog(["Awaiting Citizen Verification"]),
      fallbackText: "Silence never counts as acceptance",
    },
    {
      num: 7,
      title:
        complaint.status === "Disputed / Reopened"
          ? "Disputed / Reopened"
          : complaint.status === "Escalated"
            ? "Escalated"
            : complaint.status === "Resolved After Re-verification"
              ? "Resolved After Re-verification"
              : "Citizen Verified",
      log: findLog([
        "Citizen Verified",
        "Disputed / Reopened",
        "Escalated",
        "Resolved After Re-verification",
      ]),
      fallbackText: "Pending citizen decision",
    },
  ];

  const isNegativeEnd =
    complaint.status === "Disputed / Reopened" || complaint.status === "Escalated";
  const isVerifiedEnd =
    complaint.status === "Citizen Verified" ||
    complaint.status === "Resolved After Re-verification";

  return (
    <ol className="relative space-y-0">
      {stages.map((st, idx) => {
        const isLast = idx === stages.length - 1;
        const completed = st.num < activeStage || (st.num === 7 && isVerifiedEnd);
        const isCurrent = st.num === activeStage && !isVerifiedEnd;
        const isAlertCurrent = isCurrent && st.num === 7 && isNegativeEnd;

        return (
          <li key={st.num} className="relative flex gap-3.5 pb-6 last:pb-0">
            {!isLast && (
              <span
                className={cn(
                  "absolute left-[13px] top-7 bottom-0 w-0.5",
                  completed ? "bg-[#9A3412]" : "bg-slate-200"
                )}
              />
            )}
            <div
              className={cn(
                "relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold transition",
                completed
                  ? "border-[#9A3412] bg-[#9A3412] text-white"
                  : isAlertCurrent
                    ? "border-red-600 bg-red-600 text-white"
                    : isCurrent
                      ? "border-[#9A3412] bg-[#EFECE5] text-[#9A3412] ring-4 ring-blue-100"
                      : "border-[#DDD7CB] bg-white text-slate-400"
              )}
            >
              {completed ? (
                st.num === 7 ? (
                  <ShieldCheck className="h-4 w-4" />
                ) : (
                  <Check className="h-4 w-4" />
                )
              ) : isAlertCurrent ? (
                <AlertTriangle className="h-3.5 w-3.5" />
              ) : isCurrent ? (
                <Clock className="h-3.5 w-3.5" />
              ) : (
                st.num
              )}
            </div>
            <div className="min-w-0 flex-1 pt-0.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <p
                  className={cn(
                    "text-sm font-bold leading-tight",
                    isAlertCurrent
                      ? "text-red-700"
                      : completed || isCurrent
                        ? "text-[#1C1917]"
                        : "text-slate-400"
                  )}
                >
                  {st.title}
                </p>
                {st.log && (
                  <span className="text-[11px] font-medium text-slate-400 tabular-nums">
                    {formatDateTime(st.log.timestamp)}
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-[#57534E] leading-relaxed">
                {st.log ? st.log.details : st.fallbackText}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
