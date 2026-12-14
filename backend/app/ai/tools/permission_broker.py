from typing import Tuple, Optional, List, Dict, Set

class PermissionBroker:
    """
    Centralized Tool & Agent Permission Broker.
    Enforces university Role-Based Access Control (RBAC) across all AI tools and agents,
    guaranteeing that student, faculty, and administrative boundaries are never breached.
    """

    TOOL_PERMISSIONS: Dict[str, Set[str]] = {
        # Academic knowledge query tool
        "query_academic_knowledge": {"STUDENT", "FACULTY", "STAFF", "HOD", "DEAN", "SUPER_ADMIN"},
        # Notice & Circular search tool
        "query_notice_feed": {"STUDENT", "FACULTY", "STAFF", "HOD", "DEAN", "SUPER_ADMIN"},
        # Student personal profile & record tool (Students can only see their own)
        "query_student_records": {"STUDENT", "FACULTY", "HOD", "DEAN", "SUPER_ADMIN"},
        # Campus grievance & complaints tool
        "query_complaints": {"STUDENT", "FACULTY", "STAFF", "HOD", "DEAN", "SUPER_ADMIN"},
        # SmartBroadcast dispatch & delivery analytics tool
        "query_broadcast_metrics": {"FACULTY", "HOD", "DEAN", "SUPER_ADMIN"},
        "trigger_broadcast": {"FACULTY", "HOD", "DEAN", "SUPER_ADMIN"},

        # Controlled AI Email Automation & Audience Engine Tools
        "resolve_audience": {"FACULTY", "HOD", "DEAN", "SUPER_ADMIN"},
        "generate_email": {"FACULTY", "HOD", "DEAN", "SUPER_ADMIN"},
        "preview_email": {"FACULTY", "HOD", "DEAN", "SUPER_ADMIN"},
        "request_approval": {"FACULTY", "HOD", "DEAN", "SUPER_ADMIN"},
        "send_email": {"FACULTY", "HOD", "DEAN", "SUPER_ADMIN"},
        "get_delivery_status": {"FACULTY", "HOD", "DEAN", "SUPER_ADMIN"},
    }

    AGENT_PERMISSIONS: Dict[str, Set[str]] = {
        "AcademicAgent": {"STUDENT", "FACULTY", "STAFF", "HOD", "DEAN", "SUPER_ADMIN"},
        "NoticeAgent": {"STUDENT", "FACULTY", "STAFF", "HOD", "DEAN", "SUPER_ADMIN"},
        "StudentAgent": {"STUDENT", "FACULTY", "HOD", "DEAN", "SUPER_ADMIN"},
        "ComplaintAgent": {"STUDENT", "FACULTY", "STAFF", "HOD", "DEAN", "SUPER_ADMIN"},
        "BroadcastAgent": {"FACULTY", "HOD", "DEAN", "SUPER_ADMIN"},
    }

    @classmethod
    def can_access_agent(cls, user_role: str, agent_name: str) -> Tuple[bool, Optional[str]]:
        allowed_roles = cls.AGENT_PERMISSIONS.get(agent_name)
        if not allowed_roles:
            return True, None
        
        if user_role in allowed_roles:
            return True, None
        
        return False, (
            f"Security Policy Violation: Agent '{agent_name}' requires elevated university credentials "
            f"({', '.join(sorted(allowed_roles))}). Current user role '{user_role}' is unauthorized."
        )

    @classmethod
    def can_execute_tool(cls, user_role: str, tool_name: str) -> Tuple[bool, Optional[str]]:
        allowed_roles = cls.TOOL_PERMISSIONS.get(tool_name)
        if not allowed_roles:
            return True, None

        if user_role in allowed_roles:
            return True, None

        return False, (
            f"Tool Execution Denied: Access to '{tool_name}' requires "
            f"roles [{', '.join(sorted(allowed_roles))}]. Role '{user_role}' was rejected."
        )

    @classmethod
    def get_tool_catalog(cls) -> List[Dict[str, any]]:
        return [
            {
                "tool_name": tool,
                "allowed_roles": sorted(list(roles)),
                "requires_elevation": "STUDENT" not in roles
            }
            for tool, roles in cls.TOOL_PERMISSIONS.items()
        ]
