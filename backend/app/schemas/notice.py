from typing import Optional, List, Dict, Any, Union
from datetime import datetime
import uuid
from pydantic import BaseModel, ConfigDict

class NoticeCreate(BaseModel):
    title: str
    raw_content: str
    category: Optional[str] = "GENERAL"
    urgency: Optional[str] = "MEDIUM"
    department_id: Optional[str] = None
    target_roles: Optional[List[str]] = ["STUDENT", "FACULTY"]
    target_batches: Optional[List[str]] = []
    event_date: Optional[datetime] = None
    deadline_date: Optional[datetime] = None
    venue: Optional[str] = None

class NoticeAttachmentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: Union[uuid.UUID, str]
    file_name: str
    file_url: str
    file_type: str
    ocr_extracted_text: Optional[str] = None

class NoticeResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: Union[uuid.UUID, str]
    tenant_id: str
    title: str
    raw_content: str
    summary: Optional[str] = None
    category: str
    urgency: str
    status: str
    department_id: Optional[str] = None
    target_roles: List[str]
    target_batches: List[str]
    event_date: Optional[datetime] = None
    deadline_date: Optional[datetime] = None
    venue: Optional[str] = None
    has_conflict: bool
    conflict_notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime
