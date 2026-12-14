from typing import Dict, Any, List
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.user import User
from app.ai.agents.base_agent import BaseAgent
from app.ai.tools.db_tools import DatabaseTools
from app.ai.tools.permission_broker import PermissionBroker

class StudentAgent(BaseAgent):
    agent_id = "student_agent"
    agent_name = "Student Profile & Academic Record Agent"
    description = "Specialized in personal student records, enrollment credentials, batch allocation, and active status tracking."
    primary_intent = "STUDENT"

    async def run(
        self,
        db: AsyncSession,
        user: User,
        query: str
    ) -> Dict[str, Any]:
        tool_calls: List[Dict[str, Any]] = []

        allowed, denial_reason = PermissionBroker.can_execute_tool(user.role, "query_student_records")
        if not allowed:
            return {
                "response_text": f"Permission Denied: {denial_reason}",
                "tool_calls": [{
                    "tool_name": "query_student_records",
                    "tool_input": {"user_id": str(user.id)},
                    "status": "FORBIDDEN",
                    "summary": denial_reason
                }],
                "citations": [],
                "metadata": {"error": "RBAC_REJECTED"}
            }

        profile = await DatabaseTools.lookup_student_profile(
            db=db,
            tenant_id=user.tenant_id,
            user_id=str(user.id),
            user_role=user.role
        )

        tool_calls.append({
            "tool_name": "query_student_records",
            "tool_input": {"user_id": str(user.id), "tenant_id": user.tenant_id, "role": user.role},
            "status": "SUCCESS" if profile else "NOT_FOUND",
            "summary": "Retrieved authenticated profile and academic record from university registry."
        })

        if not profile:
            return {
                "response_text": f"No student registry entry located for identifier: {user.email}.",
                "tool_calls": tool_calls,
                "citations": [],
                "metadata": {"found": False}
            }

        response_text = (
            f"🎓 **University Academic Record** ({profile['tenant_id']}):\n\n"
            f"- **Student Name**: {profile['full_name']}\n"
            f"- **Enrollment Number**: `{profile['enrollment_no']}`\n"
            f"- **Department**: {profile['department']} ({profile['department_code']})\n"
            f"- **Current Semester**: Semester {profile['semester']}\n"
            f"- **Academic Batch**: {profile['batch']}\n"
            f"- **Active Grievances**: {profile['active_grievances_count']} ticket(s) currently open\n\n"
            f"ℹ️ *Note: Your academic credentials are verified against the {profile['tenant_id']} Institutional Student Information System.*"
        )

        return {
            "response_text": response_text,
            "tool_calls": tool_calls,
            "citations": [{
                "document_title": f"Student Record: {profile['enrollment_no']}",
                "chunk_index": 0,
                "content": f"Verified student {profile['full_name']}, Semester {profile['semester']}, {profile['department']}",
                "doc_type": "STUDENT_RECORD",
                "similarity": 0.99
            }],
            "metadata": profile
        }
