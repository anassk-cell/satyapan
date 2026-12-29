import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatRelativeSla(slaDeadline: string, isClosed: boolean): {
  label: string;
  urgent: boolean;
  breached: boolean;
} {
  if (isClosed) {
    return { label: "Met / Closed", urgent: false, breached: false };
  }
  const diffMs = new Date(slaDeadline).getTime() - Date.now();
  const absHours = Math.round(Math.abs(diffMs) / (1000 * 60 * 60));
  if (diffMs < 0) {
    const days = Math.floor(absHours / 24);
    return {
      label: days >= 1 ? `Breached ${days}d ${absHours % 24}h ago` : `Breached ${absHours}h ago`,
      urgent: true,
      breached: true,
    };
  }
  const days = Math.floor(absHours / 24);
  if (absHours <= 18) {
    return { label: `${Math.max(1, absHours)}h remaining`, urgent: true, breached: false };
  }
  return {
    label: days >= 1 ? `${days}d ${absHours % 24}h left` : `${absHours}h left`,
    urgent: false,
    breached: false,
  };
}

export function hoursBetween(startIso: string, endIso: string): number {
  const diff = new Date(endIso).getTime() - new Date(startIso).getTime();
  return Math.max(0, Math.round((diff / (1000 * 60 * 60)) * 10) / 10);
}

export function getSamplePhotosForCategory(category: string): { before: string; after: string } {
  switch (category) {
    case "Roads and potholes":
      return { before: "/images/pothole-before.jpg", after: "/images/pothole-after.jpg" };
    case "Streetlights":
      return { before: "/images/streetlight-before.svg", after: "/images/streetlight-after.svg" };
    case "Garbage and sanitation":
      return { before: "/images/garbage-before.svg", after: "/images/garbage-after.svg" };
    case "Water supply":
      return { before: "/images/water-before.svg", after: "/images/water-after.svg" };
    case "Drainage":
      return { before: "/images/drain-before.svg", after: "/images/drain-after.svg" };
    default:
      return { before: "/images/infra-before.svg", after: "/images/infra-after.svg" };
  }
}
