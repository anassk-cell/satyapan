import os
import re
import time
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, List

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.orm import Session

from audit import GENESIS_HASH, compute_entry_hash, verify_audit_chain
from ces import calculate_ces
from database import Base, SessionLocal, engine, get_db
from models import (
    AppNotification,
    AuditLog,
    Complaint,
    Department,
    Evidence,
    InternalRemark,
    User,
    Verification,
)
from schemas import (
    CreateComplaintRequest,
    DisputeResolutionRequest,
    InternalRemarkRequest,
    MarkNotificationsReadRequest,
    SubmitEvidenceRequest,
    TransitionRequest,
    VerifyResolutionRequest,
)
from seed import seed_database
from state_machine import can_transition, is_claimed_closed_status, is_verified_status

Base.metadata.create_all(bind=engine)
with SessionLocal() as _init_db:
    seed_database(_init_db)

app = FastAPI(
    title="SATYAPAN API",
    description="Verification-based civic grievance accountability backend (FastAPI + SQLite).",
    version="1.0.0",
)

allowed_origins = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:3000,http://localhost:3005,http://127.0.0.1:3000,http://127.0.0.1:3005",
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in allowed_origins if o.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


def _new_audit_entry(
    db: Session,
    *,
    complaint_id: str,
    previous_status: str | None,
    new_status: str,
    actor: str,
    actor_role: str,
    details: str,
    timestamp: str | None = None,
    suffix: str = "",
) -> AuditLog:
    existing = (
        db.query(AuditLog)
        .filter(AuditLog.complaint_id == complaint_id)
        .order_by(text("rowid ASC"))
        .all()
    )
    prev_hash = existing[-1].entry_hash if existing and existing[-1].entry_hash else GENESIS_HASH
    ts = timestamp or _now_iso()
    log_id = f"AL-{complaint_id}-{int(time.time() * 1000)}{suffix}"
    entry_hash = compute_entry_hash(
        log_id=log_id,
        complaint_id=complaint_id,
        previous_status=previous_status,
        new_status=new_status,
        actor=actor,
        actor_role=actor_role,
        timestamp=ts,
        details=details,
        previous_hash=prev_hash,
    )
    entry = AuditLog(
        id=log_id,
        complaint_id=complaint_id,
        previous_status=previous_status,
        new_status=new_status,
        actor=actor,
        actor_role=actor_role,
        timestamp=ts,
        details=details,
        previous_hash=prev_hash,
        entry_hash=entry_hash,
    )
    db.add(entry)
    db.flush()
    return entry


