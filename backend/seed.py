"""
Idempotent seed data for the SATYAPAN SQLite backend.
Matches the frontend demo cases (including GRV-2041) with SHA-256 hash-chained audit logs.
"""

from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session

from audit import GENESIS_HASH, compute_entry_hash
from ces import calculate_ces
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


def _hrs_ago(hours: float) -> str:
    return (datetime.now(timezone.utc) - timedelta(hours=hours)).isoformat().replace("+00:00", "Z")


def _hrs_from_now(hours: float) -> str:
    return (datetime.now(timezone.utc) + timedelta(hours=hours)).isoformat().replace("+00:00", "Z")


DEPARTMENTS_DATA = [
    {
        "id": "DEPT-ROADS",
        "name": "Municipal Roads & Highways",
        "short_name": "Roads & Potholes",
        "sla_hours": 72,
        "head_title": "Executive Engineer – Roads",
        "categories": ["Roads and potholes"],
    },
    {
        "id": "DEPT-WATER",
        "name": "Water Supply & Distribution",
        "short_name": "Water Supply",
        "sla_hours": 48,
        "head_title": "Chief Engineer – Water Works",
        "categories": ["Water supply"],
    },
    {
        "id": "DEPT-SANITATION",
        "name": "Solid Waste & Sanitation",
        "short_name": "Sanitation",
        "sla_hours": 24,
        "head_title": "Chief Sanitary Inspector",
        "categories": ["Garbage and sanitation"],
    },
    {
        "id": "DEPT-LIGHT",
        "name": "Electrical & Streetlights",
        "short_name": "Streetlights",
        "sla_hours": 36,
        "head_title": "Electrical Superintendent",
        "categories": ["Streetlights"],
    },
    {
        "id": "DEPT-DRAIN",
        "name": "Stormwater & Drainage",
        "short_name": "Drainage",
        "sla_hours": 48,
        "head_title": "Deputy Engineer – Drainage",
        "categories": ["Drainage"],
    },
    {
        "id": "DEPT-INFRA",
        "name": "Civic Infrastructure & Works",
        "short_name": "Public Infra",
        "sla_hours": 96,
        "head_title": "Junior Engineer – Works",
        "categories": ["Public infrastructure", "Other"],
    },
]


def _append_chained_log(
    db: Session,
    *,
    log_id: str,
    complaint_id: str,
    previous_status: str | None,
    new_status: str,
    actor: str,
    actor_role: str,
    timestamp: str,
    details: str,
    prev_hash: str,
) -> str:
    entry_hash = compute_entry_hash(
        log_id=log_id,
        complaint_id=complaint_id,
        previous_status=previous_status,
        new_status=new_status,
        actor=actor,
        actor_role=actor_role,
        timestamp=timestamp,
        details=details,
        previous_hash=prev_hash,
    )
    db.add(
        AuditLog(
            id=log_id,
            complaint_id=complaint_id,
            previous_status=previous_status,
            new_status=new_status,
            actor=actor,
            actor_role=actor_role,
            timestamp=timestamp,
            details=details,
            previous_hash=prev_hash,
            entry_hash=entry_hash,
        )
    )
    return entry_hash


