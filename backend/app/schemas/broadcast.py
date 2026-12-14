from typing import Optional, List, Dict, Any, Union
from datetime import datetime
import uuid
from pydantic import BaseModel, ConfigDict

class RecipientSample(BaseModel):
    id: str
    name: str
    email: str
    role: str
    department_name: Optional[str] = None
    programme_name: Optional[str] = None
    year: Optional[int] = None
    section: Optional[str] = None
    group: Optional[str] = None

class AudienceDemographicBreakdown(BaseModel):
    total_eligible: int
    by_role: Dict[str, int]
    by_department: Dict[str, int]
    sample_recipients: List[RecipientSample]

class DispatchSchedule(BaseModel):
    mode: str  # "IMMEDIATE" or "SCHEDULED"
    recommended_time: Optional[str] = None
    reason: str

class BroadcastPreviewRequest(BaseModel):
    notice_id: str
    target_filter: Optional[Dict[str, Any]] = None
    channels: Optional[List[str]] = None
    email_tone: Optional[str] = None

class BroadcastPreviewResponse(BaseModel):
    notice_id: str
    notice_title: str
    notice_urgency: str
    target_audience_summary: str
    estimated_recipient_count: int
    demographic_breakdown: AudienceDemographicBreakdown
    recommended_channels: List[str]
    dispatch_schedule: DispatchSchedule
    channel_previews: Dict[str, Any]

class BroadcastExecuteRequest(BaseModel):
    notice_id: str
    target_filter: Optional[Dict[str, Any]] = None
    channels: List[str]
    custom_content: Optional[Dict[str, Any]] = None
    scheduled_at: Optional[datetime] = None
    attachments: Optional[List[Dict[str, Any]]] = None

class BroadcastRecipientLogResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: Union[uuid.UUID, str]
    recipient_email: str
    recipient_name: str
    recipient_role: str
    channel: str
    status: str
    provider_message_id: Optional[str] = None
    error_message: Optional[str] = None
    sent_at: Optional[datetime] = None
    delivered_at: Optional[datetime] = None
    opened_at: Optional[datetime] = None

class BroadcastJobResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: Union[uuid.UUID, str]
    tenant_id: str
    notice_id: Union[uuid.UUID, str]
    notice_title: Optional[str] = None
    channels: List[str]
    status: str
    provider_used: Optional[str] = None
    total_recipients: int
    delivered_count: int
    opened_count: int
    bounced_count: int = 0
    failed_count: int
    scheduled_at: Optional[datetime] = None
    created_at: datetime

class BroadcastJobDetailResponse(BroadcastJobResponse):
    target_filter: Dict[str, Any]
    rendered_content: Dict[str, Any]
    recipients_sample: Optional[List[BroadcastRecipientLogResponse]] = None

class BroadcastAnalyticsResponse(BaseModel):
    total_jobs: int
    total_messages_dispatched: int
    total_messages_delivered: int
    total_messages_opened: int
    overall_delivery_rate: float
    overall_open_rate: float
    channel_breakdown: Dict[str, int]
    status_breakdown: Dict[str, int]

# New Smart Audience & AI Email Schemas

class AudienceQueryRequest(BaseModel):
    natural_language_prompt: Optional[str] = None
    departments: Optional[List[str]] = None
    department_codes: Optional[List[str]] = None
    programmes: Optional[List[str]] = None
    programme_codes: Optional[List[str]] = None
    specializations: Optional[List[str]] = None
    specialization_codes: Optional[List[str]] = None
    years: Optional[List[int]] = None
    semesters: Optional[List[int]] = None
    batches: Optional[List[str]] = None
    sections: Optional[List[str]] = None
    groups: Optional[List[str]] = None
    courses: Optional[List[str]] = None
    course_codes: Optional[List[str]] = None
    roles: Optional[List[str]] = None
    enrollment_statuses: Optional[List[str]] = None
    or_rules: Optional[List[Dict[str, Any]]] = None

class AudienceResolutionResponse(BaseModel):
    recipient_count: int
    criteria_summary: str
    is_broad_audience: bool
    is_entire_institution: bool
    warning: Optional[str] = None
    sample_recipients: List[RecipientSample]
    parsed_filter: Dict[str, Any]

class SaveAudienceSegmentRequest(BaseModel):
    name: str
    description: Optional[str] = None
    filter_rules: Dict[str, Any]

class AudienceSegmentResponse(BaseModel):
    id: Union[uuid.UUID, str]
    name: str
    description: Optional[str] = None
    filter_rules: Dict[str, Any]
    is_system_preset: bool
    created_at: datetime

class AIEmailGenerateRequest(BaseModel):
    notice_id: Optional[str] = None
    title: Optional[str] = None
    content: Optional[str] = None
    urgency: Optional[str] = "MEDIUM"
    category: Optional[str] = "ACADEMIC"
    tone: Optional[str] = "Academic"
    course_name: Optional[str] = None
    event_date: Optional[str] = None
    deadline_date: Optional[str] = None
    venue: Optional[str] = None

class AIEmailGenerateResponse(BaseModel):
    subject: str
    html: str
    text: str

class SendTestEmailRequest(BaseModel):
    notice_id: str
    custom_content: Optional[Dict[str, Any]] = None

class RecommendAudienceResponse(BaseModel):
    recommended_filter: Dict[str, Any]
    confidence: str
    reason: str

class AcademicMetaResponse(BaseModel):
    departments: List[Dict[str, Any]]
    programmes: List[Dict[str, Any]]
    specializations: List[Dict[str, Any]]
    courses: List[Dict[str, Any]]
    groups: List[str]
    sections: List[str]
    batches: List[str]
