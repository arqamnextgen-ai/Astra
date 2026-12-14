"""Phase 8: Enterprise Integration Schemas"""
from typing import Any, Dict, List, Optional
from datetime import datetime
from pydantic import BaseModel, Field


# ─────────────────────────────────────────────
# SSO Identity Provider
# ─────────────────────────────────────────────

class SSOProviderCreate(BaseModel):
    name: str = Field(..., min_length=3, max_length=128)
    protocol: str = Field(..., description="SAML2 | OIDC | OAUTH2 | LDAP")

    # OIDC fields
    client_id: Optional[str] = None
    client_secret: Optional[str] = None       # plaintext on write, hashed on store
    discovery_url: Optional[str] = None
    authorization_endpoint: Optional[str] = None
    token_endpoint: Optional[str] = None
    userinfo_endpoint: Optional[str] = None
    jwks_uri: Optional[str] = None

    # SAML2 fields
    entity_id: Optional[str] = None
    sso_url: Optional[str] = None
    slo_url: Optional[str] = None
    idp_certificate: Optional[str] = None

    # LDAP fields
    ldap_server: Optional[str] = None
    ldap_port: int = 636
    ldap_base_dn: Optional[str] = None
    ldap_bind_dn: Optional[str] = None

    attribute_mapping: Dict[str, str] = Field(default_factory=lambda: {
        "email": "email",
        "name": "full_name",
        "role": "role",
        "department": "department_code"
    })
    is_default: bool = False
    allow_jit_provisioning: bool = True
    enforce_mfa: bool = False
    session_max_age_hours: int = 8


class SSOProviderUpdate(BaseModel):
    name: Optional[str] = None
    status: Optional[str] = None
    attribute_mapping: Optional[Dict[str, str]] = None
    is_default: Optional[bool] = None
    allow_jit_provisioning: Optional[bool] = None
    enforce_mfa: Optional[bool] = None
    session_max_age_hours: Optional[int] = None


class SSOProviderResponse(BaseModel):
    id: str
    tenant_id: str
    name: str
    protocol: str
    status: str
    discovery_url: Optional[str] = None
    authorization_endpoint: Optional[str] = None
    token_endpoint: Optional[str] = None
    entity_id: Optional[str] = None
    sso_url: Optional[str] = None
    ldap_server: Optional[str] = None
    attribute_mapping: Dict[str, str]
    is_default: bool
    allow_jit_provisioning: bool
    enforce_mfa: bool
    session_max_age_hours: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class SSOTestResult(BaseModel):
    provider_id: str
    protocol: str
    success: bool
    latency_ms: float
    endpoint_reachable: bool
    certificate_valid: Optional[bool] = None
    claims_received: Optional[Dict[str, Any]] = None
    error: Optional[str] = None


# ─────────────────────────────────────────────
# ERP Webhook Subscription
# ─────────────────────────────────────────────

class WebhookSubscriptionCreate(BaseModel):
    erp_system: str = Field(..., description="SAP | ORACLE | BANNER | PEOPLESOFT | CUSTOM_SIS | SALESFORCE")
    name: str = Field(..., min_length=3, max_length=128)
    description: Optional[str] = None
    event_types: List[str] = Field(..., description="List of WebhookEventType values")
    secret_token: Optional[str] = None
    auto_trigger_broadcast: bool = False
    auto_create_notice: bool = False
    transform_template: Dict[str, Any] = Field(default_factory=dict)


class WebhookSubscriptionUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    event_types: Optional[List[str]] = None
    is_active: Optional[bool] = None
    auto_trigger_broadcast: Optional[bool] = None
    auto_create_notice: Optional[bool] = None
    transform_template: Optional[Dict[str, Any]] = None


class WebhookSubscriptionResponse(BaseModel):
    id: str
    tenant_id: str
    erp_system: str
    name: str
    description: Optional[str] = None
    event_types: List[str]
    is_active: bool
    auto_trigger_broadcast: bool
    auto_create_notice: bool
    transform_template: Dict[str, Any]
    created_at: datetime
    webhook_url: str   # ASTRA's inbound endpoint for the ERP to push to

    class Config:
        from_attributes = True


# ─────────────────────────────────────────────
# Webhook Delivery Log
# ─────────────────────────────────────────────

class WebhookDeliveryLogResponse(BaseModel):
    id: str
    subscription_id: str
    tenant_id: str
    event_type: str
    payload: Dict[str, Any]
    status: str
    processing_notes: Optional[str] = None
    actions_triggered: List[str]
    received_at: datetime
    processed_at: Optional[datetime] = None
    http_status_code: Optional[int] = None
    retry_count: int

    class Config:
        from_attributes = True


# ─────────────────────────────────────────────
# Inbound Webhook Payload (from ERP)
# ─────────────────────────────────────────────

class ERPWebhookPayload(BaseModel):
    event_type: str
    source_system: str
    tenant_code: Optional[str] = None   # ERP-side tenant identifier
    timestamp: Optional[str] = None
    data: Dict[str, Any] = Field(default_factory=dict)
    metadata: Dict[str, Any] = Field(default_factory=dict)


# ─────────────────────────────────────────────
# API Gateway Stats
# ─────────────────────────────────────────────

class APIGatewayStats(BaseModel):
    tenant_id: str
    period_hours: int
    total_requests: int
    throttled_requests: int
    avg_response_time_ms: float
    error_rate_percent: float
    top_endpoints: List[Dict[str, Any]]
    requests_by_hour: List[Dict[str, Any]]


# ─────────────────────────────────────────────
# Enterprise Integration Health Summary
# ─────────────────────────────────────────────

class EnterpriseHealthSummary(BaseModel):
    tenant_id: str
    sso_providers: int
    active_sso_providers: int
    webhook_subscriptions: int
    active_webhook_subscriptions: int
    total_webhooks_received: int
    webhooks_processed_24h: int
    webhooks_failed_24h: int
    api_requests_24h: int
    api_throttle_rate_24h: float
    integration_health_score: float   # 0–100
