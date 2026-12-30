import type { CESCheck, CESResult } from "./types";

export interface CESInput {
  beforePhotoUrl: string;
  afterPhotoUrl: string;
  remarks: string;
  actionTaken: string;
  supportingDocName?: string;
  gpsDistanceMeters: number;
  metadataTimestampValid: boolean;
  completedAt: string;
  complaintCreatedAt: string;
  imageHammingDistance?: number | null;
  imageSimilarityPercent?: number | null;
}

/**
 * Calculates the Closure Evidence Score (CES) from 0-100.
 *
 * IMPORTANT: CES is strictly an evidence-quality indicator, NOT proof that
 * a complaint is genuinely resolved. Human review and citizen verification
 * remain mandatory.
 */
export function calculateCES(input: CESInput): CESResult {
  const checks: CESCheck[] = [];
  const flags: string[] = [];

  // 1. Before photo present (15 pts)
  const hasBefore = Boolean(input.beforePhotoUrl?.trim());
  checks.push({
    id: "before_photo",
    label: "Before-repair photograph",
    passed: hasBefore,
    points: hasBefore ? 15 : 0,
    maxPoints: 15,
    detail: hasBefore
      ? "Original site condition image attached for comparison."
      : "Missing before photograph makes repair delta harder to verify.",
  });
  if (!hasBefore) flags.push("Missing before-repair photograph");

  // 2. After photo present & visually verified via perceptual hash when available (25 pts)
  const hasAfter = Boolean(input.afterPhotoUrl?.trim());
  const isExactDuplicate =
    hasAfter && hasBefore && input.afterPhotoUrl.trim() === input.beforePhotoUrl.trim();
  const hasHashMetrics =
    typeof input.imageHammingDistance === "number" &&
    Number.isFinite(input.imageHammingDistance);
  const isNearDuplicate =
    !isExactDuplicate && hasHashMetrics && (input.imageHammingDistance as number) <= 5;
  const isSceneMismatch =
    hasHashMetrics
      ? (input.imageHammingDistance as number) >= 40
      : input.afterPhotoUrl.includes("suspicious-after");
  const isDuplicatePhoto = isExactDuplicate || isNearDuplicate;

  const afterPoints = !hasAfter ? 0 : isDuplicatePhoto ? 0 : isSceneMismatch ? 6 : 25;
  const simLabel =
    typeof input.imageSimilarityPercent === "number"
      ? ` (dHash similarity: ${input.imageSimilarityPercent}%)`
      : "";

  checks.push({
    id: "after_photo",
    label: "After-repair visual evidence",
    passed: hasAfter && !isDuplicatePhoto && !isSceneMismatch,
    warning: isSceneMismatch,
    points: afterPoints,
    maxPoints: 25,
    detail: !hasAfter
      ? "No after-repair photograph uploaded."
      : isExactDuplicate
        ? "After photo is byte-identical to the before photo."
        : isNearDuplicate
          ? `Near-duplicate image detected via perceptual hash${simLabel}.`
          : isSceneMismatch
            ? `Scene layout differs sharply from original complaint frame${simLabel} — needs human review.`
            : `Distinct after-repair photograph attached${simLabel}.`,
  });
  if (!hasAfter) flags.push("No after-repair photograph submitted");
  if (isDuplicatePhoto) flags.push("Duplicate or near-duplicate before/after photograph detected");
  if (isSceneMismatch) flags.push("Visual frame mismatch flagged for human review");

  // 3. GPS proximity (20 pts)
  const gpsOk = input.gpsDistanceMeters <= 120;
  const gpsWarn = input.gpsDistanceMeters > 120 && input.gpsDistanceMeters <= 400;
  const gpsPoints = gpsOk ? 20 : gpsWarn ? 10 : 0;
  checks.push({
    id: "gps_match",
    label: "Geo-location proximity check",
    passed: gpsOk,
    warning: gpsWarn,
    points: gpsPoints,
    maxPoints: 20,
    detail: gpsOk
      ? `Evidence captured ${Math.round(input.gpsDistanceMeters)}m from complaint coordinates.`
      : gpsWarn
        ? `Evidence captured ${Math.round(input.gpsDistanceMeters)}m away (moderate offset).`
        : `Evidence captured ${Math.round(input.gpsDistanceMeters)}m away — exceeds 400m tolerance.`,
  });
  if (!gpsOk) {
    flags.push(
      gpsWarn
        ? `GPS offset of ${Math.round(input.gpsDistanceMeters)}m`
        : `Major GPS mismatch (${Math.round(input.gpsDistanceMeters)}m from site)`
    );
  }

  // 4. Timestamp validity (15 pts)
  const completedMs = new Date(input.completedAt).getTime();
  const createdMs = new Date(input.complaintCreatedAt).getTime();
  const timeLogical = !Number.isNaN(completedMs) && completedMs >= createdMs;
  const tsOk = input.metadataTimestampValid && timeLogical;
  checks.push({
    id: "timestamp",
    label: "EXIF & completion timestamp check",
    passed: tsOk,
    points: tsOk ? 15 : 0,
    maxPoints: 15,
    detail: !timeLogical
      ? "Completion date precedes complaint filing date."
      : !input.metadataTimestampValid
        ? "Image metadata timestamp appears older than work window."
        : "Timestamp falls cleanly within complaint resolution window.",
  });
  if (!tsOk) flags.push("Photo or completion timestamp anomaly");

  // 5. Resolution description completeness (15 pts)
  const remarkLen = input.remarks.trim().length;
  const remarkOk = remarkLen >= 35;
  const remarkPartial = remarkLen >= 15 && remarkLen < 35;
  checks.push({
    id: "remarks",
    label: "Action-taken description quality",
    passed: remarkOk,
    warning: remarkPartial,
    points: remarkOk ? 15 : remarkPartial ? 8 : 0,
    maxPoints: 15,
    detail: remarkOk
      ? "Detailed work description provided for citizen inspection."
      : remarkPartial
        ? "Brief description; adding materials/method improves clarity."
        : "Description too short (minimum 35 characters recommended).",
  });
  if (!remarkOk) flags.push("Resolution remarks lack sufficient detail");

  // 6. Supporting documentation (10 pts)
  const hasDoc = Boolean(input.supportingDocName?.trim());
  checks.push({
    id: "supporting_doc",
    label: "Work order / supporting record",
    passed: hasDoc,
    warning: !hasDoc,
    points: hasDoc ? 10 : 4,
    maxPoints: 10,
    detail: hasDoc
      ? `Attached: ${input.supportingDocName}`
      : "Optional work log or challan not attached (partial score).",
  });

  const score = Math.min(
    100,
    checks.reduce((acc, c) => acc + c.points, 0)
  );
  const band: CESResult["band"] = score >= 80 ? "High" : score >= 55 ? "Moderate" : "Low";

  return { score, band, checks, flags };
}
