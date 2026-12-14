from datetime import datetime, timezone
from sqlalchemy import Column, String, Boolean, DateTime, JSON
from sqlalchemy.orm import relationship
from app.core.database import Base

class Tenant(Base):
    """University Tenant entity representing an isolated institutional domain."""
    __tablename__ = "tenants"

    id = Column(String(32), primary_key=True)  # e.g., 'IU001', 'LU001', 'BBD001'
    name = Column(String(255), nullable=False)  # e.g., 'Integral University'
    domain = Column(String(128), unique=True, nullable=False)  # e.g., 'iul.ac.in'
    logo_url = Column(String(512), nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)
    config = Column(JSON, default=lambda: {
        "allowed_channels": ["EMAIL", "WHATSAPP", "PORTAL"],
        "primary_color": "#0ea5e9",
        "theme": "dark"
    }, nullable=False)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False)

    # Relationships
    departments = relationship("Department", back_populates="tenant", cascade="all, delete-orphan")
    users = relationship("User", back_populates="tenant", cascade="all, delete-orphan")
    sso_providers = relationship("SSOIdentityProvider", back_populates="tenant", cascade="all, delete-orphan")
    webhook_subscriptions = relationship("ERPWebhookSubscription", back_populates="tenant", cascade="all, delete-orphan")
