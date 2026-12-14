import enum
import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Text, ForeignKey, DateTime, Boolean, Integer, JSON
from sqlalchemy.orm import relationship
from app.models.base import TenantAwareModel, GUID

class EventCategory(str, enum.Enum):
    WORKSHOP = "WORKSHOP"
    HACKATHON = "HACKATHON"
    CONVOCATION = "CONVOCATION"
    EXAMINATION = "EXAMINATION"
    SEMINAR = "SEMINAR"
    CULTURAL = "CULTURAL"
    SPORTS = "SPORTS"
    ACADEMIC_CALENDAR = "ACADEMIC_CALENDAR"

class EventStatus(str, enum.Enum):
    DRAFT = "DRAFT"
    PUBLISHED = "PUBLISHED"
    CANCELLED = "CANCELLED"
    COMPLETED = "COMPLETED"

class RegistrationStatus(str, enum.Enum):
    CONFIRMED = "CONFIRMED"
    WAITLISTED = "WAITLISTED"
    CANCELLED = "CANCELLED"
    ATTENDED = "ATTENDED"

class Event(TenantAwareModel):
    """University campus event and academic calendar milestone with capacity management."""
    __tablename__ = "events"

    department_id = Column(String(64), nullable=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    category = Column(String(64), default=EventCategory.WORKSHOP.value, nullable=False)
    venue = Column(String(255), nullable=False)
    start_time = Column(DateTime(timezone=True), nullable=False)
    end_time = Column(DateTime(timezone=True), nullable=False)
    is_registration_open = Column(Boolean, default=True, nullable=False)
    max_capacity = Column(Integer, default=100, nullable=False)
    registered_count = Column(Integer, default=0, nullable=False)
    status = Column(String(32), default=EventStatus.PUBLISHED.value, nullable=False)
    target_roles = Column(JSON, default=lambda: ["STUDENT", "FACULTY"], nullable=False)
    created_by = Column(GUID(), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)

    registrations = relationship("EventRegistration", back_populates="event", cascade="all, delete-orphan")

class EventRegistration(TenantAwareModel):
    """Student/Faculty RSVP ticket and entry badge with QR code pass."""
    __tablename__ = "event_registrations"

    event_id = Column(GUID(), ForeignKey("events.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id = Column(GUID(), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    status = Column(String(32), default=RegistrationStatus.CONFIRMED.value, nullable=False)
    qr_pass_code = Column(String(64), nullable=False, default=lambda: f"ASTRA-EVT-{uuid.uuid4().hex[:10].upper()}")
    notes = Column(String(255), nullable=True)
    checked_in_at = Column(DateTime(timezone=True), nullable=True)
    certificate_id = Column(String(64), nullable=True, index=True)
    certificate_issued_at = Column(DateTime(timezone=True), nullable=True)

    event = relationship("Event", back_populates="registrations")
