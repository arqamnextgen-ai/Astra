import re
from typing import Optional, Dict, Any
from pydantic import BaseModel, EmailStr, field_validator, model_validator

def validate_strong_password(v: str) -> str:
    """Enforces university enterprise password policy:
    Min 8 chars, 1 uppercase, 1 lowercase, 1 digit, 1 special character (@#$%!&*^).
    """
    if len(v) < 8:
        raise ValueError("Password must be at least 8 characters long.")
    if not re.search(r"[A-Z]", v):
        raise ValueError("Password must contain at least one uppercase letter.")
    if not re.search(r"[a-z]", v):
        raise ValueError("Password must contain at least one lowercase letter.")
    if not re.search(r"\d", v):
        raise ValueError("Password must contain at least one number.")
    if not re.search(r"[@#$%!&*^_\-+=?]", v):
        raise ValueError("Password must contain at least one special character (@, #, $, %, !, &, *, ^, etc.).")
    return v

class LoginRequest(BaseModel):
    # identifier can be Email OR Student Enrollment Number (e.g. '2022001042', '2026-CSE-0042') OR Institutional ID (e.g. 'CH-01', 'VC-01', 'COE-01', 'F-CSE-101')
    identifier: Optional[str] = None
    email: Optional[str] = None
    password: str
    tenant_id: Optional[str] = "IU001"

    @model_validator(mode="before")
    @classmethod
    def resolve_identifier(cls, values: Any) -> Any:
        if isinstance(values, dict):
            ident = values.get("identifier") or values.get("email")
            if not ident:
                raise ValueError("Must provide either 'identifier' (Enrollment No / Institutional ID / Email) or 'email'.")
            values["identifier"] = str(ident).strip()
        return values

class RegisterStaffRequest(BaseModel):
    full_name: str
    email: EmailStr
    password: str
    role: str  # CHANCELLOR, PRO_CHANCELLOR, VICE_CHANCELLOR, REGISTRAR, DEPUTY_REGISTRAR, DEAN, COE, DSW, PROCTOR, HOD, FACULTY, STAFF
    department_id: Optional[str] = None
    tenant_id: Optional[str] = "IU001"

    @field_validator("password")
    @classmethod
    def validate_password_strength(cls, v: str) -> str:
        return validate_strong_password(v)

class RegisterStudentRequest(BaseModel):
    full_name: str
    email: EmailStr
    enrollment_number: str  # Official university enrollment number
    password: str
    department_id: Optional[str] = None
    tenant_id: Optional[str] = "IU001"
    batch_year: Optional[int] = 2026

    @field_validator("password")
    @classmethod
    def validate_password_strength(cls, v: str) -> str:
        return validate_strong_password(v)

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: str
    email: str
    full_name: str
    role: str
    institutional_id: Optional[str] = None
    enrollment_number: Optional[str] = None
    tenant_id: str
    tenant_name: str
    department_id: Optional[str] = None
    department_name: Optional[str] = None

class TokenPayload(BaseModel):
    sub: str
    tenant_id: str
    role: str
    department_id: Optional[str] = None
    exp: int
    iat: int
    type: str = "access"

