export type Role =
  | 'CHANCELLOR'
  | 'PRO_CHANCELLOR'
  | 'VICE_CHANCELLOR'
  | 'REGISTRAR'
  | 'DEPUTY_REGISTRAR'
  | 'DEAN'
  | 'COE'
  | 'DSW'
  | 'PROCTOR'
  | 'HOD'
  | 'FACULTY'
  | 'STAFF'
  | 'STUDENT'
  | 'SUPER_ADMIN';

export interface UserSession {
  user_id: string;
  email: string;
  full_name: string;
  role: Role;
  institutional_id?: string;
  enrollment_number?: string;
  tenant_id: string;
  tenant_name: string;
  department_id?: string;
  department_name?: string;
  access_token: string;
}

export interface Tenant {
  id: string;
  name: string;
  domain: string;
  logo_url?: string;
  config?: {
    primary_color?: string;
    allowed_channels?: string[];
    tagline?: string;
  };
}

export interface Notice {
  id: string;
  tenant_id: string;
  title: string;
  raw_content: string;
  summary?: string;
  category: string;
  urgency: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: string;
  department_id?: string;
  target_roles: string[];
  target_batches: string[];
  event_date?: string;
  deadline_date?: string;
  venue?: string;
  has_conflict: boolean;
  conflict_notes?: string;
  created_at: string;
}

export interface Complaint {
  id: string;
  tenant_id: string;
  student_id: string;
  department_id?: string;
  category: string;
  location: string;
  title: string;
  description: string;
  status: 'OPEN' | 'ASSIGNED' | 'IN_PROGRESS' | 'RESOLVED';
  priority: string;
  is_anonymous?: boolean;
  tracking_code?: string;
  incident_type?: string;
  created_at: string;
}

export interface Citation {
  document_title: string;
  chunk_index: number;
  content: string;
  doc_type: string;
  similarity: number;
}

export interface ToolCallRecord {
  tool_name: string;
  tool_input: Record<string, any>;
  status: 'SUCCESS' | 'FORBIDDEN' | 'FAILED' | 'NOT_FOUND';
  summary: string;
}

export interface RAGResponse {
  query: string;
  answer: string;
  citations: Citation[];
  tenant_id: string;
  resolved_by_agent: string;
  agent_id?: string;
  intent_detected?: string;
  intent_confidence?: number;
  rbac_allowed?: boolean;
  tool_calls?: ToolCallRecord[];
  metadata?: Record<string, any>;
}

export interface RAGDocument {
  id: string;
  tenant_id: string;
  title: string;
  doc_type: string;
  access_level: 'PUBLIC' | 'STUDENT_ONLY' | 'FACULTY_ONLY' | 'ADMIN_ONLY';
  department_id?: string;
  file_path?: string;
  total_chunks: number;
  created_at: string;
}

export interface RAGChunk {
  id: string;
  chunk_index: number;
  content: string;
  chunk_metadata: {
    page_number?: number;
    doc_title?: string;
    char_length?: number;
    [key: string]: any;
  };
}

// Phase 3: SmartBroadcast Studio & University Audience Engine Types
export interface RecipientSample {
  id: string;
  name: string;
  email: string;
  role: string;
  department_name?: string;
  programme_name?: string;
  year?: number;
  section?: string;
  group?: string;
}

export interface DemographicBreakdown {
  total_eligible: number;
  by_role: Record<string, number>;
  by_department: Record<string, number>;
  sample_recipients: RecipientSample[];
}

export interface DispatchSchedule {
  mode: 'IMMEDIATE' | 'SCHEDULED';
  recommended_time?: string;
  reason: string;
}

export interface BroadcastPreviewData {
  notice_id: string;
  notice_title: string;
  notice_urgency: string;
  target_audience_summary: string;
  estimated_recipient_count: number;
  demographic_breakdown: DemographicBreakdown;
  recommended_channels: string[];
  dispatch_schedule: DispatchSchedule;
  channel_previews: {
    EMAIL: { subject: string; html: string; text: string };
    WHATSAPP: { text: string; template_name: string; cta_button: string };
    PORTAL: { banner_text: string; urgency_badge: string; badge_color: string; category: string; cta_link: string };
  };
}

export interface BroadcastRecipientLog {
  id: string;
  recipient_email: string;
  recipient_name: string;
  recipient_role: string;
  channel: string;
  status: 'PENDING' | 'ACCEPTED' | 'SENT' | 'DELIVERED' | 'OPENED' | 'BOUNCED' | 'FAILED' | 'RETRYING';
  provider_message_id?: string;
  error_message?: string;
  sent_at?: string;
  delivered_at?: string;
  opened_at?: string;
}

export interface BroadcastJob {
  id: string;
  tenant_id: string;
  notice_id: string;
  notice_title?: string;
  channels: string[];
  status: string;
  provider_used?: string;
  total_recipients: number;
  delivered_count: number;
  opened_count: number;
  bounced_count?: number;
  failed_count: number;
  scheduled_at?: string;
  created_at: string;
}