def _serialize_complaint(db: Session, c: Complaint) -> Dict[str, Any]:
    citizen = db.query(User).filter(User.id == c.citizen_id).first()
    officer = (
        db.query(User).filter(User.id == c.assigned_officer_id).first()
        if c.assigned_officer_id
        else None
    )
    dept = db.query(Department).filter(Department.id == c.department_id).first()

    evidences = (
        db.query(Evidence)
        .filter(Evidence.complaint_id == c.id)
        .order_by(Evidence.submitted_at.asc())
        .all()
    )
    verifications = (
        db.query(Verification)
        .filter(Verification.complaint_id == c.id)
        .order_by(Verification.timestamp.asc())
        .all()
    )
    remarks = (
        db.query(InternalRemark)
        .filter(InternalRemark.complaint_id == c.id)
        .order_by(InternalRemark.timestamp.asc())
        .all()
    )
    logs = (
        db.query(AuditLog)
        .filter(AuditLog.complaint_id == c.id)
        .order_by(text("rowid ASC"))
        .all()
    )

    return {
        "id": c.id,
        "citizenId": c.citizen_id,
        "citizenName": citizen.name if citizen else "Citizen",
        "citizenMobile": citizen.mobile if citizen else "",
        "title": c.title,
        "description": c.description,
        "category": c.category,
        "departmentId": c.department_id,
        "departmentName": dept.name if dept else c.department_id,
        "assignedOfficerId": c.assigned_officer_id,
        "assignedOfficerName": officer.name if officer else None,
        "ward": c.ward,
        "locationAddress": c.location_address,
        "lat": c.lat,
        "lng": c.lng,
        "photoUrl": c.photo_url,
        "priority": c.priority,
        "status": c.status,
        "createdAt": c.created_at,
        "updatedAt": c.updated_at,
        "slaDeadline": c.sla_deadline,
        "reopenCount": c.reopen_count or 0,
        "reminderCount": c.reminder_count or 0,
        "claimedClosureAt": c.claimed_closure_at,
        "verifiedAt": c.verified_at,
        "evidences": [
            {
                "id": e.id,
                "complaintId": e.complaint_id,
                "officerId": e.officer_id,
                "officerName": (
                    (db.query(User).filter(User.id == e.officer_id).first().name)
                    if db.query(User).filter(User.id == e.officer_id).first()
                    else "Officer"
                ),
                "actionTaken": e.action_taken,
                "remarks": e.remarks,
                "beforePhotoUrl": e.before_photo_url,
                "afterPhotoUrl": e.after_photo_url,
                "supportingDocName": e.supporting_doc_name,
                "completedAt": e.completed_at,
                "submittedAt": e.submitted_at,
                "gpsDistanceMeters": e.gps_distance_meters,
                "metadataTimestampValid": e.metadata_timestamp_valid,
                "ces": {
                    "score": e.ces_score,
                    "band": e.ces_band,
                    "checks": e.ces_checks,
                    "flags": e.ces_flags,
                },
            }
            for e in evidences
        ],
        "verifications": [
            {
                "id": v.id,
                "complaintId": v.complaint_id,
                "citizenId": v.citizen_id,
                "decision": v.decision,
                "disputeReason": v.dispute_reason,
                "remarks": v.remarks,
                "supportingPhotoUrl": v.supporting_photo_url,
                "timestamp": v.timestamp,
            }
            for v in verifications
        ],
        "internalRemarks": [
            {
                "id": r.id,
                "actor": r.actor,
                "text": r.text,
                "timestamp": r.timestamp,
            }
            for r in remarks
        ],
        "auditLogs": [
            {
                "id": l.id,
                "complaintId": l.complaint_id,
                "previousStatus": l.previous_status,
                "newStatus": l.new_status,
                "actor": l.actor,
                "actorRole": l.actor_role,
                "timestamp": l.timestamp,
                "details": l.details,
                "prevHash": l.previous_hash,
                "hash": l.entry_hash,
            }
            for l in logs
        ],
    }


def _next_complaint_id(db: Session) -> str:
    max_num = 2041
    for (cid,) in db.query(Complaint.id).all():
        m = re.match(r"^GRV-(\d+)$", cid)
        if m:
            max_num = max(max_num, int(m.group(1)))
    return f"GRV-{max_num + 1}"


@app.get("/")
def home():
    return {"message": "SATYAPAN Backend is running successfully!"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}


@app.get("/api/complaints")
def list_complaints(db: Session = Depends(get_db)):
    rows = db.query(Complaint).order_by(Complaint.created_at.desc()).all()
    return [_serialize_complaint(db, c) for c in rows]


@app.get("/api/complaints/{complaint_id}")
def get_complaint(complaint_id: str, db: Session = Depends(get_db)):
    c = db.query(Complaint).filter(Complaint.id == complaint_id.upper()).first()
    if not c:
        raise HTTPException(status_code=404, detail="Complaint not found.")
    return _serialize_complaint(db, c)


