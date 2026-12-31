"""
SATYAPAN Strict Complaint Lifecycle State Machine (server-side enforcement).
"""

from typing import Dict, List, Optional, Tuple

STATUS_TRANSITIONS: Dict[str, List[str]] = {
    "Submitted": ["Received", "Assigned", "Escalated"],
    "Received": ["Assigned", "In Progress", "Escalated"],
    "Assigned": ["In Progress", "Escalated"],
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
    "Escalated": ["Assigned", "In Progress", "Evidence Submitted", "Awaiting Citizen Verification"],
    "Resolved After Re-verification": [],
}

OFFICER_FORBIDDEN_TARGETS = {"Citizen Verified", "Resolved After Re-verification"}
CITIZEN_ALLOWED_TARGETS = {
    "Citizen Verified",
    "Disputed / Reopened",
    "Resolved After Re-verification",
    "Escalated",
}


def can_transition(current: str, target: str, role: str) -> Tuple[bool, Optional[str]]:
    if role == "officer" and target in OFFICER_FORBIDDEN_TARGETS:
        return (
            False,
            "Policy lock: Officers cannot mark a complaint as Citizen Verified. "
            "Only the citizen can confirm closure after reviewing evidence.",
        )

    if role == "citizen" and target not in CITIZEN_ALLOWED_TARGETS:
        return False, "Citizens may only verify, dispute, or escalate a complaint."

    allowed = STATUS_TRANSITIONS.get(current, [])
    if target not in allowed:
        return False, f'Invalid transition from "{current}" to "{target}".'

    return True, None


def is_verified_status(status: str) -> bool:
    return status in OFFICER_FORBIDDEN_TARGETS


def is_claimed_closed_status(status: str) -> bool:
    return status in {
        "Evidence Submitted",
        "Awaiting Citizen Verification",
        "Citizen Verified",
        "Resolved After Re-verification",
        "Disputed / Reopened",
    }
