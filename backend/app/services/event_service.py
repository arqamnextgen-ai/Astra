from typing import List, Optional, Dict, Any
from datetime import datetime, timezone
import uuid
import hashlib
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.models.event import Event, EventRegistration, EventStatus, RegistrationStatus, EventCategory
from app.models.user import User, UserRole
from app.models.tenant import Tenant
from app.models.notice import Notice
from app.models.audit import AuditLog
from app.schemas.event import (
    EventCreate,
    EventUpdate,
    EventRegistrationCreate,
    EventRegistrationResponse,
    EventResponse,
    CalendarSummaryItem,
    CheckInResponse,
    CertificateResponse,
    CertificateVerifyResponse
)

class CampusEventService:
    """
    Campus Events & Academic Calendar Operations Service.
    Handles event publishing, attendee capacity tracking, one-click RSVP passes,
    and consolidated university calendar milestones.
    """

    @classmethod
    async def create_event(
        cls,
        db: AsyncSession,
        tenant_id: str,
        creator: User,
        event_in: EventCreate
    ) -> Event:
        event = Event(
            tenant_id=tenant_id,
            department_id=event_in.department_id or creator.department_id,
            title=event_in.title,
            description=event_in.description,
            category=event_in.category.upper(),
            venue=event_in.venue,
            start_time=event_in.start_time,
            end_time=event_in.end_time,
            max_capacity=event_in.max_capacity,
            registered_count=0,
            is_registration_open=event_in.is_registration_open,
            status=EventStatus.PUBLISHED.value,
            target_roles=event_in.target_roles or ["STUDENT", "FACULTY"],
            created_by=creator.id
        )
        db.add(event)
        await db.flush()

        audit = AuditLog(
            tenant_id=tenant_id,
            user_id=creator.id,
            user_email=creator.email,
            user_role=creator.role,
            action="EVENT_CREATED",
            resource_type="EVENT",
            resource_id=str(event.id),
            details={"title": event.title, "venue": event.venue, "category": event.category}
        )
        db.add(audit)

        await db.commit()
        await db.refresh(event)
        return event

    @classmethod
    async def list_events(
        cls,
        db: AsyncSession,
        tenant_id: str,
        current_user: User,
        category: Optional[str] = None
    ) -> List[EventResponse]:
        query = select(Event).where(
            Event.tenant_id == tenant_id,
            Event.status == EventStatus.PUBLISHED.value
        )
        if category:
            query = query.where(Event.category == category.upper())

        query = query.order_by(Event.start_time.asc())
        res = await db.execute(query)
        events = res.scalars().all()

        output: List[EventResponse] = []
        for e in events:
            # Check user registration status (confirmed or attended)
            reg_res = await db.execute(
                select(EventRegistration).where(
                    EventRegistration.event_id == e.id,
                    EventRegistration.user_id == current_user.id,
                    EventRegistration.status.in_([RegistrationStatus.CONFIRMED.value, RegistrationStatus.ATTENDED.value])
                )
            )
            reg = reg_res.scalar_one_or_none()

            output.append(
                EventResponse(
                    id=e.id,
                    tenant_id=e.tenant_id,
                    department_id=e.department_id,
                    title=e.title,
                    description=e.description,
                    category=e.category,
                    venue=e.venue,
                    start_time=e.start_time,
                    end_time=e.end_time,
                    is_registration_open=e.is_registration_open,
                    max_capacity=e.max_capacity,
                    registered_count=e.registered_count,
                    status=e.status,
                    target_roles=e.target_roles or [],
                    created_by=e.created_by,
                    created_at=e.created_at,
                    is_user_registered=reg is not None,
                    user_qr_pass=reg.qr_pass_code if reg else None,
                    user_registration_status=reg.status if reg else None,
                    certificate_id=reg.certificate_id if reg else None,
                    certificate_issued_at=reg.certificate_issued_at if reg else None
                )
            )

        return output

    @classmethod
    async def register_for_event(
        cls,
        db: AsyncSession,
        tenant_id: str,
        event_id: str,
        user: User,
        reg_in: Optional[EventRegistrationCreate] = None
    ) -> EventRegistration:
        # Check event
        res = await db.execute(
            select(Event).where(Event.id == event_id, Event.tenant_id == tenant_id)
        )
        event = res.scalar_one_or_none()
        if not event:
            raise ValueError("Event not found in this institution.")

        if not event.is_registration_open:
            raise ValueError("Registrations for this event are closed.")

        # Check existing registration first
        existing = await db.execute(
            select(EventRegistration).where(
                EventRegistration.event_id == event.id,
                EventRegistration.user_id == user.id,
                EventRegistration.status == RegistrationStatus.CONFIRMED.value
            )
        )
        if existing.scalar_one_or_none():
            raise ValueError("User is already registered for this event.")

        if event.registered_count >= event.max_capacity:
            raise ValueError("Event has reached maximum seat capacity.")

        qr_code = f"ASTRA-{tenant_id[:4]}-EVT-{uuid.uuid4().hex[:8].upper()}"
        registration = EventRegistration(
            tenant_id=tenant_id,
            event_id=event.id,
            user_id=user.id,
            status=RegistrationStatus.CONFIRMED.value,
            qr_pass_code=qr_code,
            notes=reg_in.notes if reg_in else None
        )
        db.add(registration)

        event.registered_count += 1

        audit = AuditLog(
            tenant_id=tenant_id,
            user_id=user.id,
            user_email=user.email,
            user_role=user.role,
            action="EVENT_REGISTERED",
            resource_type="EVENT_REGISTRATION",
            resource_id=str(event.id),
            details={"event_title": event.title, "qr_pass": qr_code}
        )
        db.add(audit)

        await db.commit()
        await db.refresh(registration)
        return registration

    @classmethod
    async def cancel_registration(
        cls,
        db: AsyncSession,
        tenant_id: str,
        event_id: str,
        user: User
    ) -> bool:
        res = await db.execute(
            select(EventRegistration).where(
                EventRegistration.event_id == event_id,
                EventRegistration.user_id == user.id,
                EventRegistration.tenant_id == tenant_id,
                EventRegistration.status == RegistrationStatus.CONFIRMED.value
            )
        )
        registration = res.scalar_one_or_none()
        if not registration:
            return False

        registration.status = RegistrationStatus.CANCELLED.value

        event_res = await db.execute(select(Event).where(Event.id == event_id))
        event = event_res.scalar_one_or_none()
        if event and event.registered_count > 0:
            event.registered_count -= 1

        await db.commit()
        return True

    @classmethod
    async def get_academic_calendar(
        cls,
        db: AsyncSession,
        tenant_id: str
    ) -> List[CalendarSummaryItem]:
        """
        Consolidates scheduled events and notice deadlines into a unified institutional calendar.
        """
        calendar_items: List[CalendarSummaryItem] = []

        # 1. Fetch Events
        events_res = await db.execute(
            select(Event).where(
                Event.tenant_id == tenant_id,
                Event.status == EventStatus.PUBLISHED.value
            ).order_by(Event.start_time.asc())
        )
        for ev in events_res.scalars().all():
            calendar_items.append(
                CalendarSummaryItem(
                    id=ev.id,
                    title=ev.title,
                    category=ev.category,
                    date=ev.start_time.strftime("%d %b %Y, %I:%M %p"),
                    venue=ev.venue,
                    status=ev.status,
                    urgency_or_priority="EVENT"
                )
            )

        # 2. Fetch Notice deadlines
        notice_res = await db.execute(
            select(Notice).where(
                Notice.tenant_id == tenant_id,
                Notice.status == "PUBLISHED",
                Notice.deadline_date != None
            ).order_by(Notice.deadline_date.asc())
        )
        for n in notice_res.scalars().all():
            calendar_items.append(
                CalendarSummaryItem(
                    id=n.id,
                    title=f"DEADLINE: {n.title}",
                    category="NOTICE_DEADLINE",
                    date=n.deadline_date.strftime("%d %b %Y, %I:%M %p") if n.deadline_date else "N/A",
                    venue=n.venue or "Campus Wide",
                    status="ACTIVE",
                    urgency_or_priority=n.urgency
                )
            )

        return calendar_items

    @classmethod
    async def check_in_attendee(
        cls,
        db: AsyncSession,
        tenant_id: str,
        event_id: str,
        qr_pass_code: str,
        verifier_user: User
    ) -> CheckInResponse:
        """
        Scans digital QR admission ticket at event venue, marks attendance as ATTENDED,
        and automatically issues cryptographically verifiable E-Certificate.
        """
        # Find registration by event_id and qr_pass_code
        reg_res = await db.execute(
            select(EventRegistration).where(
                EventRegistration.event_id == event_id,
                EventRegistration.qr_pass_code == qr_pass_code.strip()
            )
        )
        reg = reg_res.scalar_one_or_none()
        if not reg:
            raise ValueError(f"Invalid admission ticket or QR code '{qr_pass_code}'. No confirmed registration found.")

        # Load event and attendee user
        ev_res = await db.execute(select(Event).where(Event.id == event_id))
        event = ev_res.scalar_one()

        user_res = await db.execute(select(User).where(User.id == reg.user_id))
        attendee = user_res.scalar_one()

        now = datetime.now(timezone.utc)
        reg.status = RegistrationStatus.ATTENDED.value
        reg.checked_in_at = now

        # Generate cryptographic certificate if not already issued
        if not reg.certificate_id:
            cert_id = f"ASTRA-{tenant_id[:4]}-CERT-{uuid.uuid4().hex[:8].upper()}"
            reg.certificate_id = cert_id
            reg.certificate_issued_at = now

        audit = AuditLog(
            tenant_id=tenant_id,
            user_id=verifier_user.id,
            user_email=verifier_user.email,
            user_role=verifier_user.role,
            action="EVENT_ATTENDANCE_CHECKIN",
            resource_type="EVENT_REGISTRATION",
            resource_id=str(reg.id),
            details={
                "event_title": event.title,
                "attendee_name": attendee.full_name,
                "attendee_email": attendee.email,
                "certificate_id": reg.certificate_id,
                "qr_code": qr_pass_code
            }
        )
        db.add(audit)
        await db.commit()
        await db.refresh(reg)

        return CheckInResponse(
            status="CHECKED_IN",
            event_id=str(event.id),
            event_title=event.title,
            attendee_name=attendee.full_name,
            attendee_email=attendee.email,
            attendee_institutional_id=attendee.institutional_id or attendee.enrollment_number,
            checked_in_at=reg.checked_in_at,
            certificate_id=reg.certificate_id,
            certificate_url=f"/api/v1/events/certificates/{reg.certificate_id}/verify"
        )

    @classmethod
    async def get_certificate(
        cls,
        db: AsyncSession,
        tenant_id: str,
        event_id: str,
        current_user: User
    ) -> CertificateResponse:
        """
        Retrieves verifiable E-Certificate for attendee once attendance is confirmed.
        """
        reg_res = await db.execute(
            select(EventRegistration).where(
                EventRegistration.event_id == event_id,
                EventRegistration.user_id == current_user.id,
                EventRegistration.status == RegistrationStatus.ATTENDED.value
            )
        )
        reg = reg_res.scalar_one_or_none()
        if not reg or not reg.certificate_id:
            raise ValueError("Certificate is unavailable. Attendee has not checked in or attendance is not marked.")

        ev_res = await db.execute(select(Event).where(Event.id == event_id))
        event = ev_res.scalar_one()

        t_res = await db.execute(select(Tenant).where(Tenant.id == tenant_id))
        tenant = t_res.scalar_one()

        # Compute SHA-256 verification hash
        hash_payload = f"{reg.certificate_id}:{current_user.email}:{event.title}:{tenant_id}:{reg.certificate_issued_at.isoformat()}"
        verification_hash = hashlib.sha256(hash_payload.encode()).hexdigest()[:32]

        qr_data = f"ASTRA-VERIFY:{reg.certificate_id}:{current_user.full_name}:{verification_hash[:12]}"

        return CertificateResponse(
            certificate_id=reg.certificate_id,
            recipient_name=current_user.full_name,
            recipient_email=current_user.email,
            recipient_institutional_id=current_user.institutional_id or current_user.enrollment_number,
            event_title=event.title,
            event_category=event.category,
            event_venue=event.venue,
            event_date=event.start_time.strftime("%d %B %Y"),
            tenant_id=tenant_id,
            tenant_name=tenant.name,
            issued_at=reg.certificate_issued_at,
            verification_hash=verification_hash,
            verification_url=f"/api/v1/events/certificates/{reg.certificate_id}/verify",
            qr_code_data=qr_data
        )

    @classmethod
    async def verify_certificate(
        cls,
        db: AsyncSession,
        certificate_id: str
    ) -> CertificateVerifyResponse:
        """Public verification endpoint to check validity of any ASTRA E-Certificate."""
        reg_res = await db.execute(
            select(EventRegistration).where(EventRegistration.certificate_id == certificate_id.strip())
        )
        reg = reg_res.scalar_one_or_none()
        if not reg:
            return CertificateVerifyResponse(
                is_valid=False,
                certificate_id=certificate_id,
                recipient_name="Unknown",
                event_title="Not Found",
                institution="Not Found",
                issued_at="N/A",
                verification_hash="INVALID",
                status="REVOKED_OR_NOT_FOUND"
            )

        ev_res = await db.execute(select(Event).where(Event.id == reg.event_id))
        event = ev_res.scalar_one()

        user_res = await db.execute(select(User).where(User.id == reg.user_id))
        attendee = user_res.scalar_one()

        t_res = await db.execute(select(Tenant).where(Tenant.id == reg.tenant_id))
        tenant = t_res.scalar_one()

        hash_payload = f"{reg.certificate_id}:{attendee.email}:{event.title}:{reg.tenant_id}:{reg.certificate_issued_at.isoformat() if reg.certificate_issued_at else ''}"
        verification_hash = hashlib.sha256(hash_payload.encode()).hexdigest()[:32]

        return CertificateVerifyResponse(
            is_valid=True,
            certificate_id=reg.certificate_id,
            recipient_name=attendee.full_name,
            event_title=event.title,
            institution=tenant.name,
            issued_at=reg.certificate_issued_at.strftime("%d %b %Y, %I:%M %p") if reg.certificate_issued_at else "Verified",
            verification_hash=verification_hash,
            status="OFFICIALLY_VERIFIED"
        )
