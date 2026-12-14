from typing import Dict, Any, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.models.notice import Notice
from app.models.rag import RAGDocument, RAGChunk, DocumentAccessLevel
from app.models.user import User, Department
from app.models.complaint import Complaint
from app.models.broadcast import BroadcastJob, BroadcastRecipientLog
from app.ai.rag.embedder import VectorEmbedder
from app.schemas.rag import Citation

class DatabaseTools:
    """
    Read-only institutional database query tools.
    Every query strictly filters by tenant_id to guarantee multi-tenant data boundaries.
    """

    @staticmethod
    async def search_academic_knowledge(
        db: AsyncSession,
        tenant_id: str,
        user_role: str,
        query: str,
        limit: int = 3
    ) -> Dict[str, Any]:
        """Queries institutional academic documents and ordinance chunks for the specified tenant."""
        query_vec = VectorEmbedder.embed_text(query)
        query_words = set(w.lower() for w in query.split() if len(w) > 3)

        doc_query = select(RAGChunk, RAGDocument).join(
            RAGDocument, RAGChunk.document_id == RAGDocument.id
        ).where(
            RAGChunk.tenant_id == tenant_id
        )

        if user_role == "STUDENT":
            doc_query = doc_query.where(
                RAGDocument.access_level.in_([DocumentAccessLevel.PUBLIC.value, DocumentAccessLevel.STUDENT_ONLY.value])
            )
        elif user_role in ["FACULTY", "STAFF"]:
            doc_query = doc_query.where(
                RAGDocument.access_level.in_([
                    DocumentAccessLevel.PUBLIC.value,
                    DocumentAccessLevel.STUDENT_ONLY.value,
                    DocumentAccessLevel.FACULTY_ONLY.value
                ])
            )

        res = await db.execute(doc_query)
        records = res.all()

        scored_citations: List[Dict[str, Any]] = []
        for chunk, doc in records:
            chunk_sim = 0.0
            if chunk.embedding:
                chunk_sim = VectorEmbedder.cosine_similarity(query_vec, chunk.embedding)

            content_lower = chunk.content.lower()
            keyword_matches = sum(1 for w in query_words if w in content_lower)
            lexical_boost = min(0.35, keyword_matches * 0.10)
            total_score = min(0.99, max(chunk_sim, 0.40) + lexical_boost)

            if total_score >= 0.45 or keyword_matches > 0:
                page_info = chunk.chunk_metadata.get("page_number", 1) if chunk.chunk_metadata else 1
                scored_citations.append({
                    "document_title": f"{doc.title} (Page {page_info})",
                    "chunk_index": chunk.chunk_index,
                    "content": chunk.content,
                    "doc_type": doc.doc_type,
                    "similarity": round(total_score, 3)
                })

        scored_citations.sort(key=lambda x: x["similarity"], reverse=True)
        top = scored_citations[:limit]

        return {
            "count": len(top),
            "citations": top
        }

    @staticmethod
    async def search_tenant_notices(
        db: AsyncSession,
        tenant_id: str,
        query: str,
        limit: int = 5
    ) -> List[Dict[str, Any]]:
        """Queries published university notices within the specified tenant matching search tokens."""
        query_words = set(w.lower() for w in query.split() if len(w) > 2)

        notice_query = select(Notice).where(
            Notice.tenant_id == tenant_id,
            Notice.status == "PUBLISHED"
        ).order_by(Notice.created_at.desc()).limit(15)

        res = await db.execute(notice_query)
        notices = res.scalars().all()

        matched = []
        for n in notices:
            text = f"{n.title} {n.raw_content} {n.category}".lower()
            match_score = sum(1 for w in query_words if w in text)
            deadline_str = n.deadline_date.strftime("%d %b %Y, %I:%M %p") if n.deadline_date else "N/A"
            event_str = n.event_date.strftime("%d %b %Y") if n.event_date else "N/A"

            matched.append({
                "id": str(n.id),
                "title": n.title,
                "category": n.category,
                "urgency": n.urgency,
                "summary": n.summary or n.raw_content[:200],
                "content_snippet": n.raw_content[:300] + ("..." if len(n.raw_content) > 300 else ""),
                "deadline": deadline_str,
                "event_date": event_str,
                "venue": n.venue or "Campus Premises",
                "match_score": match_score
            })

        matched.sort(key=lambda x: x["match_score"], reverse=True)
        return matched[:limit]

    @staticmethod
    async def lookup_student_profile(
        db: AsyncSession,
        tenant_id: str,
        user_id: str,
        target_user_id: Optional[str] = None,
        user_role: str = "STUDENT"
    ) -> Optional[Dict[str, Any]]:
        """
        Retrieves student personal profile, enrollment, and academic status.
        If user_role is STUDENT, forcefully scopes lookup strictly to user_id (cannot inspect peers).
        """
        resolved_id = user_id if user_role == "STUDENT" else (target_user_id or user_id)

        query = select(User, Department).outerjoin(
            Department, User.department_id == Department.id
        ).where(
            User.id == resolved_id,
            User.tenant_id == tenant_id
        )

        res = await db.execute(query)
        row = res.first()
        if not row:
            return None

        user, dept = row
        meta = user.user_metadata or {}

        # Count active grievances
        complaint_res = await db.execute(
            select(func.count(Complaint.id)).where(
                Complaint.tenant_id == tenant_id,
                Complaint.student_id == user.id,
                Complaint.status.in_(["OPEN", "ASSIGNED", "IN_PROGRESS"])
            )
        )
        active_complaints = complaint_res.scalar() or 0

        return {
            "user_id": str(user.id),
            "full_name": user.full_name,
            "email": user.email,
            "role": user.role,
            "department": dept.name if dept else "General Administration",
            "department_code": dept.code if dept else "GEN",
            "enrollment_no": meta.get("enrollment_no", "N/A"),
            "semester": meta.get("semester", "N/A"),
            "batch": meta.get("batch", "2021-2025"),
            "active_grievances_count": active_complaints,
            "tenant_id": user.tenant_id
        }

    @staticmethod
    async def search_tenant_complaints(
        db: AsyncSession,
        tenant_id: str,
        user_id: str,
        user_role: str,
        query: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        """
        Retrieves complaints/grievance tickets.
        Students can only view their own filed tickets. Faculty/Admins can view tenant tickets.
        """
        stmt = select(Complaint).where(Complaint.tenant_id == tenant_id)

        if user_role == "STUDENT":
            stmt = stmt.where(Complaint.student_id == user_id)

        stmt = stmt.order_by(Complaint.created_at.desc()).limit(10)
        res = await db.execute(stmt)
        complaints = res.scalars().all()

        results = []
        for c in complaints:
            results.append({
                "id": str(c.id),
                "title": c.title,
                "category": c.category,
                "location": c.location,
                "status": c.status,
                "priority": c.priority,
                "description": c.description,
                "resolution_notes": c.resolution_notes or "Pending departmental review",
                "resolved_at": c.resolved_at.strftime("%d %b %Y") if c.resolved_at else None
            })

        return results

    @staticmethod
    async def lookup_broadcast_metrics(
        db: AsyncSession,
        tenant_id: str
    ) -> Dict[str, Any]:
        """Aggregates institutional broadcast campaign and delivery telemetry."""
        job_stmt = select(BroadcastJob).where(BroadcastJob.tenant_id == tenant_id)
        res = await db.execute(job_stmt)
        jobs = res.scalars().all()

        total_campaigns = len(jobs)
        total_recipients = sum(j.total_recipients for j in jobs)
        total_delivered = sum(j.delivered_count for j in jobs)
        total_opened = sum(j.opened_count for j in jobs)
        total_failed = sum(j.failed_count for j in jobs)

        channels_used = set()
        for j in jobs:
            for ch in (j.channels or []):
                channels_used.add(ch)

        delivery_rate = round((total_delivered / total_recipients * 100), 1) if total_recipients > 0 else 100.0
        open_rate = round((total_opened / total_delivered * 100), 1) if total_delivered > 0 else 0.0

        return {
            "tenant_id": tenant_id,
            "total_broadcast_campaigns": total_campaigns,
            "total_recipients": total_recipients,
            "total_delivered": total_delivered,
            "total_opened": total_opened,
            "total_failed": total_failed,
            "delivery_rate_percent": delivery_rate,
            "open_rate_percent": open_rate,
            "active_channels": sorted(list(channels_used)) if channels_used else ["EMAIL", "WHATSAPP", "PORTAL"],
            "recent_jobs_count": min(5, total_campaigns)
        }
