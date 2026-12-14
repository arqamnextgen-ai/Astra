from typing import Optional, List, Union, Dict
from datetime import datetime
import uuid
from pydantic import BaseModel, ConfigDict

class ComplaintCommentCreate(BaseModel):
    message: str
    is_internal: bool = False

class ComplaintCommentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: Union[uuid.UUID, str]
    complaint_id: Union[uuid.UUID, str]
    author_id: Optional[Union[uuid.UUID, str]] = None
    author_name: str
    author_role: str
    message: str
    is_internal: bool = False
    created_at: datetime

class ComplaintCreate(BaseModel):
    category: str
    location: str
    title: str
    description: str
    department_id: Optional[str] = None
    priority: Optional[str] = "MEDIUM"
    is_anonymous: Optional[bool] = False
    incident_type: Optional[str] = "GENERAL_GRIEVANCE"  # ANTI_RAGGING, HARASSMENT, ETHICAL_VIOLATION, GENERAL_GRIEVANCE

class ComplaintUpdate(BaseModel):
    status: Optional[str] = None
    priority: Optional[str] = None
    assigned_to: Optional[Union[uuid.UUID, str]] = None
    resolution_notes: Optional[str] = None

class ComplaintFeedbackCreate(BaseModel):
    rating: int  # 1-5
    notes: Optional[str] = None

class WhistleblowerTrackResponse(BaseModel):
    tracking_code: str
    incident_type: str
    category: str
    location: str
    title: str
    description: str
    status: str
    priority: str
    resolution_notes: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    comments: List[ComplaintCommentResponse] = []

class ComplaintResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: Union[uuid.UUID, str]
    tenant_id: str
    student_id: Union[uuid.UUID, str]
    student_name: Optional[str] = None
    department_id: Optional[str] = None
    department_name: Optional[str] = None
    category: str
    location: str
    title: str
    description: str
    status: str
    priority: str
    is_anonymous: bool = False
    tracking_code: Optional[str] = None
    incident_type: str = "GENERAL_GRIEVANCE"
    assigned_to: Optional[Union[uuid.UUID, str]] = None
    assignee_name: Optional[str] = None
    resolution_notes: Optional[str] = None
    sla_hours: int = 48
    sla_deadline: Optional[datetime] = None
    sla_breached: bool = False
    feedback_rating: Optional[int] = None
    feedback_notes: Optional[str] = None
    comments: List[ComplaintCommentResponse] = []
    created_at: datetime
    resolved_at: Optional[datetime] = None

class ComplaintAnalyticsResponse(BaseModel):
    tenant_id: str
    total_tickets: int
    open_tickets: int
    in_progress_tickets: int
    resolved_tickets: int
    closed_tickets: int
    sla_breached_count: int
    sla_compliance_rate: float
    category_distribution: Dict[str, int]
    priority_distribution: Dict[str, int]