export interface AcademicStructureMeta {
  departments: Array<{ id: string; name: string; code: string }>;
  programmes: Array<{ id: string; name: string; code: string; department_id: string; duration_years: number; total_semesters: number }>;
  specializations: Array<{ id: string; name: string; code: string; programme_id: string }>;
  courses: Array<{ id: string; name: string; code: string; department_id?: string; programme_id?: string }>;
  groups: string[];
  sections: string[];
  batches: string[];
}

export interface AudienceResolutionResult {
  recipient_count: number;
  criteria_summary: string;
  is_broad_audience: boolean;
  is_entire_institution: boolean;
  warning?: string;
  sample_recipients: RecipientSample[];
  parsed_filter: Record<string, any>;
}

export interface AudienceSegment {
  id: string;
  name: string;
  description?: string;
  filter_rules: Record<string, any>;
  is_system_preset: boolean;
  created_at: string;
}

export interface AIEmailGenerated {
  subject: string;
  html: string;
  text: string;
}

// Phase 5: Campus Events & Academic Calendar Types
export interface CampusEvent {
  id: string;
  tenant_id: string;
  department_id?: string;
  title: string;
  description: string;
  category: string;
  venue: string;
  start_time: string;
  end_time: string;
  is_registration_open: boolean;
  max_capacity: number;
  registered_count: number;
  status: string;
  target_roles: string[];
  created_by?: string;
  created_at: string;
  is_user_registered: boolean;
  user_qr_pass?: string;
}

export interface EventRegistrationResponse {
  id: string;
  tenant_id: string;
  event_id: string;
  user_id: string;
  status: string;
  qr_pass_code: string;
  notes?: string;
  created_at: string;
}

export interface CalendarItem {
  id: string;
  title: string;
  category: string;
  date: string;
  venue: string;
  status: string;
  urgency_or_priority: string;
}

export interface EventCertificate {
  certificate_id: string;
  recipient_name: string;
  recipient_email: string;
  recipient_institutional_id?: string;
  event_title: string;
  event_category: string;
  event_venue: string;
  event_date: string;
  tenant_id: string;
  tenant_name: string;
  issued_at: string;
  verification_hash: string;
  verification_url: string;
  qr_code_data: string;
}

export interface CertificateVerificationResult {
  is_valid: boolean;
  certificate_id: string;
  recipient_name: string;
  event_title: string;
  institution: string;
  issued_at: string;
  verification_hash: string;
  status: string;
}

export interface DailyBriefScheduleItem {
  time: string;
  course_code: string;
  course_name: string;
  venue: string;
  faculty_name: string;
  status: string;
}

export interface DailyBriefDeadlineItem {
  title: string;
  due_date: string;
  urgency: string;
  course_or_category: string;
}

export interface DailyBriefNoticeItem {
  id: string;
  title: string;
  category: string;
  urgency: string;
  posted_date: string;
}

export interface DailyBriefData {
  date: string;
  greeting: string;
  user_name: string;
  role: string;
  cohort_info: string;
  attendance_percentage: number;
  attendance_status: string;
  schedule_items: DailyBriefScheduleItem[];
  upcoming_deadlines: DailyBriefDeadlineItem[];
  high_priority_notices: DailyBriefNoticeItem[];
  registered_events: Array<{
    event_id: string;
    title: string;
    category: string;
    start_time: string;
    venue: string;
    registration_status: string;
    checked_in: boolean;
    has_certificate: boolean;
  }>;
  ai_action_items: string[];
}

export interface NAACAuditReport {
  tenant_id: string;
  institution_name: string;
  generated_at: string;
  academic_year: string;
  criteria_1_curricular: Record<string, any>;
  criteria_2_teaching_learning: Record<string, any>;
  criteria_3_student_support: Record<string, any>;
  criteria_4_governance_practices: Record<string, any>;
  institutional_health_score: number;
  accreditation_readiness: string;
}

export interface BroadcastAnalytics {
  total_jobs: number;
  total_messages_dispatched: number;
  total_messages_delivered: number;
  total_messages_opened: number;
  overall_delivery_rate: number;
  overall_open_rate: number;
  channel_breakdown: Record<string, number>;
  status_breakdown: Record<string, number>;
}

// Phase 6: Campus Knowledge Graph & Graph RAG Types
export interface GraphNode {
  id: string;
  label: string;
  name: string;
  properties: Record<string, any>;
  degree?: number;
  in_degree?: number;
  out_degree?: number;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  relation_type: string;
  properties: Record<string, any>;
}

export interface GraphMetrics {
  total_nodes: number;
  total_edges: number;
  subgraph_nodes: number;
  subgraph_edges: number;
  density: number;
  average_degree: number;
}

