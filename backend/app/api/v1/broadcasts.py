from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from app.core.database import get_db
from app.api.deps import get_current_user, require_roles, AuthenticatedContext
from app.models.user import UserRole, Department, User
from app.models.notice import Notice
from app.models.broadcast import BroadcastJob, BroadcastStatus
from app.models.academic import (
    Programme, Specialization, AcademicCourse, AudienceSegment
)
from app.schemas.broadcast import (
    BroadcastPreviewRequest,
    BroadcastPreviewResponse,
    BroadcastExecuteRequest,
    BroadcastJobResponse,
    BroadcastJobDetailResponse,
    BroadcastRecipientLogResponse,
    BroadcastAnalyticsResponse,
    AudienceQueryRequest,
    AudienceResolutionResponse,
    RecipientSample,
    SaveAudienceSegmentRequest,
    AudienceSegmentResponse,
    AIEmailGenerateRequest,
    AIEmailGenerateResponse,
    SendTestEmailRequest,
    RecommendAudienceResponse,
    AcademicMetaResponse
)
from app.services.broadcast_service import SmartBroadcastService
from app.services.audience_service import AudienceEngine, mask_email
from app.services.ai_email_service import AIEmailComposer

router = APIRouter()

BROADCAST_ROLES = [
    UserRole.CHANCELLOR.value,
    UserRole.PRO_CHANCELLOR.value,
    UserRole.VICE_CHANCELLOR.value,
    UserRole.REGISTRAR.value,
    UserRole.DEPUTY_REGISTRAR.value,
    UserRole.COE.value,
    UserRole.FACULTY.value,
    UserRole.HOD.value,
    UserRole.DEAN.value,
    UserRole.SUPER_ADMIN.value,
]
EXECUTE_ROLES = [
    UserRole.CHANCELLOR.value,
    UserRole.PRO_CHANCELLOR.value,
    UserRole.VICE_CHANCELLOR.value,
    UserRole.REGISTRAR.value,
    UserRole.DEPUTY_REGISTRAR.value,
    UserRole.COE.value,
    UserRole.FACULTY.value,
    UserRole.HOD.value,
    UserRole.DEAN.value,
    UserRole.SUPER_ADMIN.value,
]

@router.post("/preview", response_model=BroadcastPreviewResponse)
async def preview_broadcast(
    req: BroadcastPreviewRequest,
    ctx: AuthenticatedContext = Depends(require_roles(BROADCAST_ROLES)),
    db: AsyncSession = Depends(get_db)
):
    """
    Compute 3W (WHO, WHERE, WHEN) recommendation, demographic breakdown, 
    and channel-specific rendered content previews with AI email composer.
    """
    notice_res = await db.execute(
        select(Notice).where(Notice.id == req.notice_id, Notice.tenant_id == ctx.tenant_id)
    )
    notice = notice_res.scalar_one_or_none()
    if not notice:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Notice not found in current tenant")

    # Enforce RBAC on filter if provided
    if req.target_filter:
        allowed, err = AudienceEngine.check_user_audience_permissions(ctx.user, req.target_filter)
        if not allowed:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail=err)

    preview = await SmartBroadcastService.compute_3w_preview(
        db=db,
        tenant_id=ctx.tenant_id,
        notice=notice,
        custom_filter=req.target_filter,
        requested_channels=req.channels,
        caller=ctx.user,
        email_tone=req.email_tone
    )
    return preview

@router.post("/execute", response_model=BroadcastJobResponse)
async def execute_broadcast(
    req: BroadcastExecuteRequest,
    ctx: AuthenticatedContext = Depends(require_roles(EXECUTE_ROLES)),
    db: AsyncSession = Depends(get_db)
):
    """
    Execute authorized broadcast dispatch across selected channels with human-in-the-loop approval.
    Creates BroadcastJob and granular BroadcastRecipientLog entries for every audience member.
    """
    notice_res = await db.execute(
        select(Notice).where(Notice.id == req.notice_id, Notice.tenant_id == ctx.tenant_id)
    )
    notice = notice_res.scalar_one_or_none()
    if not notice:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Notice not found in current tenant")

    # RBAC permissions check
    target_filter = req.target_filter or {}
    allowed, err = AudienceEngine.check_user_audience_permissions(ctx.user, target_filter)
    if not allowed:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail=err)

    job = await SmartBroadcastService.execute_broadcast(
        db=db,
        tenant_id=ctx.tenant_id,
        caller_user=ctx.user,
        notice=notice,
        channels=req.channels,
        target_filter=req.target_filter,
        custom_content=req.custom_content,
        scheduled_at=req.scheduled_at,
        attachments=req.attachments
    )
    job.notice_title = notice.title
    return job

