from datetime import datetime, timezone
from sqlalchemy import Column, String, DateTime, JSON
from app.models.base import TenantAwareModel, GUID

class AuditLog(TenantAwareModel):
    """Immutable audit trail for every sensitive action and security event."""
    __tablename__ = "audit_logs"

    user_id = Column(GUID(), nullable=True)
    user_email = Column(String(255), nullable=True)
    user_role = Column(String(32), nullable=True)
    action = Column(String(128), nullable=False)  # e.g., NOTICE_CREATED, BROADCAST_SENT, RAG_QUERIED
    resource_type = Column(String(64), nullable=False)
    resource_id = Column(String(128), nullable=True)
    ip_address = Column(String(45), nullable=True)
    details = Column(JSON, default=dict, nullable=False)
