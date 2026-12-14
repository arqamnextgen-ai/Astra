from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.api.deps import get_current_user, AuthenticatedContext
from app.models.user import UserRole
from app.schemas.event import (
    EventCreate,
    EventUpdate,
    EventRegistrationCreate,
    EventRegistrationResponse,
    EventResponse,
    CalendarSummaryItem,
    CheckInRequest,
    CheckInResponse,
    CertificateResponse,
    CertificateVerifyResponse
)
from app.services.event_service import CampusEventService

router = APIRouter()

@router.get("/calendar", response_model=List[CalendarSummaryItem])
async def get_academic_calendar_feed(
    ctx: AuthenticatedContext = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Retrieve consolidated university academic calendar milestones and event dates."""
    return await CampusEventService.get_academic_calendar(db=db, tenant_id=ctx.tenant_id)

@router.get("", response_model=List[EventResponse], include_in_schema=False)
@router.get("/", response_model=List[EventResponse])
async def list_events(
    category: Optional[str] = None,
    ctx: AuthenticatedContext = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """List active events for authenticated tenant with user RSVP state."""
    return await CampusEventService.list_events(
        db=db,
        tenant_id=ctx.tenant_id,
        current_user=ctx.user,
        category=category
    )

@router.post("", response_model=EventResponse, include_in_schema=False)
@router.post("/", response_model=EventResponse)
async def create_event(
    event_in: EventCreate,
    ctx: AuthenticatedContext = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Publish a new campus event or academic calendar milestone."""
    if ctx.role not in [
        UserRole.SUPER_ADMIN.value,
        UserRole.REGISTRAR.value,
        UserRole.DEPUTY_REGISTRAR.value,
        UserRole.VICE_CHANCELLOR.value,
        UserRole.CHANCELLOR.value,
        UserRole.DEAN.value,
        UserRole.HOD.value,
        UserRole.FACULTY.value,
    ]:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only faculty and administrative staff can create campus events.")

    event = await CampusEventService.create_event(
        db=db,
        tenant_id=ctx.tenant_id,
        creator=ctx.user,
        event_in=event_in
    )
    events = await CampusEventService.list_events(db=db, tenant_id=ctx.tenant_id, current_user=ctx.user)
    for ev in events:
        if str(ev.id) == str(event.id):
            return ev
    return events[0]

@router.post("/{event_id}/register", response_model=EventRegistrationResponse)
async def register_for_event(
    event_id: str,
    reg_in: Optional[EventRegistrationCreate] = None,
    ctx: AuthenticatedContext = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """RSVP / register for an event and receive instant cryptographic QR pass."""
    try:
        registration = await CampusEventService.register_for_event(
            db=db,
            tenant_id=ctx.tenant_id,
            event_id=event_id,
            user=ctx.user,
            reg_in=reg_in
        )
        return registration
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

@router.post("/{event_id}/cancel")
async def cancel_event_registration(
    event_id: str,
    ctx: AuthenticatedContext = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Cancel confirmed RSVP for an event."""
    success = await CampusEventService.cancel_registration(
        db=db,
        tenant_id=ctx.tenant_id,
        event_id=event_id,
        user=ctx.user
    )
    if not success:
        raise HTTPException(status_code=400, detail="No active registration found to cancel.")
    return {"message": "Registration cancelled successfully"}

@router.post("/{event_id}/check-in", response_model=CheckInResponse)
async def check_in_attendee(
    event_id: str,
    req: CheckInRequest,
    ctx: AuthenticatedContext = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Event Organizer / Staff Check-in Gate:
    Scans ticket QR code, confirms attendance, and instantly generates verifiable E-Certificate.
    """
    try:
        return await CampusEventService.check_in_attendee(
            db=db,
            tenant_id=ctx.tenant_id,
            event_id=event_id,
            qr_pass_code=req.qr_pass_code,
            verifier_user=ctx.user
        )
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

@router.get("/{event_id}/certificate", response_model=CertificateResponse)
async def get_event_certificate(
    event_id: str,
    ctx: AuthenticatedContext = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Retrieve confirmed E-Certificate with cryptographic SHA-256 hash and verifiable QR data.
    Available once attendee check-in has been marked.
    """
    try:
        return await CampusEventService.get_certificate(
            db=db,
            tenant_id=ctx.tenant_id,
            event_id=event_id,
            current_user=ctx.user
        )
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

@router.get("/certificates/{certificate_id}/verify", response_model=CertificateVerifyResponse)
async def verify_certificate(
    certificate_id: str,
    db: AsyncSession = Depends(get_db)
):
    """
    Public Verification Gateway:
    Validates any official ASTRA institutional E-Certificate and displays tamper-proof authenticity seal.
    """
    return await CampusEventService.verify_certificate(db=db, certificate_id=certificate_id)
