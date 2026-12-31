from sqlalchemy import JSON, Boolean, Column, Float, ForeignKey, Integer, String, Text
from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False, index=True)
    mobile = Column(String, nullable=False)
    role = Column(String, nullable=False)
    password_hash = Column(String, nullable=True)
    department_id = Column(String, nullable=True)
    officer_code = Column(String, nullable=True)
    designation = Column(String, nullable=True)


class Department(Base):
    __tablename__ = "departments"

    id = Column(String, primary_key=True)
    name = Column(String, nullable=False)
    short_name = Column(String, nullable=False)
    sla_hours = Column(Integer, nullable=False)
    head_title = Column(String, nullable=False)
    categories = Column(JSON, nullable=False)


class Complaint(Base):
    __tablename__ = "complaints"

    id = Column(String, primary_key=True, index=True)
    citizen_id = Column(String, ForeignKey("users.id"), nullable=False)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    category = Column(String, nullable=False)
    department_id = Column(String, ForeignKey("departments.id"), nullable=False)
    assigned_officer_id = Column(String, ForeignKey("users.id"), nullable=True)
    ward = Column(String, nullable=False)
    location_address = Column(String, nullable=False)
    lat = Column(Float, nullable=False)
    lng = Column(Float, nullable=False)
    photo_url = Column(String, nullable=False)
    priority = Column(String, nullable=False)
    status = Column(String, nullable=False)
    created_at = Column(String, nullable=False)
    updated_at = Column(String, nullable=False)
    sla_deadline = Column(String, nullable=False)
    reopen_count = Column(Integer, default=0)
    reminder_count = Column(Integer, default=0)
    claimed_closure_at = Column(String, nullable=True)
    verified_at = Column(String, nullable=True)


class Evidence(Base):
    __tablename__ = "evidences"

    id = Column(String, primary_key=True)
    complaint_id = Column(String, ForeignKey("complaints.id"), nullable=False, index=True)
    officer_id = Column(String, ForeignKey("users.id"), nullable=False)
    action_taken = Column(Text, nullable=False)
    remarks = Column(Text, nullable=False)
    before_photo_url = Column(String, nullable=False)
    after_photo_url = Column(String, nullable=False)
    supporting_doc_name = Column(String, nullable=True)
    completed_at = Column(String, nullable=False)
    submitted_at = Column(String, nullable=False)
    gps_distance_meters = Column(Float, nullable=False)
    metadata_timestamp_valid = Column(Boolean, default=False)
    ces_score = Column(Integer, nullable=False)
    ces_band = Column(String, nullable=False)
    ces_checks = Column(JSON, nullable=False)
    ces_flags = Column(JSON, nullable=False)


class Verification(Base):
    __tablename__ = "verifications"

    id = Column(String, primary_key=True)
    complaint_id = Column(String, ForeignKey("complaints.id"), nullable=False, index=True)
    citizen_id = Column(String, ForeignKey("users.id"), nullable=False)
    decision = Column(String, nullable=False)
    dispute_reason = Column(String, nullable=True)
    remarks = Column(Text, nullable=False)
    supporting_photo_url = Column(String, nullable=True)
    timestamp = Column(String, nullable=False)


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(String, primary_key=True)
    complaint_id = Column(String, ForeignKey("complaints.id"), nullable=False, index=True)
    previous_status = Column(String, nullable=True)
    new_status = Column(String, nullable=False)
    actor = Column(String, nullable=False)
    actor_role = Column(String, nullable=False)
    timestamp = Column(String, nullable=False)
    details = Column(Text, nullable=False)
    previous_hash = Column(String, nullable=True)
    entry_hash = Column(String, nullable=True)


class InternalRemark(Base):
    __tablename__ = "internal_remarks"

    id = Column(String, primary_key=True)
    complaint_id = Column(String, ForeignKey("complaints.id"), nullable=False, index=True)
    actor = Column(String, nullable=False)
    text = Column(Text, nullable=False)
    timestamp = Column(String, nullable=False)


class AppNotification(Base):
    __tablename__ = "notifications"

    id = Column(String, primary_key=True)
    role = Column(String, nullable=False, index=True)
    complaint_id = Column(String, ForeignKey("complaints.id"), nullable=False)
    title = Column(String, nullable=False)
    message = Column(Text, nullable=False)
    timestamp = Column(String, nullable=False)
    read = Column(Boolean, default=False)
    severity = Column(String, nullable=False)