@app.post("/api/complaints", status_code=201)
def create_complaint(payload: CreateComplaintRequest, db: Session = Depends(get_db)):
    depts = db.query(Department).all()
    dept = None
    if payload.departmentId:
        dept = next((d for d in depts if d.id == payload.departmentId), None)
    if not dept:
        dept = next(
            (d for d in depts if payload.category in (d.categories or [])),
            depts[-1] if depts else None,
        )
    if not dept:
        raise HTTPException(status_code=400, detail="No department configured.")

    citizen_id = payload.citizenId or "CIT-101"
    citizen = db.query(User).filter(User.id == citizen_id).first()
    if not citizen:
        raise HTTPException(status_code=404, detail="Citizen not found.")

    cid = _next_complaint_id(db)
    now_iso = _now_iso()
    sla_deadline = (
        datetime.now(timezone.utc) + timedelta(hours=dept.sla_hours)
    ).isoformat().replace("+00:00", "Z")

    complaint = Complaint(
        id=cid,
        citizen_id=citizen.id,
        title=payload.title.strip(),
        description=payload.description.strip(),
        category=payload.category,
        department_id=dept.id,
        assigned_officer_id="OFF-204",
        ward=payload.ward or "Shivajinagar",
        location_address=payload.locationAddress.strip(),
        lat=payload.lat,
        lng=payload.lng,
        photo_url=payload.photoUrl,
        priority=payload.priority,
        status="Submitted",
        created_at=now_iso,
        updated_at=now_iso,
        sla_deadline=sla_deadline,
        reopen_count=0,
        reminder_count=0,
    )
    db.add(complaint)
    db.flush()

    _new_audit_entry(
        db,
        complaint_id=cid,
        previous_status=None,
        new_status="Submitted",
        actor=citizen.name,
        actor_role="citizen",
        details=f"Complaint registered in {dept.name} (SLA: {dept.sla_hours}h).",
        timestamp=now_iso,
    )

    db.add(
        AppNotification(
            id=f"NOTIF-{int(time.time() * 1000)}",
            role="officer",
            complaint_id=cid,
            title=f"New Complaint: {cid}",
            message=f"{complaint.title} ({complaint.ward}) awaits review.",
            timestamp=now_iso,
            read=False,
            severity="info",
        )
    )

    db.commit()
    db.refresh(complaint)
    return _serialize_complaint(db, complaint)


@app.post("/api/complaints/{complaint_id}/transition")
def transition_complaint(
    complaint_id: str, payload: TransitionRequest, db: Session = Depends(get_db)
):
    c = db.query(Complaint).filter(Complaint.id == complaint_id.upper()).first()
    if not c:
        raise HTTPException(status_code=404, detail="Complaint not found.")

    allowed, reason = can_transition(c.status, payload.target, payload.actorRole)
    if not allowed:
        raise HTTPException(status_code=403, detail=reason or "Transition blocked by state machine.")

    prev = c.status
    now_iso = _now_iso()
    c.status = payload.target
    c.updated_at = now_iso

    _new_audit_entry(
        db,
        complaint_id=c.id,
        previous_status=prev,
        new_status=payload.target,
        actor=payload.actor,
        actor_role=payload.actorRole,
        details=payload.details or f'Status updated to "{payload.target}".',
        timestamp=now_iso,
    )

    db.commit()
    return _serialize_complaint(db, c)


@app.post("/api/complaints/{complaint_id}/remarks")
def add_internal_remark(
    complaint_id: str, payload: InternalRemarkRequest, db: Session = Depends(get_db)
):
    c = db.query(Complaint).filter(Complaint.id == complaint_id.upper()).first()
    if not c:
        raise HTTPException(status_code=404, detail="Complaint not found.")

    now_iso = _now_iso()
    db.add(
        InternalRemark(
            id=f"RM-{int(time.time() * 1000)}",
            complaint_id=c.id,
            actor=payload.actor,
            text=payload.text.strip(),
            timestamp=now_iso,
        )
    )
    c.updated_at = now_iso
    db.commit()
    return _serialize_complaint(db, c)


