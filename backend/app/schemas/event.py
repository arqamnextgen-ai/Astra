from typing import Optional, List, Union, Dict, Any
from datetime import datetime
import uuid
from pydantic import BaseModel, ConfigDict

class EventRegistrationCreate(BaseModel):
    notes: Optional[str] = None

class EventRegistrationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: Union[uuid.UUID, str]
    tenant_id: str
    event_id: Union[uuid.UUID, str]
    user_id: Union[uuid.UUID, str]
    status: str
    qr_pass_code: str
    notes: Optional[str] = None
    checked_in_at: Optional[datetime] = None
    certificate_id: Optional[str] = None
    certificate_issued_at: Optional[datetime] = None
    created_at: datetime

class CheckInRequest(BaseModel):
    qr_pass_code: str
    notes: Optional[str] = "Scanned at venue admission gate"

class CheckInResponse(BaseModel):
    status: str
    event_id: str
    event_title: str
    attendee_name: str
    attendee_email: str
    attendee_institutional_id: Optional[str] = None
    checked_in_at: datetime
    certificate_id: str
    certificate_url: str

class CertificateResponse(BaseModel):
    certificate_id: str
    recipient_name: str
    recipient_email: str
    recipient_institutional_id: Optional[str] = None
    event_title: str
    event_category: str
    event_venue: str
    event_date: str
    tenant_id: str
    tenant_name: str
    issued_at: datetime
    verification_hash: str
    verification_url: str
    qr_code_data: str

class CertificateVerifyResponse(BaseModel):
    is_valid: bool
    certificate_id: str
    recipient_name: str
    event_title: str
    institution: str
    issued_at: str
    verification_hash: str
    status: str

class EventCreate(BaseModel):
    title: str
    description: str
    category: str = "WORKSHOP"
    venue: str
    start_time: datetime
    end_time: datetime
    department_id: Optional[str] = None
    max_capacity: int = 100
    is_registration_open: bool = True
    target_roles: Optional[List[str]] = ["STUDENT", "FACULTY"]

class EventUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    venue: Optional[str] = None
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None
    max_capacity: Optional[int] = None
    is_registration_open: Optional[bool] = None
    status: Optional[str] = None

class EventResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: Union[uuid.UUID, str]
    tenant_id: str
    department_id: Optional[str] = None
    title: str
    description: str
    category: str
    venue: str
    start_time: datetime
    end_time: datetime
    is_registration_open: bool
    max_capacity: int
    registered_count: int
    status: str
    target_roles: List[str] = []
    created_by: Optional[Union[uuid.UUID, str]] = None
    created_at: datetime
    is_user_registered: Optional[bool] = False
    user_qr_pass: Optional[str] = None
    user_registration_status: Optional[str] = None
    certificate_id: Optional[str] = None
    certificate_issued_at: Optional[datetime] = None

class CalendarSummaryItem(BaseModel):
    id: Union[uuid.UUID, str]
    title: str
    category: str
    date: str
    venue: str
    status: str
    urgency_or_priority: str