@router.post("/audience/resolve", response_model=AudienceResolutionResponse)
async def resolve_audience(
    req: AudienceQueryRequest,
    ctx: AuthenticatedContext = Depends(require_roles(BROADCAST_ROLES)),
    db: AsyncSession = Depends(get_db)
):
    """
    Real-time audience resolution with cascading filters and natural language understanding.
    Computes recipient count, returns masked recipient sample, criteria explanation, and safety warnings.
    """
    filter_data = req.model_dump(exclude_none=True)

    # If natural language prompt was supplied, parse it
    if req.natural_language_prompt:
        nl_parsed = AudienceEngine.parse_natural_language_audience(req.natural_language_prompt)
        # Merge nl_parsed into filter_data
        for k, v in nl_parsed.items():
            if k not in filter_data or not filter_data[k]:
                filter_data[k] = v

    try:
        matched_users = await AudienceEngine.resolve_recipients(
            db=db,
            tenant_id=ctx.tenant_id,
            caller=ctx.user,
            target_filter=filter_data
        )
    except PermissionError as pe:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail=str(pe))

    count = len(matched_users)
    explanation = AudienceEngine.generate_explanation(filter_data, count)

    sample_recipients = [
        RecipientSample(
            id=str(u.id),
            name=u.full_name,
            email=mask_email(u.email),
            role=u.role,
            department_name=(u.user_metadata or {}).get("department_name") or u.department_id,
            programme_name=(u.user_metadata or {}).get("programme_code"),
            year=(u.user_metadata or {}).get("year"),
            section=(u.user_metadata or {}).get("section"),
            group=(u.user_metadata or {}).get("group")
        )
        for u in matched_users[:15]
    ]

    return AudienceResolutionResponse(
        recipient_count=count,
        criteria_summary=explanation["criteria_summary"],
        is_broad_audience=explanation["is_broad_audience"],
        is_entire_institution=explanation["is_entire_institution"],
        warning=explanation["warning"],
        sample_recipients=sample_recipients,
        parsed_filter=filter_data
    )

@router.get("/audience/metadata", response_model=AcademicMetaResponse)
async def get_academic_metadata(
    ctx: AuthenticatedContext = Depends(require_roles(BROADCAST_ROLES)),
    db: AsyncSession = Depends(get_db)
):
    """
    Returns available academic structure for cascading filters:
    Departments, Programmes, Specializations, Courses, Groups, Sections, Batches.
    """
    tenant_id = ctx.tenant_id

    # Departments
    depts_res = await db.execute(select(Department).where(Department.tenant_id == tenant_id))
    depts = [
        {"id": d.id, "name": d.name, "code": d.code}
        for d in depts_res.scalars().all()
    ]

    # Programmes
    prog_res = await db.execute(select(Programme).where(Programme.tenant_id == tenant_id))
    progs = [
        {"id": p.id, "name": p.name, "code": p.code, "department_id": p.department_id, "duration_years": p.duration_years, "total_semesters": p.total_semesters}
        for p in prog_res.scalars().all()
    ]

    # Specializations
    spec_res = await db.execute(select(Specialization).where(Specialization.tenant_id == tenant_id))
    specs = [
        {"id": s.id, "name": s.name, "code": s.code, "programme_id": s.programme_id}
        for s in spec_res.scalars().all()
    ]

    # Courses
    crs_res = await db.execute(select(AcademicCourse).where(AcademicCourse.tenant_id == tenant_id))
    courses = [
        {"id": c.id, "name": c.name, "code": c.code, "department_id": c.department_id, "programme_id": c.programme_id}
        for c in crs_res.scalars().all()
    ]

    groups = ["DSAI", "CCAI", "CSE-A", "CSE-B", "CSE-C", "BCA-A", "BCA-B", "ECE-A", "ME-A"]
    sections = ["A", "B", "C", "D"]
    batches = ["2022-2026", "2023-2027", "2024-2028", "2025-2029"]

    return AcademicMetaResponse(
        departments=depts,
        programmes=progs,
        specializations=specs,
        courses=courses,
        groups=groups,
        sections=sections,
        batches=batches
    )

