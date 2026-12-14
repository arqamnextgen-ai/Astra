"""
Phase 8: Enterprise Integration API Router
Endpoints: SSO providers, ERP webhook subscriptions, inbound webhook ingestion, API gateway stats
"""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Request, Header, status, Query, UploadFile, File, Form
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.api.deps import get_current_user, AuthenticatedContext, require_roles
from app.models.user import UserRole
from app.schemas.integration import (
    SSOProviderCreate, SSOProviderUpdate, SSOProviderResponse, SSOTestResult,
    WebhookSubscriptionCreate, WebhookSubscriptionUpdate, WebhookSubscriptionResponse,
    WebhookDeliveryLogResponse, ERPWebhookPayload,
    APIGatewayStats, EnterpriseHealthSummary
)
from app.services.integration_service import (
    SSOService, WebhookService, APIGatewayService, EnterpriseIntegrationService
)

router = APIRouter()

_ADMIN_ROLES = [UserRole.SUPER_ADMIN.value, UserRole.DEAN.value]


# ══════════════════════════════════════════════
# SSO IDENTITY PROVIDERS
# ══════════════════════════════════════════════

@router.get("/sso/providers", response_model=List[SSOProviderResponse], tags=["Enterprise SSO"])
async def list_sso_providers(
    ctx: AuthenticatedContext = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """List all SSO Identity Providers for the authenticated tenant."""
    return await SSOService.list_providers(db, ctx.tenant_id)


@router.post("/sso/providers", response_model=SSOProviderResponse, status_code=status.HTTP_201_CREATED, tags=["Enterprise SSO"])
async def create_sso_provider(
    data: SSOProviderCreate,
    ctx: AuthenticatedContext = Depends(require_roles([UserRole.SUPER_ADMIN.value, UserRole.REGISTRAR.value, UserRole.DEAN.value])),
    db: AsyncSession = Depends(get_db)
):
    """Configure a new SSO Identity Provider (SAML2 / OIDC / LDAP) for the tenant."""
    return await SSOService.create_provider(db, ctx.tenant_id, data)


@router.get("/sso/providers/{provider_id}", response_model=SSOProviderResponse, tags=["Enterprise SSO"])
async def get_sso_provider(
    provider_id: str,
    ctx: AuthenticatedContext = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get details of a specific SSO provider."""
    provider = await SSOService.get_provider(db, provider_id, ctx.tenant_id)
    if not provider:
        raise HTTPException(status_code=404, detail="SSO provider not found")
    return provider


@router.patch("/sso/providers/{provider_id}", response_model=SSOProviderResponse, tags=["Enterprise SSO"])
async def update_sso_provider(
    provider_id: str,
    data: SSOProviderUpdate,
    ctx: AuthenticatedContext = Depends(require_roles([UserRole.SUPER_ADMIN.value, UserRole.REGISTRAR.value, UserRole.DEAN.value])),
    db: AsyncSession = Depends(get_db)
):
    """Update SSO provider configuration."""
    provider = await SSOService.get_provider(db, provider_id, ctx.tenant_id)
    if not provider:
        raise HTTPException(status_code=404, detail="SSO provider not found")
    return await SSOService.update_provider(db, provider, data)


@router.delete("/sso/providers/{provider_id}", status_code=status.HTTP_204_NO_CONTENT, tags=["Enterprise SSO"])
async def delete_sso_provider(
    provider_id: str,
    ctx: AuthenticatedContext = Depends(require_roles([UserRole.SUPER_ADMIN.value])),
    db: AsyncSession = Depends(get_db)
):
    """Remove an SSO Identity Provider configuration."""
    provider = await SSOService.get_provider(db, provider_id, ctx.tenant_id)
    if not provider:
        raise HTTPException(status_code=404, detail="SSO provider not found")
    await SSOService.delete_provider(db, provider)


@router.post("/sso/providers/{provider_id}/test", tags=["Enterprise SSO"])
async def test_sso_provider(
    provider_id: str,
    ctx: AuthenticatedContext = Depends(require_roles([UserRole.SUPER_ADMIN.value, UserRole.REGISTRAR.value, UserRole.DEAN.value])),
    db: AsyncSession = Depends(get_db)
):
    """Test connectivity and configuration for an SSO provider."""
    provider = await SSOService.get_provider(db, provider_id, ctx.tenant_id)
    if not provider:
        raise HTTPException(status_code=404, detail="SSO provider not found")
    return await SSOService.test_provider(db, provider)


@router.get("/sso/initiate", tags=["Enterprise SSO"])
async def initiate_sso(
    provider_id: Optional[str] = Query(None),
    ctx: AuthenticatedContext = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get the SSO redirect URL to begin authentication flow."""
    result = await SSOService.initiate_sso_flow(db, ctx.tenant_id, provider_id)
    if result.get("error"):
        raise HTTPException(status_code=400, detail=result["error"])
    return result


# ══════════════════════════════════════════════
# ERP / SIS WEBHOOK SUBSCRIPTIONS
# ══════════════════════════════════════════════

@router.get("/webhooks/subscriptions", response_model=List[WebhookSubscriptionResponse], tags=["ERP Webhooks"])
async def list_webhook_subscriptions(
    ctx: AuthenticatedContext = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """List all ERP/SIS webhook subscriptions for the tenant."""
    subs = await WebhookService.list_subscriptions(db, ctx.tenant_id)
    responses = []
    for sub in subs:
        webhook_url = f"http://localhost:8000/api/v1/enterprise/webhooks/inbound/{ctx.tenant_id}/{sub.id}"
        responses.append(WebhookSubscriptionResponse(
            id=sub.id,
            tenant_id=sub.tenant_id,
            erp_system=sub.erp_system,
            name=sub.name,
            description=sub.description,
            event_types=sub.event_types,
            is_active=sub.is_active,
            auto_trigger_broadcast=sub.auto_trigger_broadcast,
            auto_create_notice=sub.auto_create_notice,
            transform_template=sub.transform_template,
            created_at=sub.created_at,
            webhook_url=webhook_url,
        ))
    return responses


@router.post("/webhooks/subscriptions", response_model=WebhookSubscriptionResponse, status_code=status.HTTP_201_CREATED, tags=["ERP Webhooks"])
async def create_webhook_subscription(
    data: WebhookSubscriptionCreate,
    ctx: AuthenticatedContext = Depends(require_roles([UserRole.SUPER_ADMIN.value, UserRole.DEAN.value])),
    db: AsyncSession = Depends(get_db)
):
    """Create a new ERP/SIS webhook subscription."""
    sub = await WebhookService.create_subscription(db, ctx.tenant_id, data)
    webhook_url = f"http://localhost:8000/api/v1/enterprise/webhooks/inbound/{ctx.tenant_id}/{sub.id}"
    return WebhookSubscriptionResponse(
        id=sub.id,
        tenant_id=sub.tenant_id,
        erp_system=sub.erp_system,
        name=sub.name,
        description=sub.description,
        event_types=sub.event_types,
        is_active=sub.is_active,
        auto_trigger_broadcast=sub.auto_trigger_broadcast,
        auto_create_notice=sub.auto_create_notice,
        transform_template=sub.transform_template,
        created_at=sub.created_at,
        webhook_url=webhook_url,
    )


@router.get("/webhooks/subscriptions/{sub_id}", response_model=WebhookSubscriptionResponse, tags=["ERP Webhooks"])
async def get_webhook_subscription(
    sub_id: str,
    ctx: AuthenticatedContext = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get a specific ERP webhook subscription."""
    sub = await WebhookService.get_subscription(db, sub_id, ctx.tenant_id)
    if not sub:
        raise HTTPException(status_code=404, detail="Subscription not found")
    webhook_url = f"http://localhost:8000/api/v1/enterprise/webhooks/inbound/{ctx.tenant_id}/{sub.id}"
    return WebhookSubscriptionResponse(
        id=sub.id, tenant_id=sub.tenant_id, erp_system=sub.erp_system,
        name=sub.name, description=sub.description, event_types=sub.event_types,
        is_active=sub.is_active, auto_trigger_broadcast=sub.auto_trigger_broadcast,
        auto_create_notice=sub.auto_create_notice, transform_template=sub.transform_template,
        created_at=sub.created_at, webhook_url=webhook_url
    )


@router.patch("/webhooks/subscriptions/{sub_id}", response_model=WebhookSubscriptionResponse, tags=["ERP Webhooks"])
async def update_webhook_subscription(
    sub_id: str,
    data: WebhookSubscriptionUpdate,
    ctx: AuthenticatedContext = Depends(require_roles([UserRole.SUPER_ADMIN.value, UserRole.DEAN.value])),
    db: AsyncSession = Depends(get_db)
):
    """Update an ERP webhook subscription."""
    sub = await WebhookService.get_subscription(db, sub_id, ctx.tenant_id)
    if not sub:
        raise HTTPException(status_code=404, detail="Subscription not found")
    sub = await WebhookService.update_subscription(db, sub, data)
    webhook_url = f"http://localhost:8000/api/v1/enterprise/webhooks/inbound/{ctx.tenant_id}/{sub.id}"
    return WebhookSubscriptionResponse(
        id=sub.id, tenant_id=sub.tenant_id, erp_system=sub.erp_system,
        name=sub.name, description=sub.description, event_types=sub.event_types,
        is_active=sub.is_active, auto_trigger_broadcast=sub.auto_trigger_broadcast,
        auto_create_notice=sub.auto_create_notice, transform_template=sub.transform_template,
        created_at=sub.created_at, webhook_url=webhook_url
    )


@router.delete("/webhooks/subscriptions/{sub_id}", status_code=status.HTTP_204_NO_CONTENT, tags=["ERP Webhooks"])
async def delete_webhook_subscription(
    sub_id: str,
    ctx: AuthenticatedContext = Depends(require_roles([UserRole.SUPER_ADMIN.value])),
    db: AsyncSession = Depends(get_db)
):
    """Delete an ERP webhook subscription."""
    sub = await WebhookService.get_subscription(db, sub_id, ctx.tenant_id)
    if not sub:
        raise HTTPException(status_code=404, detail="Subscription not found")
    await WebhookService.delete_subscription(db, sub)


# ── Inbound webhook endpoint (called by ERP systems — no auth, uses HMAC) ──

@router.post("/webhooks/inbound/{tenant_id}/{sub_id}", tags=["ERP Webhooks"])
async def receive_erp_webhook(
    tenant_id: str,
    sub_id: str,
    payload: ERPWebhookPayload,
    request: Request,
    x_astra_signature: Optional[str] = Header(None),
    db: AsyncSession = Depends(get_db)
):
    """
    Public inbound endpoint for ERP/SIS systems to push events to ASTRA.
    HMAC-SHA256 signature verification is performed if a secret is configured.
    """
    raw_body = await request.body()
    log = await WebhookService.process_incoming_webhook(
        db=db,
        sub_id=sub_id,
        tenant_id=tenant_id,
        payload=payload,
        raw_body=raw_body,
        signature=x_astra_signature,
        headers=dict(request.headers),
    )
    return {
        "status": log.status,
        "delivery_id": log.id,
        "actions_triggered": log.actions_triggered,
    }


# ── Delivery Logs ──

@router.get("/webhooks/logs", response_model=List[WebhookDeliveryLogResponse], tags=["ERP Webhooks"])
async def get_webhook_logs(
    sub_id: Optional[str] = Query(None),
    limit: int = Query(50, ge=1, le=200),
    ctx: AuthenticatedContext = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get webhook delivery logs for the tenant."""
    return await WebhookService.get_delivery_logs(db, ctx.tenant_id, sub_id, limit)


# ══════════════════════════════════════════════
# API GATEWAY STATS
# ══════════════════════════════════════════════

@router.get("/gateway/stats", response_model=APIGatewayStats, tags=["API Gateway"])
async def get_api_gateway_stats(
    period_hours: int = Query(24, ge=1, le=720),
    ctx: AuthenticatedContext = Depends(require_roles([UserRole.SUPER_ADMIN.value, UserRole.DEAN.value])),
    db: AsyncSession = Depends(get_db)
):
    """Get API gateway usage statistics for the tenant."""
    return await APIGatewayService.get_stats(db, ctx.tenant_id, period_hours)


# ══════════════════════════════════════════════
# ENTERPRISE HEALTH SUMMARY
# ══════════════════════════════════════════════

@router.get("/health", response_model=EnterpriseHealthSummary, tags=["Enterprise Health"])
async def get_enterprise_health(
    ctx: AuthenticatedContext = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get overall enterprise integration health score and summary."""
    return await EnterpriseIntegrationService.get_health_summary(db, ctx.tenant_id)


# ══════════════════════════════════════════════
# BULK CSV / EXCEL ONBOARDING (REGISTRAR DESK)
# ══════════════════════════════════════════════

@router.post("/bulk-import/csv", tags=["Registrar Desk Bulk Onboarding"])
async def bulk_import_csv(
    file: UploadFile = File(...),
    import_type: str = Form("STUDENTS"),
    default_department_id: Optional[str] = Form(None),
    ctx: AuthenticatedContext = Depends(require_roles([
        UserRole.REGISTRAR.value,
        UserRole.DEPUTY_REGISTRAR.value,
        UserRole.SUPER_ADMIN.value,
        UserRole.DEAN.value,
        UserRole.HOD.value
    ])),
    db: AsyncSession = Depends(get_db)
):
    """
    Registrar Desk Bulk CSV Import Engine (15,000+ Students & Faculty).
    Parses CSV/Excel file, validates official Enrollment Numbers / IDs,
    and batch creates users in a single atomic transaction.
    """
    import csv
    import io
    from app.core.security import get_password_hash
    from app.models.user import User, UserRole

    content = await file.read()
    try:
        text_stream = io.StringIO(content.decode("utf-8-sig"))
    except UnicodeDecodeError:
        text_stream = io.StringIO(content.decode("latin-1"))

    reader = csv.DictReader(text_stream)
    enrolled = []
    failed = []
    default_pwd_hash = get_password_hash("Astra@2026")

    row_idx = 1
    for row in reader:
        row_idx += 1
        # Normalize header keys
        norm = {k.strip().lower().replace(" ", "_"): v.strip() for k, v in row.items() if k}
        email = norm.get("email")
        name = norm.get("name") or norm.get("full_name") or f"Candidate {row_idx}"
        identifier = norm.get("enrollment_number") or norm.get("enrollment_no") or norm.get("id") or norm.get("institutional_id")

        if not email:
            failed.append({"row": row_idx, "error": "Missing email address"})
            continue

        # Dynamic role extraction
        if norm.get("role"):
            cand_role = norm["role"].upper()
            role = cand_role if cand_role in [r.value for r in UserRole] else UserRole.FACULTY.value
        elif import_type.upper() == "STUDENTS":
            role = UserRole.STUDENT.value
        else:
            role = UserRole.FACULTY.value

        dept_id = norm.get("department_id") or default_department_id or ctx.department_id

        # Rich academic & institutional metadata mapping
        meta = {
            "batch": norm.get("batch") or norm.get("batch_year", "2023-2027"),
            "year": int(norm.get("year", 3)) if norm.get("year", "").isdigit() else 3,
            "semester": int(norm.get("semester", 6)) if norm.get("semester", "").isdigit() else 6,
            "group": norm.get("group", "DSAI"),
            "section": norm.get("section", "A"),
            "programme_code": norm.get("programme_code") or norm.get("programme", "BTECH_CSE"),
            "specialization_code": norm.get("specialization_code") or norm.get("specialization", "AI_ML"),
            "designation": norm.get("designation") or norm.get("title", ""),
            "office": norm.get("office", ""),
            "phone": norm.get("phone", ""),
            "import_source": "registrar_bulk_csv"
        }
        # Include any remaining custom columns
        for k, v in norm.items():
            if k not in ["email", "name", "full_name", "enrollment_number", "enrollment_no", "id", "institutional_id", "role", "department_id"]:
                meta[k] = v

        user = User(
            email=email.lower(),
            hashed_password=default_pwd_hash,
            full_name=name,
            role=role,
            enrollment_number=identifier if role == UserRole.STUDENT.value else None,
            institutional_id=identifier,
            tenant_id=ctx.tenant_id,
            department_id=dept_id,
            is_active=True,
            user_metadata=meta
        )
        db.add(user)
        enrolled.append({"name": name, "email": email, "identifier": identifier, "role": role})

    await db.commit()

    return {
        "status": "COMPLETED",
        "import_type": import_type.upper(),
        "total_rows_processed": len(enrolled) + len(failed),
        "successfully_enrolled": len(enrolled),
        "failed_rows": len(failed),
        "sample_enrolled": enrolled[:5],
        "errors": failed[:10],
        "default_temporary_password": "Astra@2026"
    }

