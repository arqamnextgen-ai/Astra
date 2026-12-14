from typing import Optional, Dict, Any
from datetime import datetime
from pydantic import BaseModel, ConfigDict

class TenantBase(BaseModel):
    id: str
    name: str
    domain: str
    logo_url: Optional[str] = None
    config: Optional[Dict[str, Any]] = None

class TenantCreate(TenantBase):
    pass

class TenantResponse(TenantBase):
    model_config = ConfigDict(from_attributes=True)

    is_active: bool
    created_at: datetime

class DepartmentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    tenant_id: str
    name: str
    code: str

class UserProfile(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    email: str
    full_name: str
    role: str
    institutional_id: Optional[str] = None
    enrollment_number: Optional[str] = None
    tenant_id: str
    department_id: Optional[str] = None
    user_metadata: Dict[str, Any]