@router.post("/audience/segments", response_model=AudienceSegmentResponse)
async def save_audience_segment(
    req: SaveAudienceSegmentRequest,
    ctx: AuthenticatedContext = Depends(require_roles([
        UserRole.REGISTRAR.value,
        UserRole.DEPUTY_REGISTRAR.value,
        UserRole.VICE_CHANCELLOR.value,
        UserRole.CHANCELLOR.value,
        UserRole.HOD.value,
        UserRole.DEAN.value,
        UserRole.SUPER_ADMIN.value
    ])),
    db: AsyncSession = Depends(get_db)
):
    """
    Save reusable dynamic audience segment.
    Stores filter criteria rules (NOT frozen emails) ensuring lists stay fresh.
    """
    seg = AudienceSegment(
        tenant_id=ctx.tenant_id,
        created_by=ctx.user.id,
        name=req.name,
        description=req.description,
        filter_rules=req.filter_rules,
        is_system_preset=False
    )
    db.add(seg)
    await db.commit()
    await db.refresh(seg)
    return seg

@router.get("/audience/segments", response_model=List[AudienceSegmentResponse])
async def list_audience_segments(
    ctx: AuthenticatedContext = Depends(require_roles(BROADCAST_ROLES)),
    db: AsyncSession = Depends(get_db)
):
    """List reusable saved audience segments for current tenant."""
    result = await db.execute(
        select(AudienceSegment).where(AudienceSegment.tenant_id == ctx.tenant_id).order_by(desc(AudienceSegment.created_at))
    )
    return result.scalars().all()

@router.post("/ai/generate-email", response_model=AIEmailGenerateResponse)
async def generate_email_content(
    req: AIEmailGenerateRequest,
    ctx: AuthenticatedContext = Depends(require_roles(BROADCAST_ROLES)),
    db: AsyncSession = Depends(get_db)
):
    """
    Generate professional, grounded university email subject and body
    using notice data or manual notice content. Zero hallucinations.
    """
    title = req.title or ""
    content = req.content or ""
    urgency = req.urgency or "MEDIUM"
    category = req.category or "ACADEMIC"
    event_date = req.event_date
    deadline_date = req.deadline_date
    venue = req.venue

    if req.notice_id:
        notice_res = await db.execute(
            select(Notice).where(Notice.id == req.notice_id, Notice.tenant_id == ctx.tenant_id)
        )
        notice = notice_res.scalar_one_or_none()
        if notice:
            title = notice.title
            content = notice.raw_content
            urgency = notice.urgency
            category = notice.category
            event_date = notice.event_date.strftime("%B %d, %Y") if notice.event_date else None
            deadline_date = notice.deadline_date.strftime("%B %d, %Y") if notice.deadline_date else None
            venue = notice.venue

    result = await AIEmailComposer.generate_email_content(
        notice_title=title,
        notice_content=content,
        urgency=urgency,
        category=category,
        tone=req.tone or "Academic",
        tenant_name=ctx.tenant.name if ctx.tenant else "University Administration",
        event_date=event_date,
        deadline_date=deadline_date,
        venue=venue,
        course_name=req.course_name
    )

    return AIEmailGenerateResponse(
        subject=result["subject"],
        html=result["html"],
        text=result["text"]
    )

