import enum
from sqlalchemy import Column, String, Text, ForeignKey, DateTime, JSON
from app.models.base import TenantAwareModel, GUID

class ConflictType(str, enum.Enum):
    SEMANTIC_DUPLICATE = "SEMANTIC_DUPLICATE"
    DATE_TIMELINE_MISMATCH = "DATE_TIMELINE_MISMATCH"
    VENUE_DOUBLE_BOOKING = "VENUE_DOUBLE_BOOKING"
    SCHEDULE_CLASH = "SCHEDULE_CLASH"

class ConflictSeverity(str, enum.Enum):
    CRITICAL = "CRITICAL"
    WARNING = "WARNING"
    ADVISORY = "ADVISORY"

class ConflictStatus(str, enum.Enum):
    ACTIVE = "ACTIVE"
    RESOLVED = "RESOLVED"
    DISMISSED = "DISMISSED"

class ConflictAdvisory(TenantAwareModel):
    """
    First-class Conflict Advisory record generated when notices or events
    contain duplicate semantics, date discrepancies, or venue booking clashes.
    Requires explicit human approval/resolution.
    """
    __tablename__ = "conflict_advisories"

    conflict_type = Column(String(64), nullable=False, index=True)
    severity = Column(String(32), default=ConflictSeverity.WARNING.value, nullable=False)
    status = Column(String(32), default=ConflictStatus.ACTIVE.value, nullable=False, index=True)

    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)

    source_entity_type = Column(String(64), nullable=False)  # NOTICE, EVENT
    source_entity_id = Column(String(128), nullable=False)
    source_entity_title = Column(String(255), nullable=True)

    conflicting_entity_type = Column(String(64), nullable=True)  # NOTICE, EVENT
    conflicting_entity_id = Column(String(128), nullable=True)
    conflicting_entity_title = Column(String(255), nullable=True)

    details = Column(JSON, default=dict, nullable=False)

    # Human Resolution Fields
    resolution_action = Column(String(64), nullable=True)  # OVERWRITE, REVISE, KEEP_BOTH, DISMISS
    resolution_notes = Column(Text, nullable=True)
    resolved_by = Column(GUID(), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    resolved_at = Column(DateTime(timezone=True), nullable=True)
