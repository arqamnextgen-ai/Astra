import enum
from sqlalchemy import Column, String, Text, Boolean, ForeignKey, DateTime, JSON, Enum
from sqlalchemy.orm import relationship
from app.models.base import TenantAwareModel, GUID

class NoticeCategory(str, enum.Enum):
    EXAM = "EXAM"
    ACADEMIC = "ACADEMIC"
    PLACEMENT = "PLACEMENT"
    EVENT = "EVENT"
    URGENT = "URGENT"
    GENERAL = "GENERAL"

class NoticeUrgency(str, enum.Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"

class NoticeStatus(str, enum.Enum):
    DRAFT = "DRAFT"
    PENDING_APPROVAL = "PENDING_APPROVAL"
    PUBLISHED = "PUBLISHED"
    ARCHIVED = "ARCHIVED"

class Notice(TenantAwareModel):
    """Institutional Notice entity with AI-extracted metadata and conflict tracking."""
    __tablename__ = "notices"

    title = Column(String(255), nullable=False)
    raw_content = Column(Text, nullable=False)
    summary = Column(Text, nullable=True)
    category = Column(String(64), default=NoticeCategory.GENERAL.value, nullable=False)
    urgency = Column(String(32), default=NoticeUrgency.MEDIUM.value, nullable=False)
    status = Column(String(32), default=NoticeStatus.PUBLISHED.value, nullable=False)

    department_id = Column(String(64), nullable=True)
    target_roles = Column(JSON, default=lambda: ["STUDENT", "FACULTY"], nullable=False)
    target_batches = Column(JSON, default=list, nullable=False)

    event_date = Column(DateTime(timezone=True), nullable=True)
    deadline_date = Column(DateTime(timezone=True), nullable=True)
    venue = Column(String(255), nullable=True)

    has_conflict = Column(Boolean, default=False, nullable=False)
    conflict_notes = Column(Text, nullable=True)

    created_by = Column(GUID(), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    approved_by = Column(GUID(), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)

    # Relationships
    attachments = relationship("NoticeAttachment", back_populates="notice", cascade="all, delete-orphan")
    broadcasts = relationship("BroadcastJob", back_populates="notice", cascade="all, delete-orphan")

class NoticeAttachment(TenantAwareModel):
    """Uploaded PDF/Image attachment linked to notice with OCR output."""
    __tablename__ = "notice_attachments"

    notice_id = Column(GUID(), ForeignKey("notices.id", ondelete="CASCADE"), nullable=False)
    file_name = Column(String(255), nullable=False)
    file_url = Column(String(512), nullable=False)
    file_type = Column(String(64), nullable=False)
    ocr_extracted_text = Column(Text, nullable=True)

    # Relationships
    notice = relationship("Notice", back_populates="attachments")
