"""
Server-side Closure Evidence Score (CES) calculation (0-100).
CES is strictly an evidence-quality indicator, NOT proof of resolution.
"""

from datetime import datetime
from typing import Any, Dict, List, Optional


def _parse_iso(ts: str) -> Optional[datetime]:
    try:
        return datetime.fromisoformat(ts.replace("Z", "+00:00"))
    except Exception:
        return None


def calculate_ces(
    *,
    before_photo_url: str,
    after_photo_url: str,
    remarks: str,
    supporting_doc_name: Optional[str],
    gps_distance_meters: float,
    metadata_timestamp_valid: bool,
    completed_at: str,
    complaint_created_at: str,
    image_hamming_distance: Optional[int] = None,
    image_similarity_percent: Optional[int] = None,
) -> Dict[str, Any]:
    checks: List[Dict[str, Any]] = []
    flags: List[str] = []

    # 1. Before photo (15 pts)
    has_before = bool(before_photo_url and before_photo_url.strip())
    checks.append(
        {
            "id": "before_photo",
            "label": "Before-repair photograph",
            "passed": has_before,
            "points": 15 if has_before else 0,
            "maxPoints": 15,
            "detail": (
                "Original site condition image attached for comparison."
                if has_before
                else "Missing before photograph makes repair delta harder to verify."
            ),
        }
    )
    if not has_before:
        flags.append("Missing before-repair photograph")

    # 2. After photo + dHash check (25 pts)
    has_after = bool(after_photo_url and after_photo_url.strip())
    is_exact_dup = (
        has_after and has_before and after_photo_url.strip() == before_photo_url.strip()
    )
    has_hash = image_hamming_distance is not None
    is_near_dup = (not is_exact_dup) and has_hash and image_hamming_distance <= 5
    is_mismatch = (
        image_hamming_distance >= 40
        if has_hash
        else ("suspicious-after" in (after_photo_url or ""))
    )
    is_dup = is_exact_dup or is_near_dup
    after_pts = 0 if (not has_after or is_dup) else (6 if is_mismatch else 25)
    sim_label = (
        f" (dHash similarity: {image_similarity_percent}%)"
        if image_similarity_percent is not None
        else ""
    )
    if not has_after:
        detail = "No after-repair photograph uploaded."
    elif is_exact_dup:
        detail = "After photo is byte-identical to the before photo."
    elif is_near_dup:
        detail = f"Near-duplicate image detected via perceptual hash{sim_label}."
    elif is_mismatch:
        detail = f"Scene layout differs sharply from original complaint frame{sim_label} — needs human review."
    else:
        detail = f"Distinct after-repair photograph attached{sim_label}."

    checks.append(
        {
            "id": "after_photo",
            "label": "After-repair visual evidence",
            "passed": has_after and not is_dup and not is_mismatch,
            "warning": is_mismatch,
            "points": after_pts,
            "maxPoints": 25,
            "detail": detail,
        }
    )
    if not has_after:
        flags.append("No after-repair photograph submitted")
    if is_dup:
        flags.append("Duplicate or near-duplicate before/after photograph detected")
    if is_mismatch:
        flags.append("Visual frame mismatch flagged for human review")

    # 3. GPS proximity (20 pts)
    gps_ok = gps_distance_meters <= 120
    gps_warn = 120 < gps_distance_meters <= 400
    gps_pts = 20 if gps_ok else (10 if gps_warn else 0)
    dist = round(gps_distance_meters)
    checks.append(
        {
            "id": "gps_match",
            "label": "Geo-location proximity check",
            "passed": gps_ok,
            "warning": gps_warn,
            "points": gps_pts,
            "maxPoints": 20,
            "detail": (
                f"Evidence captured {dist}m from complaint coordinates."
                if gps_ok
                else f"Evidence captured {dist}m away (moderate offset)."
                if gps_warn
                else f"Evidence captured {dist}m away — exceeds 400m tolerance."
            ),
        }
    )
    if not gps_ok:
        flags.append(
            f"GPS offset of {dist}m" if gps_warn else f"Major GPS mismatch ({dist}m from site)"
        )

    # 4. Timestamp validity (15 pts)
    completed_dt = _parse_iso(completed_at)
    created_dt = _parse_iso(complaint_created_at)
    time_logical = bool(completed_dt and created_dt and completed_dt >= created_dt)
    ts_ok = bool(metadata_timestamp_valid and time_logical)
    checks.append(
        {
            "id": "timestamp",
            "label": "EXIF & completion timestamp check",
            "passed": ts_ok,
            "points": 15 if ts_ok else 0,
            "maxPoints": 15,
            "detail": (
                "Completion date precedes complaint filing date."
                if not time_logical
                else "Image metadata timestamp appears older than work window."
                if not metadata_timestamp_valid
                else "Timestamp falls cleanly within complaint resolution window."
            ),
        }
    )
    if not ts_ok:
        flags.append("Photo or completion timestamp anomaly")

    # 5. Remarks completeness (15 pts)
    remark_len = len((remarks or "").strip())
    remark_ok = remark_len >= 35
    remark_partial = 15 <= remark_len < 35
    checks.append(
        {
            "id": "remarks",
            "label": "Action-taken description quality",
            "passed": remark_ok,
            "warning": remark_partial,
            "points": 15 if remark_ok else (8 if remark_partial else 0),
            "maxPoints": 15,
            "detail": (
                "Detailed work description provided for citizen inspection."
                if remark_ok
                else "Brief description; adding materials/method improves clarity."
                if remark_partial
                else "Description too short (minimum 35 characters recommended)."
            ),
        }
    )
    if not remark_ok:
        flags.append("Resolution remarks lack sufficient detail")

    # 6. Supporting doc (10 pts)
    has_doc = bool(supporting_doc_name and supporting_doc_name.strip())
    checks.append(
        {
            "id": "supporting_doc",
            "label": "Work order / supporting record",
            "passed": has_doc,
            "warning": not has_doc,
            "points": 10 if has_doc else 4,
            "maxPoints": 10,
            "detail": (
                f"Attached: {supporting_doc_name}"
                if has_doc
                else "Optional work log or challan not attached (partial score)."
            ),
        }
    )

    score = min(100, sum(c["points"] for c in checks))
    band = "High" if score >= 80 else ("Moderate" if score >= 55 else "Low")
    return {"score": score, "band": band, "checks": checks, "flags": flags}
