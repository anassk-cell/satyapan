"""
Server-side SHA-256 hash-chaining for tamper-evident audit logs.
"""

import hashlib
import json
from typing import Dict, List, Optional, Tuple

GENESIS_HASH = "0" * 64


def _canonical_payload(
    *,
    log_id: str,
    complaint_id: str,
    previous_status: Optional[str],
    new_status: str,
    actor: str,
    actor_role: str,
    timestamp: str,
    details: str,
    previous_hash: str,
) -> str:
    return json.dumps(
        {
            "id": log_id,
            "complaintId": complaint_id,
            "previousStatus": previous_status,
            "newStatus": new_status,
            "actor": actor,
            "actorRole": actor_role,
            "timestamp": timestamp,
            "details": details,
            "prevHash": previous_hash,
        },
        separators=(",", ":"),
        ensure_ascii=False,
    )


def compute_entry_hash(
    *,
    log_id: str,
    complaint_id: str,
    previous_status: Optional[str],
    new_status: str,
    actor: str,
    actor_role: str,
    timestamp: str,
    details: str,
    previous_hash: str,
) -> str:
    payload = _canonical_payload(
        log_id=log_id,
        complaint_id=complaint_id,
        previous_status=previous_status,
        new_status=new_status,
        actor=actor,
        actor_role=actor_role,
        timestamp=timestamp,
        details=details,
        previous_hash=previous_hash,
    )
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()


def verify_audit_chain(logs: List) -> Dict:
    checked = 0
    legacy = 0
    expected_prev = GENESIS_HASH

    for log in logs:
        if not log.entry_hash:
            legacy += 1
            expected_prev = GENESIS_HASH
            continue

        prev = log.previous_hash or GENESIS_HASH
        if prev != expected_prev:
            return {
                "valid": False,
                "checkedCount": checked,
                "legacyCount": legacy,
                "brokenAtId": log.id,
            }

        recomputed = compute_entry_hash(
            log_id=log.id,
            complaint_id=log.complaint_id,
            previous_status=log.previous_status,
            new_status=log.new_status,
            actor=log.actor,
            actor_role=log.actor_role,
            timestamp=log.timestamp,
            details=log.details,
            previous_hash=prev,
        )
        if recomputed != log.entry_hash:
            return {
                "valid": False,
                "checkedCount": checked,
                "legacyCount": legacy,
                "brokenAtId": log.id,
            }

        checked += 1
        expected_prev = log.entry_hash

    return {"valid": True, "checkedCount": checked, "legacyCount": legacy}