def seed_database(db: Session, *, force: bool = False) -> None:
    if not force and db.query(Department).count() > 0:
        return

    if force:
        for model in (
            AppNotification,
            InternalRemark,
            AuditLog,
            Verification,
            Evidence,
            Complaint,
            Department,
            User,
        ):
            db.query(model).delete()
        db.commit()

    # Users
    users = [
        User(
            id="CIT-101",
            name="Ananya Sharma",
            email="ananya.sharma@example.in",
            mobile="+91 98230 45120",
            role="citizen",
        ),
        User(
            id="OFF-204",
            name="Rajesh Kulkarni",
            email="r.kulkarni@municipal.gov.in",
            mobile="+91 98221 77410",
            role="officer",
            department_id="DEPT-ROADS",
            officer_code="PMC-RD-204",
            designation="Assistant Executive Engineer (Roads)",
        ),
    ]
    db.add_all(users)

    # Departments
    for d in DEPARTMENTS_DATA:
        db.add(Department(**d))
    db.flush()

    # Representative complaints covering every status in the lifecycle
    samples = [
        {
            "id": "GRV-2041",
            "title": "Deep pothole near Fergusson College Gate",
            "description": "Large pothole across the left lane causing two-wheeler skids during peak hours.",
            "category": "Roads and potholes",
            "dept": "DEPT-ROADS",
            "ward": "Shivajinagar",
            "address": "FC Road, Near Gate 2, Shivajinagar",
            "lat": 18.5226,
            "lng": 73.8412,
            "before": "/images/pothole-before.jpg",
            "after": "/images/pothole-after.jpg",
            "priority": "High",
            "status": "Awaiting Citizen Verification",
            "created_ago": 52,
            "sla_offset": 20,
            "claimed_ago": 6,
            "verified_ago": None,
            "reopen": 0,
            "evidence": {
                "action": "Pothole filled and hot-mix asphalt compacted",
                "remarks": "Excavated loose edges, applied tack coat, filled with hot-mix bitumen and rolled flush with road level.",
                "doc": "WorkOrder_GRV-2041.pdf",
                "gps": 14.0,
                "ts_ok": True,
            },
        },
        {
            "id": "GRV-2040",
            "title": "Streetlight out on Law College Road lane",
            "description": "Pole #14 LED fixture has been dark for 4 nights near the bus stop.",
            "category": "Streetlights",
            "dept": "DEPT-LIGHT",
            "ward": "Erandwane",
            "address": "Law College Road, Bus Stop 3, Erandwane",
            "lat": 18.5162,
            "lng": 73.8294,
            "before": "/images/streetlight-before.svg",
            "after": "/images/streetlight-after.svg",
            "priority": "Medium",
            "status": "Citizen Verified",
            "created_ago": 96,
            "sla_offset": -24,
            "claimed_ago": 62,
            "verified_ago": 54,
            "reopen": 0,
            "evidence": {
                "action": "Damaged LED fixture replaced and tested",
                "remarks": "Replaced faulty driver and installed new 90W LED luminaire; verified illumination after dusk.",
                "doc": "WorkOrder_GRV-2040.pdf",
                "gps": 11.0,
                "ts_ok": True,
            },
        },
        {
            "id": "GRV-2039",
            "title": "Overflowing garbage bin behind Deccan market",
            "description": "Uncollected wet waste overflowing onto the footpath for 3 days.",
            "category": "Garbage and sanitation",
            "dept": "DEPT-SANITATION",
            "ward": "Deccan Gymkhana",
            "address": "Rear Lane, Deccan Vegetable Market",
            "lat": 18.5155,
            "lng": 73.8419,
            "before": "/images/garbage-before.svg",
            "after": "/images/suspicious-after.svg",
            "priority": "High",
            "status": "Disputed / Reopened",
            "created_ago": 74,
            "sla_offset": -50,
            "claimed_ago": 30,
            "verified_ago": None,
            "reopen": 1,
            "evidence": {
                "action": "Garbage cleared, swept, and disinfected",
                "remarks": "Cleared.",
                "doc": None,
                "gps": 1480.0,
                "ts_ok": False,
            },
        },
        {
            "id": "GRV-2038",
            "title": "Water pipeline leak near Kothrud depot",
            "description": "Continuous clean water leakage pooling along the service road.",
            "category": "Water supply",
            "dept": "DEPT-WATER",
            "ward": "Kothrud",
            "address": "Paud Road, Near PMT Bus Depot, Kothrud",
            "lat": 18.5074,
            "lng": 73.8077,
            "before": "/images/water-before.svg",
            "after": "/images/water-after.svg",
            "priority": "Critical",
            "status": "In Progress",
            "created_ago": 60,
            "sla_offset": -12,
            "claimed_ago": None,
            "verified_ago": None,
            "reopen": 0,
            "evidence": None,
        },
        {
            "id": "GRV-2037",
            "title": "Blocked storm drain outside Baner school",
            "description": "Silt and plastic debris blocking the stormwater grate ahead of rains.",
            "category": "Drainage",
            "dept": "DEPT-DRAIN",
            "ward": "Baner",
            "address": "Baner Main Road, Opposite Primary School",
            "lat": 18.5590,
            "lng": 73.7868,
            "before": "/images/drain-before.svg",
            "after": "/images/drain-after.svg",
            "priority": "High",
            "status": "Awaiting Citizen Verification",
            "created_ago": 44,
            "sla_offset": 4,
            "claimed_ago": 8,
            "verified_ago": None,
            "reopen": 0,
            "evidence": {
                "action": "Storm drain desilted and grate cleared",
                "remarks": "Removed silt and plastic waste from chamber, flushed channel, and secured iron grate.",
                "doc": "DrainLog_GRV-2037.pdf",
                "gps": 28.0,
                "ts_ok": True,
            },
        },
        {
            "id": "GRV-2036",
            "title": "Broken pedestrian railing at JM Road crossing",
            "description": "Rusted handrail detached along the divider near the zebra crossing.",
            "category": "Public infrastructure",
            "dept": "DEPT-INFRA",
            "ward": "Shivajinagar",
            "address": "JM Road, Balgandharva Crossing",
            "lat": 18.5214,
            "lng": 73.8482,
            "before": "/images/infra-before.svg",
            "after": "/images/infra-after.svg",
            "priority": "Medium",
            "status": "Submitted",
            "created_ago": 10,
            "sla_offset": 86,
            "claimed_ago": None,
            "verified_ago": None,
            "reopen": 0,
            "evidence": None,
        },
        {
            "id": "GRV-2035",
            "title": "Recurrent pothole patch at Wakad underpass",
            "description": "Previous patch washed out within a week; exposed sharp gravel.",
            "category": "Roads and potholes",
            "dept": "DEPT-ROADS",
            "ward": "Wakad",
            "address": "Wakad-Hinjewadi Underpass, West Entry",
            "lat": 18.5987,
            "lng": 73.7611,
            "before": "/images/pothole-before.jpg",
            "after": "/images/pothole-after.jpg",
            "priority": "Critical",
            "status": "Escalated",
            "created_ago": 120,
            "sla_offset": -48,
            "claimed_ago": 50,
            "verified_ago": None,
            "reopen": 2,
            "evidence": {
                "action": "Pothole filled and hot-mix asphalt compacted",
                "remarks": "Temporary cold patch applied pending drainage diversion.",
                "doc": None,
                "gps": 260.0,
                "ts_ok": True,
            },
        },
    ]

    for s in samples:
        created_at = _hrs_ago(s["created_ago"])
        claimed_at = _hrs_ago(s["claimed_ago"]) if s["claimed_ago"] is not None else None
        verified_at = _hrs_ago(s["verified_ago"]) if s["verified_ago"] is not None else None
        updated_at = verified_at or claimed_at or created_at

        db.add(
            Complaint(
                id=s["id"],
                citizen_id="CIT-101",
                title=s["title"],
                description=s["description"],
                category=s["category"],
                department_id=s["dept"],
                assigned_officer_id="OFF-204",
                ward=s["ward"],
                location_address=s["address"],
                lat=s["lat"],
                lng=s["lng"],
                photo_url=s["before"],
                priority=s["priority"],
                status=s["status"],
                created_at=created_at,
                updated_at=updated_at,
                sla_deadline=(
                    _hrs_ago(-s["sla_offset"])
                    if s["sla_offset"] < 0
                    else _hrs_from_now(s["sla_offset"])
                ),
                reopen_count=s["reopen"],
                reminder_count=0,
                claimed_closure_at=claimed_at,
                verified_at=verified_at,
            )
        )
        db.flush()

        prev = GENESIS_HASH
        prev = _append_chained_log(
            db,
            log_id=f"AL-{s['id']}-1",
            complaint_id=s["id"],
            previous_status=None,
            new_status="Submitted",
            actor="Ananya Sharma",
            actor_role="citizen",
            timestamp=created_at,
            details=f"Complaint registered in {s['dept']}.",
            prev_hash=prev,
        )

        if s["evidence"]:
            ev = s["evidence"]
            ces = calculate_ces(
                before_photo_url=s["before"],
                after_photo_url=s["after"],
                remarks=ev["remarks"],
                supporting_doc_name=ev["doc"],
                gps_distance_meters=ev["gps"],
                metadata_timestamp_valid=ev["ts_ok"],
                completed_at=claimed_at or updated_at,
                complaint_created_at=created_at,
            )
            db.add(
                Evidence(
                    id=f"EV-{s['id']}",
                    complaint_id=s["id"],
                    officer_id="OFF-204",
                    action_taken=ev["action"],
                    remarks=ev["remarks"],
                    before_photo_url=s["before"],
                    after_photo_url=s["after"],
                    supporting_doc_name=ev["doc"],
                    completed_at=claimed_at or updated_at,
                    submitted_at=claimed_at or updated_at,
                    gps_distance_meters=ev["gps"],
                    metadata_timestamp_valid=ev["ts_ok"],
                    ces_score=ces["score"],
                    ces_band=ces["band"],
                    ces_checks=ces["checks"],
                    ces_flags=ces["flags"],
                )
            )
            prev = _append_chained_log(
                db,
                log_id=f"AL-{s['id']}-2",
                complaint_id=s["id"],
                previous_status="In Progress",
                new_status="Awaiting Citizen Verification",
                actor="Rajesh Kulkarni",
                actor_role="officer",
                timestamp=claimed_at or updated_at,
                details=f"Submitted evidence ({ev['action']}). CES: {ces['score']}/100 ({ces['band']}).",
                prev_hash=prev,
            )

        if verified_at:
            db.add(
                Verification(
                    id=f"VR-{s['id']}-1",
                    complaint_id=s["id"],
                    citizen_id="CIT-101",
                    decision="Confirmed",
                    remarks="Inspected and confirmed working properly.",
                    timestamp=verified_at,
                )
            )
            _append_chained_log(
                db,
                log_id=f"AL-{s['id']}-3",
                complaint_id=s["id"],
                previous_status="Awaiting Citizen Verification",
                new_status="Citizen Verified",
                actor="Ananya Sharma",
                actor_role="citizen",
                timestamp=verified_at,
                details="Citizen verified resolution.",
                prev_hash=prev,
            )
        elif s["status"] == "Disputed / Reopened":
            db.add(
                Verification(
                    id=f"VR-{s['id']}-1",
                    complaint_id=s["id"],
                    citizen_id="CIT-101",
                    decision="Disputed",
                    dispute_reason="Wrong location shown in evidence photo",
                    remarks="Submitted photo does not match Deccan Market rear lane.",
                    timestamp=updated_at,
                )
            )
            _append_chained_log(
                db,
                log_id=f"AL-{s['id']}-3",
                complaint_id=s["id"],
                previous_status="Awaiting Citizen Verification",
                new_status="Disputed / Reopened",
                actor="Ananya Sharma",
                actor_role="citizen",
                timestamp=updated_at,
                details="Citizen disputed closure; remains UNVERIFIED.",
                prev_hash=prev,
            )
        elif s["status"] == "Escalated":
            _append_chained_log(
                db,
                log_id=f"AL-{s['id']}-3",
                complaint_id=s["id"],
                previous_status="Disputed / Reopened",
                new_status="Escalated",
                actor="SATYAPAN State Machine",
                actor_role="system",
                timestamp=updated_at,
                details="Repeat dispute auto-escalated to supervisory authority.",
                prev_hash=prev,
            )

    db.add_all(
        [
            AppNotification(
                id="NOTIF-1",
                role="citizen",
                complaint_id="GRV-2041",
                title="Verify Resolution: GRV-2041",
                message="Repair evidence uploaded for Fergusson College Gate pothole.",
                timestamp=_hrs_ago(6),
                read=False,
                severity="warning",
            ),
            AppNotification(
                id="NOTIF-2",
                role="officer",
                complaint_id="GRV-2039",
                title="Resolution Disputed: GRV-2039",
                message="Citizen flagged wrong location in evidence photo.",
                timestamp=_hrs_ago(24),
                read=False,
                severity="danger",
            ),
        ]
    )

    db.commit()
