import uuid
from typing import List, Optional, Dict, Any
from datetime import datetime, timezone, timedelta
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, update
from app.models.complaint import Complaint, ComplaintStatus, ComplaintPriority, ComplaintComment
from app.models.user import User, UserRole, Department
from app.models.audit import AuditLog
from app.schemas.complaint import (
    ComplaintCreate,
    ComplaintUpdate,
    ComplaintCommentCreate,
    ComplaintFeedbackCreate,
    ComplaintResponse,
    ComplaintCommentResponse,
    ComplaintAnalyticsResponse
)

class CampusGrievanceService:
    """
    Automated Grievance Lifecycle & SLA Resolution Engine.
    Handles automated department routing, priority-based SLA calculation,
    ticket state progression, comments timeline, and performance telemetry.
    """

    PRIORITY_SLA_MAP = {
        ComplaintPriority.CRITICAL.value: 12,
        ComplaintPriority.HIGH.value: 24,
        ComplaintPriority.MEDIUM.value: 48,
        ComplaintPriority.LOW.value: 72,
    }

    @classmethod
    async def create_complaint(
        cls,
        db: AsyncSession,
        tenant_id: str,
        student: User,
        complaint_in: ComplaintCreate
    ) -> Complaint:
        now = datetime.now(timezone.utc)
        priority = (complaint_in.priority or "MEDIUM").upper()
        sla_hours = cls.PRIORITY_SLA_MAP.get(priority, 48)
        sla_deadline = now + timedelta(hours=sla_hours)

        # Automated department routing fallback
        dept_id = complaint_in.department_id
        if not dept_id and student.department_id:
            dept_id = student.department_id

        is_anon = bool(getattr(complaint_in, "is_anonymous", False))
        track_code = f"AR-TRACK-{uuid.uuid4().hex[:6].upper()}" if is_anon or getattr(complaint_in, "incident_type", "") == "ANTI_RAGGING" else None
        inc_type = getattr(complaint_in, "incident_type", "GENERAL_GRIEVANCE")

        complaint = Complaint(
            tenant_id=tenant_id,
            student_id=student.id,
            department_id=dept_id,
            category=complaint_in.category.upper(),
            location=complaint_in.location,
            title=complaint_in.title,
            description=complaint_in.description,
            priority=priority,
            status=ComplaintStatus.OPEN.value,
            is_anonymous=is_anon,
            tracking_code=track_code,
            incident_type=inc_type,
            sla_hours=sla_hours,
            sla_deadline=sla_deadline,
            sla_breached=False
        )
        db.add(complaint)
        await db.flush()

        # Initial timeline record
        init_author_name = "Anonymous Whistleblower" if is_anon else student.full_name
        init_comment = ComplaintComment(
            tenant_id=tenant_id,
            complaint_id=complaint.id,
            author_id=student.id,
            author_name=init_author_name,
            author_role=student.role,
            message=f"Grievance ticket created with {priority} priority (SLA: {sla_hours} hours). Automated routing assigned to department {dept_id or 'General Welfare Desk'}.",
            is_internal=False
        )
        db.add(init_comment)

        # Audit log
        audit = AuditLog(
            tenant_id=tenant_id,
            user_id=student.id,
            user_email=student.email,
            user_role=student.role,
            action="COMPLAINT_CREATED",
            resource_type="COMPLAINT",
            resource_id=str(complaint.id),
            details={"priority": priority, "category": complaint.category, "location": complaint.location}
        )
        db.add(audit)

        await db.commit()
        await db.refresh(complaint)
        return complaint

    @classmethod
    async def list_complaints(
        cls,
        db: AsyncSession,
        tenant_id: str,
        user: User,
        category: Optional[str] = None,
        status_filter: Optional[str] = None
    ) -> List[ComplaintResponse]:
        query = select(Complaint).where(Complaint.tenant_id == tenant_id)

        # Role-based visibility
        if user.role == UserRole.STUDENT.value:
            query = query.where(Complaint.student_id == user.id)
        elif user.role in [UserRole.FACULTY.value, UserRole.HOD.value] and user.department_id:
            query = query.where(
                (Complaint.department_id == user.department_id) | (Complaint.department_id == None)
            )

        if category:
            query = query.where(Complaint.category == category.upper())
        if status_filter:
            query = query.where(Complaint.status == status_filter.upper())

        query = query.order_by(Complaint.created_at.desc())
        res = await db.execute(query)
        complaints = res.scalars().all()

        now = datetime.now(timezone.utc)
        output: List[ComplaintResponse] = []

        # Cache user & dept lookups
        for c in complaints:
            # Check SLA breach dynamically
            if c.sla_deadline and c.status not in [ComplaintStatus.RESOLVED.value, ComplaintStatus.CLOSED.value]:
                dl = c.sla_deadline.replace(tzinfo=timezone.utc) if c.sla_deadline.tzinfo is None else c.sla_deadline
                if now > dl:
                    if not c.sla_breached:
                        c.sla_breached = True
                        await db.commit()

            # Lookup student name (Strict UGC Whistleblower Zero Identity Leakage)
            is_anon = bool(getattr(c, "is_anonymous", False))
            if is_anon and str(user.id) != str(c.student_id):
                st_name = "🛡️ Anonymous Whistleblower (Identity Masked - UGC Compliant)"
            else:
                student_res = await db.execute(select(User).where(User.id == c.student_id))
                st_user = student_res.scalar_one_or_none()
                st_name = st_user.full_name if st_user else "Student"

            # Lookup assignee name
            assignee_name = None
            if c.assigned_to:
                as_res = await db.execute(select(User).where(User.id == c.assigned_to))
                as_user = as_res.scalar_one_or_none()
                assignee_name = as_user.full_name if as_user else None

            # Lookup comments
            comm_res = await db.execute(
                select(ComplaintComment).where(ComplaintComment.complaint_id == c.id).order_by(ComplaintComment.created_at.asc())
            )
            comments_data = [
                ComplaintCommentResponse.model_validate(comm)
                for comm in comm_res.scalars().all()
            ]

            resp_item = ComplaintResponse(
                id=c.id,
                tenant_id=c.tenant_id,
                student_id=c.student_id,
                student_name=st_name,
                department_id=c.department_id,
                department_name=c.department_id,
                category=c.category,
                location=c.location,
                title=c.title,
                description=c.description,
                status=c.status,
                priority=c.priority,
                is_anonymous=is_anon,
                tracking_code=getattr(c, "tracking_code", None),
                incident_type=getattr(c, "incident_type", "GENERAL_GRIEVANCE"),
                assigned_to=c.assigned_to,
                assignee_name=assignee_name,
                resolution_notes=c.resolution_notes,
                sla_hours=c.sla_hours,
                sla_deadline=c.sla_deadline,
                sla_breached=c.sla_breached,
                feedback_rating=c.feedback_rating,
                feedback_notes=c.feedback_notes,
                comments=comments_data,
                created_at=c.created_at,
                resolved_at=c.resolved_at
            )
            output.append(resp_item)

        return output

    @classmethod
    async def update_complaint_status(
        cls,
        db: AsyncSession,
        tenant_id: str,
        complaint_id: str,
        user: User,
        update_in: ComplaintUpdate
    ) -> Optional[Complaint]:
        res = await db.execute(
            select(Complaint).where(Complaint.id == complaint_id, Complaint.tenant_id == tenant_id)
        )
        complaint = res.scalar_one_or_none()
        if not complaint:
            return None

        old_status = complaint.status
        if update_in.status:
            complaint.status = update_in.status.upper()
            if complaint.status == ComplaintStatus.RESOLVED.value and not complaint.resolved_at:
                complaint.resolved_at = datetime.now(timezone.utc)

        if update_in.priority:
            complaint.priority = update_in.priority.upper()

        if update_in.assigned_to:
            complaint.assigned_to = update_in.assigned_to
            if complaint.status == ComplaintStatus.OPEN.value:
                complaint.status = ComplaintStatus.ASSIGNED.value

        if update_in.resolution_notes:
            complaint.resolution_notes = update_in.resolution_notes

        # Create status change comment
        comment_msg = f"Status updated from {old_status} to {complaint.status} by {user.full_name} ({user.role})."
        if update_in.resolution_notes:
            comment_msg += f" Resolution notes: {update_in.resolution_notes}"

        status_comment = ComplaintComment(
            tenant_id=tenant_id,
            complaint_id=complaint.id,
            author_id=user.id,
            author_name=user.full_name,
            author_role=user.role,
            message=comment_msg,
            is_internal=False
        )
        db.add(status_comment)

        audit = AuditLog(
            tenant_id=tenant_id,
            user_id=user.id,
            user_email=user.email,
            user_role=user.role,
            action="COMPLAINT_UPDATED",
            resource_type="COMPLAINT",
            resource_id=str(complaint.id),
            details={"old_status": old_status, "new_status": complaint.status}
        )
        db.add(audit)

        await db.commit()
        await db.refresh(complaint)
        return complaint

    @classmethod
    async def add_comment(
        cls,
        db: AsyncSession,
        tenant_id: str,
        complaint_id: str,
        user: User,
        comment_in: ComplaintCommentCreate
    ) -> Optional[ComplaintComment]:
        res = await db.execute(
            select(Complaint).where(Complaint.id == complaint_id, Complaint.tenant_id == tenant_id)
        )
        complaint = res.scalar_one_or_none()
        if not complaint:
            return None

        comment = ComplaintComment(
            tenant_id=tenant_id,
            complaint_id=complaint.id,
            author_id=user.id,
            author_name=user.full_name,
            author_role=user.role,
            message=comment_in.message,
            is_internal=comment_in.is_internal
        )
        db.add(comment)
        await db.commit()
        await db.refresh(comment)
        return comment

    @classmethod
    async def submit_feedback(
        cls,
        db: AsyncSession,
        tenant_id: str,
        complaint_id: str,
        student: User,
        feedback: ComplaintFeedbackCreate
    ) -> Optional[Complaint]:
        res = await db.execute(
            select(Complaint).where(
                Complaint.id == complaint_id,
                Complaint.tenant_id == tenant_id,
                Complaint.student_id == student.id
            )
        )
        complaint = res.scalar_one_or_none()
        if not complaint:
            return None

        complaint.feedback_rating = min(5, max(1, feedback.rating))
        complaint.feedback_notes = feedback.notes
        complaint.status = ComplaintStatus.CLOSED.value

        feedback_comm = ComplaintComment(
            tenant_id=tenant_id,
            complaint_id=complaint.id,
            author_id=student.id,
            author_name=student.full_name,
            author_role=student.role,
            message=f"Student submitted satisfaction rating: {complaint.feedback_rating}/5 stars. Ticket closed.",
            is_internal=False
        )
        db.add(feedback_comm)

        await db.commit()
        await db.refresh(complaint)
        return complaint

    @classmethod
    async def get_analytics(
        cls,
        db: AsyncSession,
        tenant_id: str
    ) -> ComplaintAnalyticsResponse:
        res = await db.execute(select(Complaint).where(Complaint.tenant_id == tenant_id))
        all_tickets = res.scalars().all()

        total = len(all_tickets)
        open_c = sum(1 for t in all_tickets if t.status == ComplaintStatus.OPEN.value)
        in_prog = sum(1 for t in all_tickets if t.status in [ComplaintStatus.ASSIGNED.value, ComplaintStatus.IN_PROGRESS.value])
        resolved = sum(1 for t in all_tickets if t.status == ComplaintStatus.RESOLVED.value)
        closed = sum(1 for t in all_tickets if t.status == ComplaintStatus.CLOSED.value)
        breached = sum(1 for t in all_tickets if t.sla_breached)

        cat_dist: Dict[str, int] = {}
        pri_dist: Dict[str, int] = {}

        for t in all_tickets:
            cat_dist[t.category] = cat_dist.get(t.category, 0) + 1
            pri_dist[t.priority] = pri_dist.get(t.priority, 0) + 1

        compliance_rate = round(((total - breached) / total * 100), 1) if total > 0 else 100.0

        return ComplaintAnalyticsResponse(
            tenant_id=tenant_id,
            total_tickets=total,
            open_tickets=open_c,
            in_progress_tickets=in_prog,
            resolved_tickets=resolved,
            closed_tickets=closed,
            sla_breached_count=breached,
            sla_compliance_rate=compliance_rate,
            category_distribution=cat_dist,
            priority_distribution=pri_dist
        )
