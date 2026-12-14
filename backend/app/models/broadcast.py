import enum
import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, ForeignKey, DateTime, JSON, Integer
from sqlalchemy.orm import relationship
from app.models.base import TenantAwareModel, GUID

class BroadcastStatus(str, enum.Enum):
    DRAFT = "DRAFT"
    PENDING_APPROVAL = "PENDING_APPROVAL"
    APPROVED = "APPROVED"
    QUEUED = "QUEUED"
    DISPATCHING = "DISPATCHING"
    COMPLETED = "COMPLETED"
    FAILED = "FAILED"

class RecipientDeliveryStatus(str, enum.Enum):
    PENDING = "PENDING"
    ACCEPTED = "ACCEPTED"
    SENT = "SENT"
    DELIVERED = "DELIVERED"
    OPENED = "OPENED"
    BOUNCED = "BOUNCED"
    FAILED = "FAILED"
    RETRYING = "RETRYING"

class BroadcastJob(TenantAwareModel):
    """SmartBroadcast job with 3W configuration, email provider tracking, and aggregated delivery metrics."""
    __tablename__ = "broadcast_jobs"

    notice_id = Column(GUID(), ForeignKey("notices.id", ondelete="CASCADE"), nullable=False)
    created_by = Column(GUID(), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    approved_by = Column(GUID(), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    approved_at = Column(DateTime(timezone=True), nullable=True)

    # 3W Parameters: WHO, WHERE, WHEN
    target_filter = Column(JSON, default=dict, nullable=False)
    channels = Column(JSON, default=lambda: ["EMAIL", "PORTAL"], nullable=False)
    rendered_content = Column(JSON, default=dict, nullable=False)
    scheduled_at = Column(DateTime(timezone=True), nullable=True)

    status = Column(String(32), default=BroadcastStatus.QUEUED.value, nullable=False)
    provider_used = Column(String(64), nullable=True)
    campaign_type = Column(String(32), default="BROADCAST", nullable=False)

    # Aggregated Real-Time Metrics
    total_recipients = Column(Integer, default=0, nullable=False)
    delivered_count = Column(Integer, default=0, nullable=False)
    opened_count = Column(Integer, default=0, nullable=False)
    bounced_count = Column(Integer, default=0, nullable=False)
    failed_count = Column(Integer, default=0, nullable=False)

    # Relationships
    notice = relationship("Notice", back_populates="broadcasts")
    recipients = relationship("BroadcastRecipientLog", back_populates="job", cascade="all, delete-orphan")

class BroadcastRecipientLog(TenantAwareModel):
    """Granular audit and delivery tracking log for every individual broadcast recipient."""
    __tablename__ = "broadcast_recipient_logs"

    job_id = Column(GUID(), ForeignKey("broadcast_jobs.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id = Column(GUID(), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    recipient_email = Column(String(255), nullable=False)
    recipient_name = Column(String(128), nullable=False)
    recipient_role = Column(String(32), nullable=False)
    channel = Column(String(32), nullable=False)  # EMAIL, WHATSAPP, PORTAL
    status = Column(String(32), default=RecipientDeliveryStatus.PENDING.value, nullable=False)
    provider_message_id = Column(String(128), nullable=True)
    idempotency_key = Column(String(128), nullable=True, index=True)
    retry_count = Column(Integer, default=0, nullable=False)
    error_message = Column(String(512), nullable=True)
    sent_at = Column(DateTime(timezone=True), nullable=True)
    delivered_at = Column(DateTime(timezone=True), nullable=True)
    opened_at = Column(DateTime(timezone=True), nullable=True)

    # Relationships
    job = relationship("BroadcastJob", back_populates="recipients")
