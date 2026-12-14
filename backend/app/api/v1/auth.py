import random
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_, func
from app.core.database import get_db
from app.core.security import verify_password, get_password_hash, create_access_token
from app.models.user import User, UserRole, Department
from app.models.tenant import Tenant
from app.schemas.auth import (
    LoginRequest,
    RegisterStaffRequest,
    RegisterStudentRequest,
    TokenResponse,
)
from app.schemas.tenant import UserProfile
from app.api.deps import get_current_user, AuthenticatedContext

router = APIRouter()

def generate_institutional_id(role: str, department_code: str = "CSE") -> str:
    """Generates standardized institutional IDs by role hierarchy."""
    dept = (department_code or "CSE").upper()[:3]
    rand_faculty_idx = random.randint(101, 155)
    role_prefixes = {
        UserRole.CHANCELLOR.value: "CH-01",
        UserRole.PRO_CHANCELLOR.value: f"PC-0{random.randint(1, 3)}",
        UserRole.VICE_CHANCELLOR.value: "VC-01",
        UserRole.REGISTRAR.value: "REG-01",
        UserRole.DEPUTY_REGISTRAR.value: f"DREG-0{random.randint(1, 2)}",
        UserRole.DEAN.value: f"DEAN-{dept}-01",
        UserRole.COE.value: "COE-01",
        UserRole.DSW.value: "DSW-01",
        UserRole.PROCTOR.value: f"PROC-0{random.randint(1, 2)}",
        UserRole.HOD.value: f"HOD-{dept}-01",
        UserRole.FACULTY.value: f"F-{dept}-{rand_faculty_idx}",
        UserRole.STAFF.value: f"S-{random.randint(101, 199)}",
        UserRole.SUPER_ADMIN.value: "ADMIN-01",
    }
    return role_prefixes.get(role, f"EMP-{random.randint(100, 999)}")

@router.post("/login", response_model=TokenResponse)
async def login(req: LoginRequest, db: AsyncSession = Depends(get_db)):
    """
    Universal Campus Authentication:
    Allows login via:
    1. Student Enrollment Number (e.g. '2026-CSE-0042')
    2. Official University Email (e.g. 'dean@iul.ac.in')
    3. Institutional ID (e.g. 'F-CSE-102', 'HOD-CSE-01')
    """
    ident = (req.identifier or req.email or "").strip().lower()

    # Query matches email, enrollment_number, or institutional_id
    query = select(User).where(
        User.is_active == True,
        or_(
            func.lower(User.email) == ident,
            func.lower(User.enrollment_number) == ident,
            func.lower(User.institutional_id) == ident,
        )
    )
    if req.tenant_id:
        query = query.where(User.tenant_id == req.tenant_id)
    
    result = await db.execute(query)
    user = result.scalar_one_or_none()

    if not user or not verify_password(req.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials. Verify your Enrollment Number / Email / ID and Password.",
        )

    # Fetch tenant
    tenant_res = await db.execute(select(Tenant).where(Tenant.id == user.tenant_id))
    tenant = tenant_res.scalar_one()

    # Fetch department name if applicable
    dept_name = None
    if user.department_id:
        dept_res = await db.execute(select(Department).where(Department.id == user.department_id))
        dept = dept_res.scalar_one_or_none()
        if dept:
            dept_name = dept.name

    access_token = create_access_token(
        subject=str(user.id),
        tenant_id=user.tenant_id,
        role=user.role,
        department_id=user.department_id
    )

    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user_id=str(user.id),
        email=user.email,
        full_name=user.full_name,
        role=user.role,
        institutional_id=user.institutional_id,
        enrollment_number=user.enrollment_number,
        tenant_id=user.tenant_id,
        tenant_name=tenant.name,
        department_id=user.department_id,
        department_name=dept_name
    )