@app.post("/api/complaints/{complaint_id}/evidence")
def submit_evidence(
    complaint_id: str, payload: SubmitEvidenceRequest, db: Session = Depends(get_db)
):
    c = db.query(Complaint).filter(Complaint.id == complaint_id.upper()).first()
    if not c:
        raise HTTPException(status_code=404, detail="Complaint not found.")

    allowed, reason = can_transition(c.status, "Evidence Submitted", "officer")
    if not allowed:
        raise HTTPException(status_code=403, detail=reason or "Cannot submit evidence from current status.")

    gate_ok, gate_reason = can_transition(
        "Evidence Submitted", "Awaiting Citizen Verification", "system"
    )
    if not gate_ok:
        raise HTTPException(status_code=409, detail=gate_reason)

    officer_id = payload.officerId or "OFF-204"
    officer = db.query(User).filter(User.id == officer_id).first()
    officer_name = officer.name if officer else "Officer"

    # Server-side CES computation
    ces = calculate_ces(
        before_photo_url=payload.beforePhotoUrl,
        after_photo_url=payload.afterPhotoUrl,
        remarks=payload.remarks,
        supporting_doc_name=payload.supportingDocName,
        gps_distance_meters=payload.gpsDistanceMeters,
        metadata_timestamp_valid=payload.metadataTimestampValid,
        completed_at=payload.completedAt,
        complaint_created_at=c.created_at,
        image_hamming_distance=payload.imageHammingDistance,
        image_similarity_percent=payload.imageSimilarityPercent,
    )

    now_iso = _now_iso()
    db.add(
        Evidence(
            id=f"EV-{int(time.time() * 1000)}",
            complaint_id=c.id,
            officer_id=officer_id,
            action_taken=payload.actionTaken,
            remarks=payload.remarks,
            before_photo_url=payload.beforePhotoUrl,
            after_photo_url=payload.afterPhotoUrl,
            supporting_doc_name=payload.supportingDocName,
            completed_at=payload.completedAt,
            submitted_at=now_iso,
            gps_distance_meters=payload.gpsDistanceMeters,
            metadata_timestamp_valid=payload.metadataTimestampValid,
            ces_score=ces["score"],
            ces_band=ces["band"],
            ces_checks=ces["checks"],
            ces_flags=ces["flags"],
        )
    )

    prev = c.status
    c.status = "Awaiting Citizen Verification"
    c.updated_at = now_iso
    if not c.claimed_closure_at:
        c.claimed_closure_at = now_iso

    _new_audit_entry(
        db,
        complaint_id=c.id,
        previous_status=prev,
        new_status="Evidence Submitted",
        actor=officer_name,
        actor_role="officer",
        details=f"Submitted resolution proof ({payload.actionTaken}). CES: {ces['score']}/100 ({ces['band']}).",
        timestamp=now_iso,
        suffix="-a",
    )
    _new_audit_entry(
        db,
        complaint_id=c.id,
        previous_status="Evidence Submitted",
        new_status="Awaiting Citizen Verification",
        actor="SATYAPAN State Machine",
        actor_role="system",
        details="Truth Gap updated (+1 claimed, 0 verified). Awaiting explicit citizen confirmation.",
        timestamp=now_iso,
        suffix="-b",
    )

    db.add(
        AppNotification(
            id=f"NOTIF-{int(time.time() * 1000)}",
            role="citizen",
            complaint_id=c.id,
            title=f"Verify Resolution: {c.id}",
            message=f"Evidence uploaded (CES {ces['score']}/100). Please confirm or dispute the fix.",
            timestamp=now_iso,
            read=False,
            severity="danger" if ces["band"] == "Low" else "warning",
        )
    )

    db.commit()
    return {"cesScore": ces["score"], "complaint": _serialize_complaint(db, c)}


