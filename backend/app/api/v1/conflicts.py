from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.api.deps import get_current_user, AuthenticatedContext
from app.models.user import UserRole
from app.schemas.conflict import (
    ConflictAdvisoryResponse,
    ConflictScanRequest,
    ConflictScanResult,
    ConflictResolveRequest
)
from app.services.conflict_service import ConflictDetectionService

router = APIRouter()

@router.get("", response_model=List[ConflictAdvisoryResponse], include_in_schema=False)
@router.get("/", response_model=List[ConflictAdvisoryResponse])
async def list_conflict_advisories(
    status: Optional[str] = None,
    ctx: AuthenticatedContext = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """List detected conflict advisories (semantic duplicates, date mismatches, venue clashes) for tenant."""
    return await ConflictDetectionService.list_advisories(
        db=db,
        tenant_id=ctx.tenant_id,
        status_filter=status
    )

@router.post("/scan", response_model=ConflictScanResult)
async def scan_draft_for_conflicts(
    scan_req: ConflictScanRequest,
    ctx: AuthenticatedContext = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Pre-publishing sandbox scanner.
    Analyzes draft announcement or event against published university data
    to detect duplicate semantics, contradictory dates, or venue double-bookings.
    """
    return await ConflictDetectionService.scan_draft(
        db=db,
        tenant_id=ctx.tenant_id,
        title=scan_req.title,
        raw_content=scan_req.raw_content,
        venue=scan_req.venue,
        event_date=scan_req.event_date,
        category=scan_req.category
    )

@router.patch("/{advisory_id}/resolve", response_model=ConflictAdvisoryResponse)
async def resolve_conflict_advisory(
    advisory_id: str,
    resolve_req: ConflictResolveRequest,
    ctx: AuthenticatedContext = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Explicit human resolution of a conflict advisory.
    Records resolution notes, authorized reviewer ID, and resolution action (OVERWRITE, REVISE, DISMISS).
    """
    if ctx.role not in [UserRole.SUPER_ADMIN.value, UserRole.DEAN.value, UserRole.HOD.value, UserRole.FACULTY.value]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only faculty and administrative authorities can resolve institutional conflict advisories."
        )

    return await ConflictDetectionService.resolve_advisory(
        db=db,
        tenant_id=ctx.tenant_id,
        advisory_id=advisory_id,
        user=ctx.user,
        action=resolve_req.action,
        notes=resolve_req.notes
    )