@router.post("/register/staff", response_model=TokenResponse)
async def register_staff(req: RegisterStaffRequest, db: AsyncSession = Depends(get_db)):
    """
    Self-Registration for University Leadership, Faculty, and Staff:
    1. Validates strict password policy.
    2. Validates uniqueness of institutional email.
    3. Automatically allocates standardized institutional ID (e.g. F-CSE-104, HOD-CSE-01, DEAN-ENG-01).
    """
    # Check existing email
    existing = await db.execute(select(User).where(func.lower(User.email) == req.email.lower()))
    if existing.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email address already exists.",
        )

    # Resolve department code
    dept_code = "GEN"
    dept_name = None
    if req.department_id:
        dept_res = await db.execute(select(Department).where(Department.id == req.department_id))
        dept = dept_res.scalar_one_or_none()
        if dept:
            dept_code = dept.code
            dept_name = dept.name

    inst_id = generate_institutional_id(req.role, dept_code)

    new_user = User(
        email=req.email.lower(),
        hashed_password=get_password_hash(req.password),
        full_name=req.full_name,
        role=req.role,
        institutional_id=inst_id,
        tenant_id=req.tenant_id or "IU001",
        department_id=req.department_id,
        is_active=True,
        user_metadata={"onboarding_source": "portal_self_registration", "institutional_id": inst_id}
    )
    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)

    tenant_res = await db.execute(select(Tenant).where(Tenant.id == new_user.tenant_id))
    tenant = tenant_res.scalar_one()

    access_token = create_access_token(
        subject=str(new_user.id),
        tenant_id=new_user.tenant_id,
        role=new_user.role,
        department_id=new_user.department_id
    )

    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user_id=str(new_user.id),
        email=new_user.email,
        full_name=new_user.full_name,
        role=new_user.role,
        institutional_id=inst_id,
        enrollment_number=None,
        tenant_id=new_user.tenant_id,
        tenant_name=tenant.name,
        department_id=new_user.department_id,
        department_name=dept_name
    )

@router.post("/register/student", response_model=TokenResponse)
async def register_student(req: RegisterStudentRequest, db: AsyncSession = Depends(get_db)):
    """
    Student Account Registration with official Enrollment Number.
    """
    # Check enrollment number uniqueness
    existing_enr = await db.execute(
        select(User).where(func.lower(User.enrollment_number) == req.enrollment_number.strip().lower())
    )
    if existing_enr.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Enrollment Number '{req.enrollment_number}' is already registered.",
        )

    dept_name = None
    if req.department_id:
        dept_res = await db.execute(select(Department).where(Department.id == req.department_id))
        dept = dept_res.scalar_one_or_none()
        if dept:
            dept_name = dept.name

    new_user = User(
        email=req.email.lower(),
        hashed_password=get_password_hash(req.password),
        full_name=req.full_name,
        role=UserRole.STUDENT.value,
        enrollment_number=req.enrollment_number.strip().upper(),
        institutional_id=req.enrollment_number.strip().upper(),
        tenant_id=req.tenant_id or "IU001",
        department_id=req.department_id,
        is_active=True,
        user_metadata={"batch_year": req.batch_year or 2026}
    )
    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)

    tenant_res = await db.execute(select(Tenant).where(Tenant.id == new_user.tenant_id))
    tenant = tenant_res.scalar_one()

    access_token = create_access_token(
        subject=str(new_user.id),
        tenant_id=new_user.tenant_id,
        role=new_user.role,
        department_id=new_user.department_id
    )

    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user_id=str(new_user.id),
        email=new_user.email,
        full_name=new_user.full_name,
        role=new_user.role,
        institutional_id=new_user.institutional_id,
        enrollment_number=new_user.enrollment_number,
        tenant_id=new_user.tenant_id,
        tenant_name=tenant.name,
        department_id=new_user.department_id,
        department_name=dept_name
    )

@router.get("/me", response_model=UserProfile)
async def get_me(ctx: AuthenticatedContext = Depends(get_current_user)):
    """Get authenticated user profile and permissions."""
    return UserProfile(
        id=ctx.user_id,
        email=ctx.user.email,
        full_name=ctx.user.full_name,
        role=ctx.role,
        tenant_id=ctx.tenant_id,
        department_id=ctx.department_id,
        user_metadata=ctx.user.user_metadata
    )