@router.post("/ai/recommend-audience/{notice_id}", response_model=RecommendAudienceResponse)
async def recommend_notice_audience(
    notice_id: str,
    ctx: AuthenticatedContext = Depends(require_roles(BROADCAST_ROLES)),
    db: AsyncSession = Depends(get_db)
):
    """
    Intelligently analyzes notice circular text to recommend audience filters
    with confidence rating and reasoning.
    """
    notice_res = await db.execute(
        select(Notice).where(Notice.id == notice_id, Notice.tenant_id == ctx.tenant_id)
    )
    notice = notice_res.scalar_one_or_none()
    if not notice:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Notice not found")

    rec = AIEmailComposer.recommend_audience_from_notice(notice)
    return RecommendAudienceResponse(
        recommended_filter=rec["recommended_filter"],
        confidence=rec["confidence"],
        reason=rec["reason"]
    )

@router.post("/test-email")
async def send_test_email(
    req: SendTestEmailRequest,
    ctx: AuthenticatedContext = Depends(require_roles(BROADCAST_ROLES)),
    db: AsyncSession = Depends(get_db)
):
    """
    Sends a test broadcast email exclusively to the verified caller's email inbox.
    Includes rate limit protection.
    """
    notice_res = await db.execute(
        select(Notice).where(Notice.id == req.notice_id, Notice.tenant_id == ctx.tenant_id)
    )
    notice = notice_res.scalar_one_or_none()
    if not notice:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Notice not found")

    res = await SmartBroadcastService.send_test_email(
        db=db,
        tenant_id=ctx.tenant_id,
        caller_user=ctx.user,
        notice=notice,
        custom_content=req.custom_content
    )
    if res.get("status") == "RATE_LIMITED":
        raise HTTPException(status_code=status.HTTP_429_TOO_MANY_REQUESTS, detail=res.get("error"))

    return res

@router.get("/history", response_model=List[BroadcastJobResponse])
async def list_broadcast_history(
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    ctx: AuthenticatedContext = Depends(require_roles(BROADCAST_ROLES)),
    db: AsyncSession = Depends(get_db)
):
    """Fetch past broadcast dispatches with delivery metrics."""
    jobs = await SmartBroadcastService.get_broadcast_history(
        db=db,
        tenant_id=ctx.tenant_id,
        limit=limit,
        offset=offset
    )
    for j in jobs:
        if j.notice:
            j.notice_title = j.notice.title
    return jobs

@router.get("/analytics/summary", response_model=BroadcastAnalyticsResponse)
async def get_broadcast_analytics(
    ctx: AuthenticatedContext = Depends(require_roles(BROADCAST_ROLES)),
    db: AsyncSession = Depends(get_db)
):
    """Aggregate broadcast telemetry (delivery rates, channel counts, open rates)."""
    return await SmartBroadcastService.get_broadcast_analytics(db=db, tenant_id=ctx.tenant_id)

@router.get("/{job_id}", response_model=BroadcastJobDetailResponse)
async def get_broadcast_job_detail(
    job_id: str,
    ctx: AuthenticatedContext = Depends(require_roles(BROADCAST_ROLES)),
    db: AsyncSession = Depends(get_db)
):
    """Retrieve details of a single broadcast job."""
    job = await SmartBroadcastService.get_job_by_id(db=db, tenant_id=ctx.tenant_id, job_id=job_id)
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Broadcast job not found")
    
    if job.notice:
        job.notice_title = job.notice.title
    
    sample_logs = await SmartBroadcastService.get_recipient_logs(
        db=db,
        tenant_id=ctx.tenant_id,
        job_id=job_id,
        limit=10,
        offset=0
    )
    job.recipients_sample = sample_logs
    return job

@router.get("/{job_id}/recipients", response_model=List[BroadcastRecipientLogResponse])
async def get_broadcast_recipient_logs(
    job_id: str,
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    ctx: AuthenticatedContext = Depends(require_roles(BROADCAST_ROLES)),
    db: AsyncSession = Depends(get_db)
):
    """Retrieve granular recipient-level delivery and engagement audit logs."""
    logs = await SmartBroadcastService.get_recipient_logs(
        db=db,
        tenant_id=ctx.tenant_id,
        job_id=job_id,
        limit=limit,
        offset=offset
    )
    return logs
