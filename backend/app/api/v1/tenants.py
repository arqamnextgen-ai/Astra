from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app.models.tenant import Tenant
from app.models.user import Department
from app.schemas.tenant import TenantResponse, DepartmentResponse

router = APIRouter()

@router.get("", response_model=List[TenantResponse], include_in_schema=False)
@router.get("/", response_model=List[TenantResponse])
async def list_tenants(db: AsyncSession = Depends(get_db)):
    """List all registered university tenants (for login portal selection)."""
    result = await db.execute(select(Tenant).where(Tenant.is_active == True))
    return result.scalars().all()

@router.get("/{tenant_id}/departments", response_model=List[DepartmentResponse])
async def get_tenant_departments(tenant_id: str, db: AsyncSession = Depends(get_db)):
    """Get departments for a specific university tenant."""
    result = await db.execute(select(Department).where(Department.tenant_id == tenant_id))
    return result.scalars().all()
