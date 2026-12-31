from typing import List, Optional
from pydantic import BaseModel, Field


class CreateComplaintRequest(BaseModel):
    title: str = Field(..., min_length=3, max_length=200)
    category: str
    departmentId: Optional[str] = None
    description: str = Field(..., min_length=3, max_length=4000)
    locationAddress: str = Field(..., min_length=2, max_length=400)
    ward: str = "Shivajinagar"
    lat: float
    lng: float
    photoUrl: str
    priority: str = "Medium"
    citizenId: Optional[str] = None


class TransitionRequest(BaseModel):
    target: str
    actor: str
    actorRole: str  # "citizen" | "officer" | "system"
    details: str = ""


class InternalRemarkRequest(BaseModel):
    actor: str
    text: str = Field(..., min_length=1, max_length=2000)


class SubmitEvidenceRequest(BaseModel):
    officerId: Optional[str] = None
    actionTaken: str
    remarks: str
    beforePhotoUrl: str
    afterPhotoUrl: str
    supportingDocName: Optional[str] = None
    completedAt: str
    gpsDistanceMeters: float = 0.0
    metadataTimestampValid: bool = True
    imageHammingDistance: Optional[int] = None
    imageSimilarityPercent: Optional[int] = None


class VerifyResolutionRequest(BaseModel):
    citizenId: Optional[str] = None
    remarks: str = ""


class DisputeResolutionRequest(BaseModel):
    citizenId: Optional[str] = None
    reason: str
    remarks: str = ""
    supportingPhotoUrl: Optional[str] = None


class MarkNotificationsReadRequest(BaseModel):
    role: str  # "citizen" | "officer"
