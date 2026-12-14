import re
from typing import Optional, Tuple, List, Dict, Any
from datetime import datetime, timezone
import uuid
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_
from fastapi import HTTPException, status
from app.models.notice import Notice
from app.models.event import Event
from app.models.user import User
from app.models.audit import AuditLog
from app.models.conflict import (
    ConflictAdvisory,
    ConflictType,
    ConflictSeverity,
    ConflictStatus
)
from app.schemas.conflict import ConflictScanResult

DATE_PATTERNS = [
    r'\b(\d{1,2}(?:st|nd|rd|th)?\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s*(?:\d{4})?)\b',
    r'\b((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2}(?:st|nd|rd|th)?(?:,\s*\d{4})?)\b',
    r'\b(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})\b'
]

def extract_dates_from_text(text: str) -> List[str]:
    """Extract temporal references from raw notice content."""
    dates_found = []
    for pattern in DATE_PATTERNS:
        matches = re.findall(pattern, text, re.IGNORECASE)
        for m in matches:
            if m not in dates_found:
                dates_found.append(m)
    return dates_found

class ConflictDetectionService:
    """
    Advanced Conflict & Duplicate Detection Subsystem.
    Discovers semantic duplicate announcements, conflicting date deadlines,
    and venue double-booking clashes.
    """

    @staticmethod
    async def analyze_notice(
        db: AsyncSession,
        tenant_id: str,
        title: str,
        raw_content: str,
        category: str,
        department_id: Optional[str] = None
    ) -> Tuple[bool, Optional[str], Optional[str]]:
        """
        Analyze notice for:
        1. Semantic duplication against recent notices within the same tenant.
        2. Date / Venue conflicts with published institutional announcements.
        Returns: (has_conflict, conflict_notes, summary)
        """
        query = select(Notice).where(
            Notice.tenant_id == tenant_id,
            Notice.status == "PUBLISHED"
        ).order_by(Notice.created_at.desc()).limit(20)
        
        result = await db.execute(query)
        existing_notices = result.scalars().all()

        current_dates = extract_dates_from_text(raw_content)
        title_lower = title.lower()

        for old in existing_notices:
            old_title_lower = old.title.lower()
            words_curr = set(re.findall(r'\w+', title_lower))
            words_old = set(re.findall(r'\w+', old_title_lower))
            common_words = words_curr.intersection(words_old)
            
            significant = [w for w in common_words if len(w) > 3 and w not in ["notice", "regarding", "integral", "university", "department"]]
            if len(significant) >= 2:
                old_dates = extract_dates_from_text(old.raw_content)
                if current_dates and old_dates and current_dates != old_dates:
                    conflict_desc = f"Previous notice '{old.title}' specified date ({', '.join(old_dates)}), but this notice states ({', '.join(current_dates)})."
                    
                    # Create advisory record
                    advisory = ConflictAdvisory(
                        tenant_id=tenant_id,
                        conflict_type=ConflictType.DATE_TIMELINE_MISMATCH.value,
                        severity=ConflictSeverity.CRITICAL.value,
                        status=ConflictStatus.ACTIVE.value,
                        title=f"Date Timeline Mismatch: {title}",
                        description=conflict_desc,
                        source_entity_type="NOTICE",
                        source_entity_id=str(uuid.uuid4()),
                        source_entity_title=title,
                        conflicting_entity_type="NOTICE",
                        conflicting_entity_id=str(old.id),
                        conflicting_entity_title=old.title,
                        details={
                            "new_dates": current_dates,
                            "prior_dates": old_dates,
                            "common_keywords": significant
                        }
                    )
                    db.add(advisory)

                    return (
                        True,
                        f"🚨 CONFLICT DETECTED: {conflict_desc} Please verify before broadcast.",
                        f"Key updates regarding {title}. Requires human verification of conflicting date timelines."
                    )
                elif current_dates == old_dates:
                    # Semantic duplicate advisory
                    advisory = ConflictAdvisory(
                        tenant_id=tenant_id,
                        conflict_type=ConflictType.SEMANTIC_DUPLICATE.value,
                        severity=ConflictSeverity.WARNING.value,
                        status=ConflictStatus.ACTIVE.value,
                        title=f"Semantic Duplicate Notice: {title}",
                        description=f"Similar announcement was published on {old.created_at.strftime('%Y-%m-%d')}: '{old.title}'.",
                        source_entity_type="NOTICE",
                        source_entity_id=str(uuid.uuid4()),
                        source_entity_title=title,
                        conflicting_entity_type="NOTICE",
                        conflicting_entity_id=str(old.id),
                        conflicting_entity_title=old.title,
                        details={"common_keywords": significant}
                    )
                    db.add(advisory)

                    return (
                        False,
                        f"ℹ️ Similar notice was published recently on {old.created_at.strftime('%Y-%m-%d')}: '{old.title}'.",
                        f"Reiteration of {title}."
                    )

        summary = f"Institutional announcement on '{title}'. Categorized under {category}."
        if current_dates:
            summary += f" Key dates mentioned: {', '.join(current_dates)}."

        return (False, None, summary)

    @classmethod
    async def scan_draft(
        cls,
        db: AsyncSession,
        tenant_id: str,
        title: str,
        raw_content: str,
        venue: Optional[str] = None,
        event_date: Optional[datetime] = None,
        category: Optional[str] = "GENERAL"
    ) -> ConflictScanResult:
        """
        Pre-publishing sandbox scanner for draft announcements and events.
        Checks for semantic duplicates, timeline discrepancies, and venue double-bookings.
        """
        # 1. Check venue clash against existing events
        if venue and venue.strip():
            venue_lower = venue.strip().lower()
            evt_query = select(Event).where(
                Event.tenant_id == tenant_id,
                Event.status == "PUBLISHED"
            )
            evt_res = await db.execute(evt_query)
            events = evt_res.scalars().all()
            for ev in events:
                if venue_lower in ev.venue.lower() or ev.venue.lower() in venue_lower:
                    return ConflictScanResult(
                        has_conflict=True,
                        conflict_type=ConflictType.VENUE_DOUBLE_BOOKING.value,
                        severity=ConflictSeverity.CRITICAL.value,
                        message=f"Venue '{venue}' is already reserved for '{ev.title}' ({ev.start_time.strftime('%b %d, %Y %I:%M %p')}).",
                        suggested_action="Select an alternative seminar hall or reschedule event timings.",
                        conflicting_item={"id": str(ev.id), "title": ev.title, "venue": ev.venue, "start_time": ev.start_time.isoformat()}
                    )

        # 2. Check notice date conflicts & duplicate semantics
        has_conflict, notes, _ = await cls.analyze_notice(
            db=db,
            tenant_id=tenant_id,
            title=title,
            raw_content=raw_content,
            category=category or "GENERAL"
        )
        if has_conflict:
            return ConflictScanResult(
                has_conflict=True,
                conflict_type=ConflictType.DATE_TIMELINE_MISMATCH.value,
                severity=ConflictSeverity.CRITICAL.value,
                message=notes or "Contradictory timeline dates detected against previously published notice.",
                suggested_action="Issue an explicit addendum or confirm revised date with HOD/Dean.",
                conflicting_item={"title": title}
            )
        elif notes and "Similar notice" in notes:
            return ConflictScanResult(
                has_conflict=False,
                conflict_type=ConflictType.SEMANTIC_DUPLICATE.value,
                severity=ConflictSeverity.ADVISORY.value,
                message=notes,
                suggested_action="Verify if a revision/re-broadcast is required instead of publishing a duplicate.",
                conflicting_item={"title": title}
            )

        return ConflictScanResult(
            has_conflict=False,
            message="Clean draft: No semantic duplicates, date contradictions, or venue clashes detected.",
            suggested_action="Ready for approval & SmartBroadcast."
        )

    @classmethod
    async def list_advisories(
        cls,
        db: AsyncSession,
        tenant_id: str,
        status_filter: Optional[str] = None
    ) -> List[ConflictAdvisory]:
        query = select(ConflictAdvisory).where(ConflictAdvisory.tenant_id == tenant_id)
        if status_filter:
            query = query.where(ConflictAdvisory.status == status_filter.upper())
        query = query.order_by(ConflictAdvisory.created_at.desc())
        res = await db.execute(query)
        return res.scalars().all()

    @classmethod
    async def resolve_advisory(
        cls,
        db: AsyncSession,
        tenant_id: str,
        advisory_id: str,
        user: User,
        action: str,
        notes: str
    ) -> ConflictAdvisory:
        stmt = select(ConflictAdvisory).where(
            ConflictAdvisory.id == (uuid.UUID(advisory_id) if isinstance(advisory_id, str) else advisory_id),
            ConflictAdvisory.tenant_id == tenant_id
        )
        res = await db.execute(stmt)
        advisory = res.scalar_one_or_none()
        if not advisory:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Conflict advisory {advisory_id} not found."
            )

        advisory.status = ConflictStatus.RESOLVED.value
        advisory.resolution_action = action.upper()
        advisory.resolution_notes = notes
        advisory.resolved_by = user.id
        advisory.resolved_at = datetime.now(timezone.utc)

        # Audit log
        audit = AuditLog(
            tenant_id=tenant_id,
            user_id=user.id,
            user_email=user.email,
            user_role=user.role,
            action="RESOLVE_CONFLICT_ADVISORY",
            resource_type="ConflictAdvisory",
            resource_id=str(advisory.id),
            details={
                "action": action,
                "notes": notes,
                "conflict_type": advisory.conflict_type
            }
        )
        db.add(audit)
        await db.commit()
        await db.refresh(advisory)
        return advisory