@app.post("/api/complaints/{complaint_id}/verify")
def verify_resolution(
    complaint_id: str, payload: VerifyResolutionRequest, db: Session = Depends(get_db)
):
    c = db.query(Complaint).filter(Complaint.id == complaint_id.upper()).first()
    if not c:
        raise HTTPException(status_code=404, detail="Complaint not found.")

    target = "Resolved After Re-verification" if (c.reopen_count or 0) > 0 else "Citizen Verified"
    allowed, reason = can_transition(c.status, target, "citizen")
    if not allowed:
        raise HTTPException(status_code=403, detail=reason)

    citizen_id = payload.citizenId or "CIT-101"
    citizen = db.query(User).filter(User.id == citizen_id).first()
    citizen_name = citizen.name if citizen else "Citizen"

    now_iso = _now_iso()
    prev = c.status
    c.status = target
    c.updated_at = now_iso
    c.verified_at = now_iso

    db.add(
        Verification(
            id=f"VR-{int(time.time() * 1000)}",
            complaint_id=c.id,
            citizen_id=citizen_id,
            decision="Confirmed",
            remarks=payload.remarks.strip() or "Citizen confirmed the issue has been resolved.",
            timestamp=now_iso,
        )
    )

    _new_audit_entry(
        db,
        complaint_id=c.id,
        previous_status=prev,
        new_status=target,
        actor=citizen_name,
        actor_role="citizen",
        details="Citizen verified resolution. Public transparency dashboard updated.",
        timestamp=now_iso,
    )

    db.add(
        AppNotification(
            id=f"NOTIF-{int(time.time() * 1000)}",
            role="officer",
            complaint_id=c.id,
            title=f"Verified Closure: {c.id}",
            message="Citizen confirmed the resolution. Truth Gap decreased by 1.",
            timestamp=now_iso,
            read=False,
            severity="success",
        )
    )

    db.commit()
    return _serialize_complaint(db, c)


@app.post("/api/complaints/{complaint_id}/dispute")
def dispute_resolution(
    complaint_id: str, payload: DisputeResolutionRequest, db: Session = Depends(get_db)
):
    c = db.query(Complaint).filter(Complaint.id == complaint_id.upper()).first()
    if not c:
        raise HTTPException(status_code=404, detail="Complaint not found.")

    new_reopen_count = (c.reopen_count or 0) + 1
    should_escalate = new_reopen_count >= 2
    next_status = "Escalated" if should_escalate else "Disputed / Reopened"

    allowed, reason = can_transition(c.status, next_status, "citizen")
    if not allowed:
        raise HTTPException(status_code=403, detail=reason)

    citizen_id = payload.citizenId or "CIT-101"
    citizen = db.query(User).filter(User.id == citizen_id).first()
    citizen_name = citizen.name if citizen else "Citizen"

    now_iso = _now_iso()
    prev = c.status
    c.status = next_status
    c.updated_at = now_iso
    c.verified_at = None
    c.reopen_count = new_reopen_count

    db.add(
        Verification(
            id=f"VR-{int(time.time() * 1000)}",
            complaint_id=c.id,
            citizen_id=citizen_id,
            decision="Disputed",
            dispute_reason=payload.reason,
            remarks=payload.remarks.strip() or payload.reason,
            supporting_photo_url=payload.supportingPhotoUrl,
            timestamp=now_iso,
        )
    )

    _new_audit_entry(
        db,
        complaint_id=c.id,
        previous_status=prev,
        new_status=next_status,
        actor=citizen_name,
        actor_role="citizen",
        details=(
            f"Repeat dispute ({payload.reason}) auto-escalated. Remains UNVERIFIED."
            if should_escalate
            else f'Citizen disputed closure: "{payload.reason}". Kept UNVERIFIED in Truth Gap.'
        ),
        timestamp=now_iso,
    )

    db.add(
        AppNotification(
            id=f"NOTIF-{int(time.time() * 1000)}",
            role="officer",
            complaint_id=c.id,
            title=f"ESCALATED Dispute: {c.id}" if should_escalate else f"Resolution Disputed: {c.id}",
            message=f"{payload.reason}. Complaint remains UNVERIFIED until resolved and re-confirmed.",
            timestamp=now_iso,
            read=False,
            severity="danger",
        )
    )

    db.commit()
    return _serialize_complaint(db, c)


