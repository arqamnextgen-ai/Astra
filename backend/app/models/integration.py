"""
Phase 8: Enterprise Integration Models
Covers: SSO Identity Providers, ERP/SIS Webhook subscriptions, API Gateway rate-limit logs, Webhook Delivery Logs
"""
import enum
from datetime import datetime, timezone
from sqlalchemy import Column, String, Boolean, DateTime, JSON, Integer, ForeignKey, Text, Float
from sqlalchemy.orm import relationship
from app.core.database import Base


class SSOProtocol(str, enum.Enum):
    SAML2 = "SAML2"
    OIDC = "OIDC"
    OAUTH2 = "OAUTH2"
    LDAP = "LDAP"


class SSOStatus(str, enum.Enum):
    ACTIVE = "ACTIVE"
    INACTIVE = "INACTIVE"
    TESTING = "TESTING"
    FAILED = "FAILED"


class WebhookEventType(str, enum.Enum):
    STUDENT_ENROLLMENT = "STUDENT_ENROLLMENT"
    STUDENT_DROPOUT = "STUDENT_DROPOUT"
    COURSE_REGISTRATION = "COURSE_REGISTRATION"
    EXAM_RESULT = "EXAM_RESULT"
    FEE_PAYMENT = "FEE_PAYMENT"
    FACULTY_UPDATE = "FACULTY_UPDATE"
    TIMETABLE_CHANGE = "TIMETABLE_CHANGE"
    CUSTOM = "CUSTOM"


class WebhookDeliveryStatus(str, enum.Enum):
    PENDING = "PENDING"
    DELIVERED = "DELIVERED"
    FAILED = "FAILED"
    RETRYING = "RETRYING"


class ERPSystem(str, enum.Enum):
    SAP = "SAP"
    ORACLE = "ORACLE"
    BANNER = "BANNER"
    PEOPLESOFT = "PEOPLESOFT"
    CUSTOM_SIS = "CUSTOM_SIS"
    SALESFORCE = "SALESFORCE"


class SSOIdentityProvider(Base):
    """SSO Identity Provider configuration per tenant (SAML2 / OIDC / OAuth2 / LDAP)."""
    __tablename__ = "sso_identity_providers"

    id = Column(String(64), primary_key=True)
    tenant_id = Column(String(32), ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False, index=True)
    name = Column(String(128), nullable=False)           # e.g., "Integral University Azure AD"
    protocol = Column(String(16), nullable=False, default=SSOProtocol.OIDC.value)
    status = Column(String(16), nullable=False, default=SSOStatus.INACTIVE.value)

    # OIDC/OAuth2 fields
    client_id = Column(String(512), nullable=True)
    client_secret_hash = Column(String(512), nullable=True)   # hashed — never stored plain
    discovery_url = Column(String(1024), nullable=True)       # e.g., /.well-known/openid-configuration
    authorization_endpoint = Column(String(1024), nullable=True)
    token_endpoint = Column(String(1024), nullable=True)
    userinfo_endpoint = Column(String(1024), nullable=True)
    jwks_uri = Column(String(1024), nullable=True)

    # SAML2 fields
    entity_id = Column(String(512), nullable=True)
    sso_url = Column(String(1024), nullable=True)
    slo_url = Column(String(1024), nullable=True)
    idp_certificate = Column(Text, nullable=True)

    # LDAP fields
    ldap_server = Column(String(256), nullable=True)
    ldap_port = Column(Integer, nullable=True, default=636)
    ldap_base_dn = Column(String(512), nullable=True)
    ldap_bind_dn = Column(String(512), nullable=True)

    # Attribute mapping (IdP field → ASTRA field)
    attribute_mapping = Column(JSON, default=lambda: {
        "email": "email",
        "name": "full_name",
        "role": "role",
        "department": "department_code"
    }, nullable=False)

    # Config
    is_default = Column(Boolean, default=False, nullable=False)
    allow_jit_provisioning = Column(Boolean, default=True, nullable=False)  # Just-In-Time user creation
    enforce_mfa = Column(Boolean, default=False, nullable=False)
    session_max_age_hours = Column(Integer, default=8, nullable=False)

    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    # Relationships
    tenant = relationship("Tenant", back_populates="sso_providers")


class ERPWebhookSubscription(Base):
    """ERP/SIS Webhook subscription — tenant declares which events they want to receive."""
    __tablename__ = "erp_webhook_subscriptions"

    id = Column(String(64), primary_key=True)
    tenant_id = Column(String(32), ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False, index=True)
    erp_system = Column(String(32), nullable=False, default=ERPSystem.CUSTOM_SIS.value)
    name = Column(String(128), nullable=False)
    description = Column(Text, nullable=True)

    # Events this subscription handles
    event_types = Column(JSON, default=list, nullable=False)  # List[WebhookEventType]

    # Endpoint (the ERP pushes to ASTRA's /webhooks/erp/{tenant_id}/{subscription_id})
    secret_token = Column(String(256), nullable=True)  # HMAC verification
    is_active = Column(Boolean, default=True, nullable=False)

    # Processing config
    auto_trigger_broadcast = Column(Boolean, default=False)   # auto broadcast on student enrollment
    auto_create_notice = Column(Boolean, default=False)       # auto notice on timetable change
    transform_template = Column(JSON, default=dict)           # JSONPath transforms

    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    # Relationships
    tenant = relationship("Tenant", back_populates="webhook_subscriptions")
    deliveries = relationship("WebhookDeliveryLog", back_populates="subscription", cascade="all, delete-orphan")


class WebhookDeliveryLog(Base):
    """Immutable log of every ERP webhook payload received by ASTRA."""
    __tablename__ = "webhook_delivery_logs"

    id = Column(String(64), primary_key=True)
    subscription_id = Column(String(64), ForeignKey("erp_webhook_subscriptions.id", ondelete="CASCADE"), nullable=False, index=True)
    tenant_id = Column(String(32), nullable=False, index=True)
    event_type = Column(String(64), nullable=False)
    payload = Column(JSON, nullable=False)
    headers = Column(JSON, default=dict)
    status = Column(String(16), nullable=False, default=WebhookDeliveryStatus.PENDING.value)
    processing_notes = Column(Text, nullable=True)
    actions_triggered = Column(JSON, default=list)  # ["BROADCAST_CREATED", "NOTICE_CREATED"]
    received_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    processed_at = Column(DateTime(timezone=True), nullable=True)
    http_status_code = Column(Integer, nullable=True)
    retry_count = Column(Integer, default=0)

    # Relationships
    subscription = relationship("ERPWebhookSubscription", back_populates="deliveries")


class APIRateLimitLog(Base):
    """Rate-limit audit log — tracks API usage per tenant for billing/throttle enforcement."""
    __tablename__ = "api_rate_limit_logs"

    id = Column(String(64), primary_key=True)
    tenant_id = Column(String(32), nullable=False, index=True)
    user_id = Column(String(64), nullable=True)
    endpoint = Column(String(256), nullable=False)
    method = Column(String(8), nullable=False)
    response_status = Column(Integer, nullable=False)
    response_time_ms = Column(Float, nullable=True)
    is_throttled = Column(Boolean, default=False, nullable=False)
    request_metadata = Column(JSON, default=dict)
    timestamp = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), index=True)
