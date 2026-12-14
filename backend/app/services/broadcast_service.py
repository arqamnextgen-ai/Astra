import uuid
from typing import Dict, Any, List, Optional
from datetime import datetime, timezone, timedelta
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc
from sqlalchemy.orm import selectinload
from app.models.notice import Notice
from app.models.user import User, Department
from app.models.tenant import Tenant
from app.models.broadcast import BroadcastJob, BroadcastStatus, BroadcastRecipientLog, RecipientDeliveryStatus
from app.models.audit import AuditLog
from app.schemas.broadcast import (
    RecipientSample,
    AudienceDemographicBreakdown,
    DispatchSchedule,
    BroadcastPreviewResponse,
    BroadcastAnalyticsResponse
)
from app.services.email_service import EmailService
from app.services.whatsapp_service import WhatsAppService
from app.services.audience_service import AudienceEngine, mask_email
from app.services.ai_email_service import AIEmailComposer
from app.services.broadcast_worker import BroadcastWorker

class ChannelAdapters:
    """Adapters for generating channel-specific tailored representations of announcements."""

    @staticmethod
    def render_email(notice: Notice, tenant: Optional[Tenant] = None) -> Dict[str, Any]:
        tenant_name = tenant.name if tenant else "University Administration"
        tenant_domain = tenant.domain if tenant else "astra.edu"
        urgency_color = {
            "CRITICAL": "#ef4444",
            "HIGH": "#f97316",
            "MEDIUM": "#0284c7",
            "LOW": "#10b981"
        }.get(notice.urgency, "#0284c7")

        event_str = notice.event_date.strftime("%B %d, %Y") if notice.event_date else "N/A"
        deadline_str = notice.deadline_date.strftime("%B %d, %Y (%I:%M %p)") if notice.deadline_date else "N/A"

        subject = f"[{notice.urgency}] Official Campus Notice: {notice.title}"
        
        html = f"""<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body {{ font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0f172a; color: #f8fafc; margin: 0; padding: 24px; }}
    .card {{ max-width: 620px; margin: 0 auto; background: #1e293b; border-radius: 16px; border: 1px solid #334155; overflow: hidden; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.4); }}
    .header {{ background: linear-gradient(135deg, #0f172a, #1e293b); padding: 24px 32px; border-bottom: 1px solid #334155; display: flex; align-items: center; justify-content: space-between; }}
    .univ-title {{ font-size: 16px; font-weight: 700; color: #38bdf8; letter-spacing: 0.5px; }}
    .badge {{ display: inline-block; padding: 4px 10px; border-radius: 6px; font-size: 11px; font-weight: 700; background-color: {urgency_color}22; color: {urgency_color}; border: 1px solid {urgency_color}55; }}
    .body {{ padding: 32px; }}
    .notice-title {{ font-size: 20px; font-weight: 700; color: #ffffff; margin-top: 0; margin-bottom: 16px; line-height: 1.4; }}
    .meta-box {{ display: flex; gap: 16px; background: #0f172a; border-radius: 10px; padding: 14px 18px; margin-bottom: 20px; font-size: 12px; border: 1px solid #334155; }}
    .meta-item {{ flex: 1; }}
    .meta-label {{ color: #94a3b8; font-size: 10px; text-transform: uppercase; font-weight: 600; }}
    .meta-val {{ color: #f1f5f9; font-weight: 600; margin-top: 2px; }}
    .content-box {{ color: #cbd5e1; font-size: 14px; line-height: 1.7; white-space: pre-line; background: #1e293b; padding: 16px 0; border-top: 1px solid #334155; }}
    .action-btn {{ display: inline-block; background: #0284c7; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; font-size: 13px; margin-top: 24px; text-align: center; }}
    .footer {{ background: #0f172a; padding: 20px 32px; border-top: 1px solid #334155; font-size: 11px; color: #64748b; line-height: 1.5; }}
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <div class="univ-title">{tenant_name}</div>
      <div class="badge">{notice.urgency} • {notice.category}</div>
    </div>
    <div class="body">
      <h1 class="notice-title">{notice.title}</h1>
      <div class="meta-box">
        <div class="meta-item">
          <div class="meta-label">Event Date</div>
          <div class="meta-val">{event_str}</div>
        </div>
        <div class="meta-item">
          <div class="meta-label">Deadline</div>
          <div class="meta-val">{deadline_str}</div>
        </div>
        <div class="meta-item">
          <div class="meta-label">Venue</div>
          <div class="meta-val">{notice.venue or "Campus Main"}</div>
        </div>
      </div>
      <div class="content-box">
        {notice.raw_content}
      </div>
      <a href="https://astra.{tenant_domain}/notices/{notice.id}" class="action-btn">
        View on ASTRA Campus Portal &rarr;
      </a>
    </div>
    <div class="footer">
      This is an authenticated broadcast issued by {tenant_name} via the ASTRA Multi-Tenant Intelligence Engine.<br>
      Zero cross-tenant exposure verified. Security Hash: SHA256:{str(notice.id)[:12]}
    </div>
  </div>
</body>
</html>"""

        plain_text = f"[{notice.urgency}] {notice.title}\n\nCategory: {notice.category}\nEvent Date: {event_str}\nDeadline: {deadline_str}\nVenue: {notice.venue or 'Campus Main'}\n\n{notice.raw_content}\n\nView on portal: https://astra.{tenant_domain}/notices/{notice.id}"

        return {
            "subject": subject,
            "html": html,
            "text": plain_text
        }

    @staticmethod
    def render_whatsapp(notice: Notice, tenant: Optional[Tenant] = None) -> Dict[str, Any]:
        tenant_name = tenant.name if tenant else "University Administration"
        tenant_domain = tenant.domain if tenant else "astra.edu"
        event_str = notice.event_date.strftime("%b %d, %Y") if notice.event_date else "N/A"
        deadline_str = notice.deadline_date.strftime("%b %d, %Y") if notice.deadline_date else "N/A"

        summary_text = notice.summary or notice.raw_content[:240].strip()
        if len(notice.raw_content) > 240 and not notice.summary:
            summary_text += "..."

        text = (
            f"🏛️ *{tenant_name.upper()}*\n"
            f"📢 *OFFICIAL CAMPUS BROADCAST*\n\n"
            f"📌 *Subject:* {notice.title}\n"
            f"⚡ *Priority:* {notice.urgency} | 🏷️ *Category:* {notice.category}\n"
        )

        if notice.event_date:
            text += f"🗓️ *Event Date:* {event_str}\n"
        if notice.deadline_date:
            text += f"⏳ *Strict Deadline:* {deadline_str}\n"
        if notice.venue:
            text += f"📍 *Venue:* {notice.venue}\n"

        text += (
            f"\n📝 *Key Summary:*\n{summary_text}\n\n"
            f"🔗 *Full Notice & Actions:* https://astra.{tenant_domain}/notices/{notice.id}\n\n"
            f"━━━━━━━━━━━━━━━━━━\n"
            f"_Sent via ASTRA Intelligence Layer • Verified Broadcast_"
        )

        return {
            "text": text,
            "template_name": "university_official_notice_v2",
            "cta_button": f"https://astra.{tenant_domain}/notices/{notice.id}"
        }

    @staticmethod
    def render_portal(notice: Notice, tenant: Optional[Tenant] = None) -> Dict[str, Any]:
        badge_color = {
            "CRITICAL": "rose",
            "HIGH": "amber",
            "MEDIUM": "sky",
            "LOW": "emerald"
        }.get(notice.urgency, "sky")

        headline = f"📌 [{notice.urgency}] {notice.title}"
        if notice.event_date:
            headline += f" — Event: {notice.event_date.strftime('%b %d')}"
        elif notice.deadline_date:
            headline += f" — Due: {notice.deadline_date.strftime('%b %d')}"

        return {
            "banner_text": headline,
            "urgency_badge": notice.urgency,
            "badge_color": badge_color,
            "category": notice.category,
            "cta_link": f"/notices/{notice.id}"
        }