export interface GraphSubgraph {
  tenant_id: string;
  metrics: GraphMetrics;
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface GraphPathHop {
  from_node: { id: string; name: string; label: string };
  relation: string;
  direction: string;
  to_node: { id: string; name: string; label: string };
}

export interface GraphPathResult {
  path_length: number;
  nodes: GraphNode[];
  hops: GraphPathHop[];
}

export interface GraphPrerequisiteResult {
  found: boolean;
  message?: string;
  target_course?: GraphNode;
  prerequisites: {
    course: string;
    code: string;
    requires: string;
    requires_code: string;
    properties: Record<string, any>;
  }[];
  unlocked_courses: {
    course: string;
    code: string;
  }[];
  total_prerequisite_depth: number;
}

export interface GraphRagResult {
  query: string;
  tenant_id: string;
  answer: string;
  confidence: number;
  seed_entities_matched: string[];
  relational_facts: string[];
  traversed_hops: {
    source: string;
    source_label: string;
    relation: string;
    target: string;
    target_label: string;
  }[];
  nodes_traversed_count: number;
}

// Phase 7: Conflict Detection & Institutional Analytics Types
export interface ConflictAdvisory {
  id: string;
  tenant_id: string;
  conflict_type: 'SEMANTIC_DUPLICATE' | 'DATE_TIMELINE_MISMATCH' | 'VENUE_DOUBLE_BOOKING' | 'SCHEDULE_CLASH';
  severity: 'CRITICAL' | 'WARNING' | 'ADVISORY';
  status: 'ACTIVE' | 'RESOLVED' | 'DISMISSED';
  title: string;
  description: string;
  source_entity_type: string;
  source_entity_id: string;
  source_entity_title?: string;
  conflicting_entity_type?: string;
  conflicting_entity_id?: string;
  conflicting_entity_title?: string;
  details: Record<string, any>;
  resolution_action?: string;
  resolution_notes?: string;
  resolved_by?: string;
  resolved_at?: string;
  created_at: string;
}

export interface ConflictScanResult {
  has_conflict: boolean;
  conflict_type?: string;
  severity?: string;
  message: string;
  suggested_action?: string;
  conflicting_item?: Record<string, any>;
}

export interface InstitutionalAnalyticsData {
  tenant_id: string;
  university_name: string;
  overview: {
    total_students: number;
    total_faculty: number;
    total_departments: number;
    total_notices: number;
    total_broadcasts: number;
    open_complaints: number;
    resolved_complaints: number;
    sla_compliance_rate: number;
    total_events: number;
    total_event_rsvps: number;
    active_conflicts: number;
    resolved_conflicts: number;
    knowledge_nodes_count: number;
    knowledge_edges_count: number;
  };
  broadcast_metrics: {
    total_messages_dispatched: number;
    total_messages_delivered: number;
    total_messages_opened: number;
    delivery_rate: number;
    open_rate: number;
    channels: Record<string, number>;
  };
  complaint_analytics: {
    by_category: Record<string, number>;
    by_priority: Record<string, number>;
    by_status: Record<string, number>;
    average_resolution_hours: number;
    sla_breaches_count: number;
  };
  event_analytics: {
    by_category: Record<string, number>;
    total_capacity: number;
    total_registrations: number;
    average_occupancy_rate: number;
  };
  conflict_analytics: {
    by_type: Record<string, number>;
    by_severity: Record<string, number>;
    active_count: number;
    resolved_count: number;
    prevented_conflicts_count: number;
  };
}

export interface ExamPaper {
  id: string;
  course_code: string;
  course_name: string;
  semester: string;
  title: string;
  status: 'UNDER_MODERATION' | 'APPROVED' | 'MODERATION_LOCKED' | 'UNLOCKED';
  moderation_locked: boolean;
  marks_frozen: boolean;
  uploaded_by: string;
  approved_by?: string | null;
  sha256_hash: string;
  watermark_meta?: string;
  created_at: string;
}

export interface ForensicWatermark {
  paper_id: string;
  viewer_id: string;
  viewer_role: string;
  institutional_id: string;
  timestamp: string;
  forensic_watermark: string;
  digital_signature_sha256: string;
  tamper_evident: boolean;
}

export interface WhistleblowerTicket {
  tracking_code: string;
  incident_type: string;
  category: string;
  location: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  resolution_notes?: string | null;
  sla_hours?: number;
  created_at: string;
  resolved_at?: string | null;
  comments?: any[];
}

export interface BatchUploadResult {
  status: string;
  total_files: number;
  successful_count: number;
  failed_count: number;
  target_audience: string;
  bulk_tags: string[];
  processed_documents: Array<{
    id: string;
    title: string;
    filename: string;
    size_bytes: number;
    status: string;
    chunks: number;
  }>;
  failed_files: Array<{ filename: string; error: string }>;
}


