from typing import Optional, Dict, Any, Union, List
from datetime import datetime
import uuid
from pydantic import BaseModel, ConfigDict

class ConflictAdvisoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: Union[uuid.UUID, str]
    tenant_id: str
    conflict_type: str
    severity: str
    status: str
    title: str
    description: str
    source_entity_type: str
    source_entity_id: str
    source_entity_title: Optional[str] = None
    conflicting_entity_type: Optional[str] = None
    conflicting_entity_id: Optional[str] = None
    conflicting_entity_title: Optional[str] = None
    details: Dict[str, Any] = {}
    resolution_action: Optional[str] = None
    resolution_notes: Optional[str] = None
    resolved_by: Optional[Union[uuid.UUID, str]] = None
    resolved_at: Optional[datetime] = None
    created_at: datetime

class ConflictScanRequest(BaseModel):
    title: str
    raw_content: str
    category: Optional[str] = "GENERAL"
    venue: Optional[str] = None
    event_date: Optional[datetime] = None
    department_id: Optional[str] = None

class ConflictScanResult(BaseModel):
    has_conflict: bool
    conflict_type: Optional[str] = None
    severity: Optional[str] = None
    message: str
    suggested_action: Optional[str] = None
    conflicting_item: Optional[Dict[str, Any]] = None

class ConflictResolveRequest(BaseModel):
    action: str  # OVERWRITE, REVISE, KEEP_BOTH, DISMISS
    notes: str