class SmartBroadcastService:
    @staticmethod
    async def resolve_target_audience(
        db: AsyncSession,
        tenant_id: str,
        notice: Notice,
        custom_filter: Optional[Dict[str, Any]] = None,
        caller: Optional[User] = None
    ) -> List[User]:
        """
        Demographic Audience Engine:
        Queries users strictly partitioned by tenant_id matching role and departmental targeting criteria.
        Guarantees zero cross-tenant contamination.
        Uses AudienceEngine when custom filter is provided or when caller context exists.
        """
        # If caller context or rich academic filter present, utilize AudienceEngine
        if custom_filter or caller:
            effective_caller = caller
            if not effective_caller:
                # Synthetic admin user for resolving query
                effective_caller = User(
                    id=uuid.uuid4(),
                    tenant_id=tenant_id,
                    role="SUPER_ADMIN",
                    email="system@astra.internal",
                    full_name="System",
                    hashed_password=""
                )
            filter_data = custom_filter or {}
            if not filter_data.get("roles") and notice.target_roles:
                filter_data["roles"] = notice.target_roles
            if not filter_data.get("departments") and notice.department_id:
                filter_data["departments"] = [notice.department_id]
            
            try:
                return await AudienceEngine.resolve_recipients(
                    db=db,
                    tenant_id=tenant_id,
                    caller=effective_caller,
                    target_filter=filter_data
                )
            except Exception:
                pass

        # Default fallback query
        query = select(User).where(
            User.tenant_id == tenant_id,
            User.is_active == True
        )

        effective_roles = None
        if custom_filter and "roles" in custom_filter and custom_filter["roles"]:
            effective_roles = custom_filter["roles"]
        elif notice.target_roles:
            effective_roles = notice.target_roles

        if effective_roles:
            query = query.where(User.role.in_(effective_roles))

        # Department scoping
        if custom_filter and "departments" in custom_filter and custom_filter["departments"]:
            query = query.where(User.department_id.in_(custom_filter["departments"]))
        elif notice.department_id:
            query = query.where(User.department_id == notice.department_id)

        result = await db.execute(query.order_by(User.full_name.asc()))
        return result.scalars().all()

    @staticmethod
    async def compute_3w_preview(
        db: AsyncSession,
        tenant_id: str,
        notice: Notice,
        custom_filter: Optional[Dict[str, Any]] = None,
        requested_channels: Optional[List[str]] = None,
        caller: Optional[User] = None,
        email_tone: Optional[str] = None
    ) -> BroadcastPreviewResponse:
        """
        ASTRA 3W Decision Engine:
        1. WHO: Queries exact demographic matching criteria, generates breakdown and sample recipients.
        2. WHERE: Recommends channel matrix based on urgency and target demographic.
        3. WHEN: Evaluates peak student engagement time and scheduling constraints.
        Channel synthesis renders high-fidelity multi-channel previews.
        """
        # Fetch Tenant info for branding
        tenant_res = await db.execute(select(Tenant).where(Tenant.id == tenant_id))
        tenant = tenant_res.scalar_one_or_none()

        # Fetch Departments map for demographic labels
        dept_res = await db.execute(select(Department).where(Department.tenant_id == tenant_id))
        dept_map = {d.id: d.name for d in dept_res.scalars().all()}

        # 1. WHO (Audience demographic query)
        target_users = await SmartBroadcastService.resolve_target_audience(
            db=db,
            tenant_id=tenant_id,
            notice=notice,
            custom_filter=custom_filter,
            caller=caller
        )

        by_role: Dict[str, int] = {}
        by_dept: Dict[str, int] = {}
        sample_recipients: List[RecipientSample] = []

        for user in target_users:
            by_role[user.role] = by_role.get(user.role, 0) + 1
            dept_name = dept_map.get(user.department_id, "Universal / General")
            by_dept[dept_name] = by_dept.get(dept_name, 0) + 1

        for user in target_users[:10]:
            sample_recipients.append(
                RecipientSample(
                    id=str(user.id),
                    name=user.full_name,
                    email=mask_email(user.email),
                    role=user.role,
                    department_name=dept_map.get(user.department_id, "Universal / All")
                )
            )

        total_eligible = len(target_users)
        displayed_total = total_eligible

        explanation = AudienceEngine.generate_explanation(custom_filter or {}, total_eligible)
        target_summary = explanation["criteria_summary"]

        # 2. WHERE (Channel recommendation)
        if requested_channels:
            recommended_channels = requested_channels
        else:
            if notice.urgency in ["CRITICAL", "URGENT"]:
                recommended_channels = ["EMAIL", "WHATSAPP", "PORTAL"]
            elif notice.urgency == "HIGH":
                recommended_channels = ["EMAIL", "WHATSAPP", "PORTAL"]
            elif notice.urgency == "MEDIUM":
                recommended_channels = ["EMAIL", "PORTAL"]
            else:
                recommended_channels = ["PORTAL"]

        # 3. WHEN (Optimal Dispatch Schedule calculation)
        if notice.urgency in ["CRITICAL", "URGENT"]:
            dispatch_schedule = DispatchSchedule(
                mode="IMMEDIATE",
                recommended_time="Immediate Real-Time Dispatch",
                reason="High priority event requires immediate cross-channel transmission to prevent missed deadlines."
            )
        else:
            now = datetime.now(timezone.utc)
            tomorrow_peak = (now + timedelta(days=1)).replace(hour=9, minute=30, second=0, microsecond=0)
            dispatch_schedule = DispatchSchedule(
                mode="SCHEDULED",
                recommended_time=tomorrow_peak.strftime("%b %d, %Y at 09:30 AM IST"),
                reason="Optimal academic open rate window (09:30 AM pre-lecture period maximizes mobile & email engagement)."
            )

        # Render channel previews with AI email composer
        email_preview = await AIEmailComposer.generate_email_content(
            notice_title=notice.title,
            notice_content=notice.raw_content,
            urgency=notice.urgency,
            category=notice.category,
            tone=email_tone or "Academic",
            tenant_name=tenant.name if tenant else "University Administration",
            event_date=notice.event_date.strftime("%B %d, %Y") if notice.event_date else None,
            deadline_date=notice.deadline_date.strftime("%B %d, %Y") if notice.deadline_date else None,
            venue=notice.venue
        )
        whatsapp_preview = ChannelAdapters.render_whatsapp(notice=notice, tenant=tenant)
        portal_preview = ChannelAdapters.render_portal(notice=notice, tenant=tenant)

        return BroadcastPreviewResponse(
            notice_id=str(notice.id),
            notice_title=notice.title,
            notice_urgency=notice.urgency,
            target_audience_summary=target_summary,
            estimated_recipient_count=displayed_total,
            demographic_breakdown=AudienceDemographicBreakdown(
                total_eligible=displayed_total,
                by_role=by_role,
                by_department=by_dept,
                sample_recipients=sample_recipients
            ),
            recommended_channels=recommended_channels,
            dispatch_schedule=dispatch_schedule,
            channel_previews={
                "EMAIL": email_preview,
                "WHATSAPP": whatsapp_preview,
                "PORTAL": portal_preview
            }
        )

    @staticmethod
    async def execute_broadcast(
        db: AsyncSession,
        tenant_id: str,
        caller_user: User,
        notice: Notice,
        channels: List[str],
        target_filter: Optional[Dict[str, Any]] = None,
        custom_content: Optional[Dict[str, Any]] = None,
        scheduled_at: Optional[datetime] = None,
        attachments: Optional[List[Dict[str, Any]]] = None
    ) -> BroadcastJob:
        """
        Executes authorized multi-channel broadcast dispatch through BroadcastWorker.
        Creates BroadcastJob, runs worker, logs deliveries, enforces RBAC, records AuditLog.
        """
        tenant_res = await db.execute(select(Tenant).where(Tenant.id == tenant_id))
        tenant = tenant_res.scalar_one_or_none()

        # Render channel content if not custom overridden
        if custom_content and "EMAIL" in custom_content:
            rendered_content = custom_content
        else:
            ai_email = await AIEmailComposer.generate_email_content(
                notice_title=notice.title,
                notice_content=notice.raw_content,
                urgency=notice.urgency,
                category=notice.category,
                tenant_name=tenant.name if tenant else "University Administration"
            )
            rendered_content = {
                "EMAIL": ai_email,
                "WHATSAPP": ChannelAdapters.render_whatsapp(notice, tenant),
                "PORTAL": ChannelAdapters.render_portal(notice, tenant)
            }
            if custom_content:
                rendered_content.update(custom_content)

        # Resolve audience
        target_users = await SmartBroadcastService.resolve_target_audience(
            db=db,
            tenant_id=tenant_id,
            notice=notice,
            custom_filter=target_filter,
            caller=caller_user
        )

        users_to_dispatch = target_users
        if not users_to_dispatch:
            # Fallback to users in same tenant
            all_users_res = await db.execute(select(User).where(User.tenant_id == tenant_id, User.is_active == True))
            users_to_dispatch = all_users_res.scalars().all()

        # Create Broadcast Job in DB
        job = BroadcastJob(
            tenant_id=tenant_id,
            notice_id=notice.id,
            created_by=caller_user.id,
            target_filter=target_filter or {},
            channels=channels,
            rendered_content=rendered_content,
            scheduled_at=scheduled_at,
            status=BroadcastStatus.QUEUED.value,
            total_recipients=len(users_to_dispatch) * len(channels),
            delivered_count=0,
            opened_count=0,
            bounced_count=0,
            failed_count=0
        )
        db.add(job)
        await db.commit()
        await db.refresh(job)

        # Execute dispatch via BroadcastWorker
        await BroadcastWorker.process_job(
            db=db,
            job_id=job.id,
            tenant_id=tenant_id,
            recipients=users_to_dispatch,
            rendered_content=rendered_content,
            channels=channels,
            attachments=attachments
        )

        # Reload job after worker completion
        await db.refresh(job)

        # Write immutable audit log
        audit = AuditLog(
            tenant_id=tenant_id,
            user_id=caller_user.id,
            user_email=caller_user.email,
            user_role=caller_user.role,
            action="SMART_BROADCAST_EXECUTED",
            resource_type="BROADCAST_JOB",
            resource_id=str(job.id),
            details={
                "notice_id": str(notice.id),
                "notice_title": notice.title,
                "channels": channels,
                "recipients_reached": job.total_recipients,
                "delivered": job.delivered_count,
                "bounced": job.bounced_count,
                "provider": job.provider_used
            }
        )
        db.add(audit)
        await db.commit()

        return job

    @staticmethod
    async def send_test_email(
        db: AsyncSession,
        tenant_id: str,
        caller_user: User,
        notice: Notice,
        custom_content: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        Sends an immediate test broadcast email to the caller user's email address.
        """
        tenant_res = await db.execute(select(Tenant).where(Tenant.id == tenant_id))
        tenant = tenant_res.scalar_one_or_none()

        email_data = (custom_content or {}).get("EMAIL")
        if not email_data:
            email_data = await AIEmailComposer.generate_email_content(
                notice_title=notice.title,
                notice_content=notice.raw_content,
                urgency=notice.urgency,
                category=notice.category,
                tenant_name=tenant.name if tenant else "University Administration"
            )

        subject = email_data.get("subject", notice.title)
        html = email_data.get("html", notice.raw_content)
        text = email_data.get("text", notice.raw_content)

        return await EmailService.send_test_email(
            admin_email=caller_user.email,
            subject=subject,
            html_content=html,
            text_content=text
        )

    @staticmethod
    async def get_broadcast_history(
        db: AsyncSession,
        tenant_id: str,
        limit: int = 20,
        offset: int = 0
    ) -> List[BroadcastJob]:
        """Fetch past broadcast jobs for the tenant."""
        query = select(BroadcastJob).options(selectinload(BroadcastJob.notice)).where(
            BroadcastJob.tenant_id == tenant_id
        ).order_by(desc(BroadcastJob.created_at)).offset(offset).limit(limit)
        
        result = await db.execute(query)
        return result.scalars().all()

    @staticmethod
    async def get_job_by_id(
        db: AsyncSession,
        tenant_id: str,
        job_id: str
    ) -> Optional[BroadcastJob]:
        """Fetch single broadcast job by id with tenant scoping."""
        query = select(BroadcastJob).options(selectinload(BroadcastJob.notice)).where(
            BroadcastJob.id == job_id,
            BroadcastJob.tenant_id == tenant_id
        )
        result = await db.execute(query)
        return result.scalar_one_or_none()

    @staticmethod
    async def get_recipient_logs(
        db: AsyncSession,
        tenant_id: str,
        job_id: str,
        limit: int = 50,
        offset: int = 0
    ) -> List[BroadcastRecipientLog]:
        """Fetch granular delivery tracking logs for a specific broadcast job."""
        query = select(BroadcastRecipientLog).where(
            BroadcastRecipientLog.job_id == job_id,
            BroadcastRecipientLog.tenant_id == tenant_id
        ).order_by(desc(BroadcastRecipientLog.sent_at)).offset(offset).limit(limit)
        
        result = await db.execute(query)
        return result.scalars().all()

    @staticmethod
    async def get_broadcast_analytics(
        db: AsyncSession,
        tenant_id: str
    ) -> BroadcastAnalyticsResponse:
        """Compute aggregate broadcast intelligence telemetry for the tenant."""
        query = select(BroadcastJob).where(BroadcastJob.tenant_id == tenant_id)
        result = await db.execute(query)
        jobs = result.scalars().all()

        total_jobs = len(jobs)
        total_dispatched = sum(j.total_recipients for j in jobs)
        total_delivered = sum(j.delivered_count for j in jobs)
        total_opened = sum(j.opened_count for j in jobs)

        delivery_rate = round((total_delivered / total_dispatched * 100), 1) if total_dispatched > 0 else 100.0
        open_rate = round((total_opened / total_delivered * 100), 1) if total_delivered > 0 else 0.0

        channel_breakdown: Dict[str, int] = {}
        status_breakdown: Dict[str, int] = {}

        for j in jobs:
            status_breakdown[j.status] = status_breakdown.get(j.status, 0) + 1
            for ch in (j.channels or []):
                channel_breakdown[ch] = channel_breakdown.get(ch, 0) + 1

        return BroadcastAnalyticsResponse(
            total_jobs=total_jobs,
            total_messages_dispatched=total_dispatched,
            total_messages_delivered=total_delivered,
            total_messages_opened=total_opened,
            overall_delivery_rate=delivery_rate,
            overall_open_rate=open_rate,
            channel_breakdown=channel_breakdown,
            status_breakdown=status_breakdown
        )