@app.get("/api/complaints/{complaint_id}/audit/verify")
def verify_complaint_audit(complaint_id: str, db: Session = Depends(get_db)):
    c = db.query(Complaint).filter(Complaint.id == complaint_id.upper()).first()
    if not c:
        raise HTTPException(status_code=404, detail="Complaint not found.")
    logs = (
        db.query(AuditLog)
        .filter(AuditLog.complaint_id == c.id)
        .order_by(text("rowid ASC"))
        .all()
    )
    return verify_audit_chain(logs)


@app.get("/api/public/ledger")
def public_ledger(db: Session = Depends(get_db)):
    """
    Server-side PII-stripped public ledger.
    Citizen names, mobile numbers, emails, and exact street addresses are NEVER returned.
    """
    rows = db.query(Complaint).order_by(Complaint.created_at.desc()).all()
    out: List[Dict[str, Any]] = []
    for c in rows:
        dept = db.query(Department).filter(Department.id == c.department_id).first()
        latest_ev = (
            db.query(Evidence)
            .filter(Evidence.complaint_id == c.id)
            .order_by(Evidence.submitted_at.desc())
            .first()
        )
        out.append(
            {
                "id": c.id,
                "category": c.category,
                "departmentId": c.department_id,
                "departmentName": dept.name if dept else c.department_id,
                "ward": c.ward,
                "lat": round(c.lat, 3),
                "lng": round(c.lng, 3),
                "status": c.status,
                "priority": c.priority,
                "createdAt": c.created_at,
                "claimedClosureAt": c.claimed_closure_at,
                "verifiedAt": c.verified_at,
                "reopenCount": c.reopen_count or 0,
                "cesScore": latest_ev.ces_score if latest_ev else None,
                "isVerified": is_verified_status(c.status),
                "isClaimed": bool(c.claimed_closure_at) or is_claimed_closed_status(c.status),
            }
        )
    return out


@app.get("/api/public/metrics")
def public_metrics(db: Session = Depends(get_db)):
    rows = db.query(Complaint).all()
    total = len(rows)
    verified = sum(1 for c in rows if is_verified_status(c.status))
    awaiting = sum(
        1 for c in rows if c.status in {"Awaiting Citizen Verification", "Evidence Submitted"}
    )
    disputed = sum(1 for c in rows if c.status == "Disputed / Reopened")
    escalated = sum(1 for c in rows if c.status == "Escalated")
    claimed = sum(
        1 for c in rows if c.claimed_closure_at or is_claimed_closed_status(c.status)
    )
    truth_gap = max(0, claimed - verified)
    return {
        "total": total,
        "officerClaimedClosures": claimed,
        "citizenVerifiedClosures": verified,
        "awaitingVerification": awaiting,
        "disputedClosures": disputed,
        "escalated": escalated,
        "truthGap": truth_gap,
        "verifiedClosureRate": round((verified / claimed) * 100) if claimed > 0 else 0,
    }


@app.get("/api/notifications")
def list_notifications(db: Session = Depends(get_db)):
    rows = db.query(AppNotification).order_by(AppNotification.timestamp.desc()).all()
    return [
        {
            "id": n.id,
            "role": n.role,
            "complaintId": n.complaint_id,
            "title": n.title,
            "message": n.message,
            "timestamp": n.timestamp,
            "read": bool(n.read),
            "severity": n.severity,
        }
        for n in rows
    ]


@app.post("/api/notifications/read")
def mark_notifications_read(payload: MarkNotificationsReadRequest, db: Session = Depends(get_db)):
    db.query(AppNotification).filter(AppNotification.role == payload.role).update({"read": True})
    db.commit()
    return {"ok": True}


@app.post("/api/demo/reset")
def reset_demo_data(db: Session = Depends(get_db)):
    seed_database(db, force=True)
    return {"ok": True}
