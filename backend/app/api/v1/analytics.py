from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.api.deps import get_current_user, AuthenticatedContext
from app.schemas.analytics import (
    InstitutionalAnalyticsResponse,
    DailyBriefResponse,
    NAACAuditReportResponse
)
from app.services.analytics_service import InstitutionalAnalyticsService

router = APIRouter()

@router.get("/dashboard", response_model=InstitutionalAnalyticsResponse)
async def get_institutional_analytics(
    ctx: AuthenticatedContext = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Retrieve real-time institutional dashboard KPIs, broadcast reach,
    grievance SLA compliance, venue occupancy, and conflict prevention metrics.
    """
    return await InstitutionalAnalyticsService.get_dashboard_analytics(
        db=db,
        tenant_id=ctx.tenant_id
    )

@router.get("/daily-brief", response_model=DailyBriefResponse)
async def get_daily_brief(
    ctx: AuthenticatedContext = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Retrieve personalized daily morning brief for the authenticated user,
    including today's lecture schedule, priority notices, deadlines, and smart AI reminders.
    """
    return await InstitutionalAnalyticsService.get_daily_brief(
        db=db,
        tenant_id=ctx.tenant_id,
        user_id=ctx.user_id,
        user_role=ctx.role,
        user_name=getattr(ctx, "full_name", "Student")
    )

@router.get("/naac-audit-report", response_model=NAACAuditReportResponse)
async def get_naac_audit_report(
    ctx: AuthenticatedContext = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Generate 1-Click Institutional Accreditation (NAAC Criterion 1-4) Audit Report
    with real-time metric aggregates, conflict detection rates, and grievance SLA stats.
    """
    return await InstitutionalAnalyticsService.generate_naac_audit_report(
        db=db,
        tenant_id=ctx.tenant_id
    )

