import enum
from sqlalchemy import Column, String, Text, ForeignKey, DateTime, Boolean, Integer
from sqlalchemy.orm import relationship
from app.models.base import TenantAwareModel, GUID

class ComplaintStatus(str, enum.Enum):
    OPEN = "OPEN"
    ASSIGNED = "ASSIGNED"
    IN_PROGRESS = "IN_PROGRESS"
    RESOLVED = "RESOLVED"
    CLOSED = "CLOSED"

class ComplaintPriority(str, enum.Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"

class Complaint(TenantAwareModel):
    """Student campus issue / grievance ticket with automated department routing and SLA tracking."""
    __tablename__ = "complaints"

    student_id = Column(GUID(), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    department_id = Column(String(64), nullable=True)
    category = Column(String(64), nullable=False)  # e.g., INFRASTRUCTURE, ACADEMIC, LAB, HOSTEL, SANITATION
    location = Column(String(128), nullable=False)  # e.g., "Lab 204, CSE Block"
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    status = Column(String(32), default=ComplaintStatus.OPEN.value, nullable=False)
    priority = Column(String(32), default=ComplaintPriority.MEDIUM.value, nullable=False)

    assigned_to = Column(GUID(), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    resolution_notes = Column(Text, nullable=True)
    resolved_at = Column(DateTime(timezone=True), nullable=True)

    # Confidential Whistleblower & Anti-Ragging Portal
    is_anonymous = Column(Boolean, default=False, nullable=False)
    tracking_code = Column(String(64), nullable=True, index=True)
    incident_type = Column(String(64), default="GENERAL_GRIEVANCE", nullable=False)  # ANTI_RAGGING, HARASSMENT, ETHICAL_VIOLATION, GENERAL_GRIEVANCE

    # Phase 5: SLA Resolution Engine & Feedback
    sla_hours = Column(Integer, default=48, nullable=False)
    sla_deadline = Column(DateTime(timezone=True), nullable=True)
    sla_breached = Column(Boolean, default=False, nullable=False)
    feedback_rating = Column(Integer, nullable=True)  # 1 to 5 stars
    feedback_notes = Column(Text, nullable=True)

    comments = relationship("ComplaintComment", back_populates="complaint", cascade="all, delete-orphan")

class ComplaintComment(TenantAwareModel):
    """Timeline notes, status transitions, and student-staff communication on grievances."""
    __tablename__ = "complaint_comments"

    complaint_id = Column(GUID(), ForeignKey("complaints.id", ondelete="CASCADE"), nullable=False, index=True)
    author_id = Column(GUID(), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    author_name = Column(String(128), nullable=False)
    author_role = Column(String(32), nullable=False)
    message = Column(Text, nullable=False)
    is_internal = Column(Boolean, default=False, nullable=False)

    complaint = relationship("Complaint", back_populates="comments")
