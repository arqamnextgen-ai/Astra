from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.api.deps import get_current_user, AuthenticatedContext
from app.models.user import UserRole
from app.schemas.complaint import (
    ComplaintCreate,
    ComplaintUpdate,
    ComplaintCommentCreate,
    ComplaintCommentResponse,
    ComplaintFeedbackCreate,
    ComplaintResponse,
    ComplaintAnalyticsResponse
)
from app.services.complaint_service import CampusGrievanceService

router = APIRouter()

@router.get("/analytics", response_model=ComplaintAnalyticsResponse)
async def get_complaint_analytics(
    ctx: AuthenticatedContext = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Retrieve departmental and institutional grievance resolution telemetry."""
    return await CampusGrievanceService.get_analytics(db=db, tenant_id=ctx.tenant_id)

@router.get("", response_model=List[ComplaintResponse], include_in_schema=False)
@router.get("/", response_model=List[ComplaintResponse])
async def list_complaints(
    category: Optional[str] = None,
    status: Optional[str] = None,
    ctx: AuthenticatedContext = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """List complaints scoped to tenant (students see own, staff/HOD see department/all)."""
    return await CampusGrievanceService.list_complaints(
        db=db,
        tenant_id=ctx.tenant_id,
        user=ctx.user,
        category=category,
        status_filter=status
    )

@router.post("", response_model=ComplaintResponse, include_in_schema=False)
@router.post("/", response_model=ComplaintResponse)
async def create_complaint(
    complaint_in: ComplaintCreate,
    ctx: AuthenticatedContext = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """File a new campus issue / grievance ticket with automated department SLA routing."""
    complaint = await CampusGrievanceService.create_complaint(
        db=db,
        tenant_id=ctx.tenant_id,
        student=ctx.user,
        complaint_in=complaint_in
    )
    # Return formatted response
    resp = await CampusGrievanceService.list_complaints(
        db=db,
        tenant_id=ctx.tenant_id,
        user=ctx.user
    )
    for r in resp:
        if str(r.id) == str(complaint.id):
            return r
    return resp[0]

@router.patch("/{complaint_id}", response_model=ComplaintResponse)
async def update_complaint_status(
    complaint_id: str,
    update_in: ComplaintUpdate,
    ctx: AuthenticatedContext = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Update ticket progression, assign staff, or record resolution notes."""
    updated = await CampusGrievanceService.update_complaint_status(
        db=db,
        tenant_id=ctx.tenant_id,
        complaint_id=complaint_id,
        user=ctx.user,
        update_in=update_in
    )
    if not updated:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Complaint ticket not found")

    resp = await CampusGrievanceService.list_complaints(db=db, tenant_id=ctx.tenant_id, user=ctx.user)
    for r in resp:
        if str(r.id) == str(complaint_id):
            return r
    raise HTTPException(status_code=404, detail="Complaint not found after update")

@router.post("/{complaint_id}/comments", response_model=ComplaintCommentResponse)
async def add_complaint_comment(
    complaint_id: str,
    comment_in: ComplaintCommentCreate,
    ctx: AuthenticatedContext = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Add discussion comment or internal note to ticket timeline."""
    comment = await CampusGrievanceService.add_comment(
        db=db,
        tenant_id=ctx.tenant_id,
        complaint_id=complaint_id,
        user=ctx.user,
        comment_in=comment_in
    )
    if not comment:
        raise HTTPException(status_code=404, detail="Complaint ticket not found")
    return comment

@router.post("/{complaint_id}/feedback", response_model=ComplaintResponse)
async def submit_complaint_feedback(
    complaint_id: str,
    feedback: ComplaintFeedbackCreate,
    ctx: AuthenticatedContext = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Submit student satisfaction rating and close resolved ticket."""
    updated = await CampusGrievanceService.submit_feedback(
        db=db,
        tenant_id=ctx.tenant_id,
        complaint_id=complaint_id,
        student=ctx.user,
        feedback=feedback
    )
    if not updated:
        raise HTTPException(status_code=404, detail="Complaint not found or unauthorized")

    resp = await CampusGrievanceService.list_complaints(db=db, tenant_id=ctx.tenant_id, user=ctx.user)
    for r in resp:
        if str(r.id) == str(complaint_id):
            return r
    raise HTTPException(status_code=404, detail="Complaint not found")

@router.get("/whistleblower/track/{tracking_code}")
async def track_whistleblower_ticket(
    tracking_code: str,
    db: AsyncSession = Depends(get_db)
):
    """Anonymous Anti-Ragging & Grievance Whistleblower Token Status Tracker (No login required)."""
    from sqlalchemy import select
    from app.models.complaint import Complaint, ComplaintComment
    from app.schemas.complaint import ComplaintCommentResponse

    res = await db.execute(select(Complaint).where(Complaint.tracking_code == tracking_code.strip()))
    c = res.scalar_one_or_none()
    if not c:
        raise HTTPException(status_code=404, detail="No grievance found matching this confidential tracking code.")

    comm_res = await db.execute(
        select(ComplaintComment).where(ComplaintComment.complaint_id == c.id).order_by(ComplaintComment.created_at.asc())
    )
    comments = [
        ComplaintCommentResponse.model_validate(comm)
        for comm in comm_res.scalars().all()
        if not comm.is_internal
    ]

    return {
        "tracking_code": c.tracking_code,
        "incident_type": c.incident_type or "GENERAL_GRIEVANCE",
        "category": c.category,
        "location": c.location,
        "title": c.title,
        "description": c.description,
        "status": c.status,
        "priority": c.priority,
        "resolution_notes": c.resolution_notes,
        "sla_hours": c.sla_hours,
        "created_at": c.created_at,
        "resolved_at": c.resolved_at,
        "comments": comments
    }
