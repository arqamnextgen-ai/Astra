from typing import Dict, Any, List, Optional
from pydantic import BaseModel

class OverviewMetrics(BaseModel):
    total_students: int
    total_faculty: int
    total_departments: int
    total_notices: int
    total_broadcasts: int
    open_complaints: int
    resolved_complaints: int
    sla_compliance_rate: float
    total_events: int
    total_event_rsvps: int
    active_conflicts: int
    resolved_conflicts: int
    knowledge_nodes_count: int
    knowledge_edges_count: int

class BroadcastMetrics(BaseModel):
    total_messages_dispatched: int
    total_messages_delivered: int
    total_messages_opened: int
    delivery_rate: float
    open_rate: float
    channels: Dict[str, int]

class ComplaintAnalytics(BaseModel):
    by_category: Dict[str, int]
    by_priority: Dict[str, int]
    by_status: Dict[str, int]
    average_resolution_hours: float
    sla_breaches_count: int

class EventAnalytics(BaseModel):
    by_category: Dict[str, int]
    total_capacity: int
    total_registrations: int
    average_occupancy_rate: float

class ConflictAnalytics(BaseModel):
    by_type: Dict[str, int]
    by_severity: Dict[str, int]
    active_count: int
    resolved_count: int
    prevented_conflicts_count: int

class InstitutionalAnalyticsResponse(BaseModel):
    tenant_id: str
    university_name: str
    overview: OverviewMetrics
    broadcast_metrics: BroadcastMetrics
    complaint_analytics: ComplaintAnalytics
    event_analytics: EventAnalytics
    conflict_analytics: ConflictAnalytics

class DailyBriefScheduleItem(BaseModel):
    time: str
    course_code: str
    course_name: str
    venue: str
    faculty_name: str
    status: str = "SCHEDULED"

class DailyBriefDeadlineItem(BaseModel):
    title: str
    due_date: str
    urgency: str
    course_or_category: str

class DailyBriefNoticeItem(BaseModel):
    id: str
    title: str
    category: str
    urgency: str
    posted_date: str

class DailyBriefResponse(BaseModel):
    date: str
    greeting: str
    user_name: str
    role: str
    cohort_info: str
    attendance_percentage: float
    attendance_status: str
    schedule_items: List[DailyBriefScheduleItem]
    upcoming_deadlines: List[DailyBriefDeadlineItem]
    high_priority_notices: List[DailyBriefNoticeItem]
    registered_events: List[Dict[str, Any]]
    ai_action_items: List[str]

class NAACAuditReportResponse(BaseModel):
    tenant_id: str
    institution_name: str
    generated_at: str
    academic_year: str
    criteria_1_curricular: Dict[str, Any]
    criteria_2_teaching_learning: Dict[str, Any]
    criteria_3_student_support: Dict[str, Any]
    criteria_4_governance_practices: Dict[str, Any]
    institutional_health_score: float
    accreditation_readiness: str
