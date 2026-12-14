from typing import Dict, Any, List
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.user import User
from app.ai.agents.base_agent import BaseAgent
from app.ai.tools.db_tools import DatabaseTools
from app.ai.tools.permission_broker import PermissionBroker

class ComplaintAgent(BaseAgent):
    agent_id = "complaint_agent"
    agent_name = "Campus Grievance & Complaint Desk Agent"
    description = "Specialized in campus facility grievances, maintenance ticket tracking, SLA monitoring, and resolution status."
    primary_intent = "COMPLAINT"

    async def run(
        self,
        db: AsyncSession,
        user: User,
        query: str
    ) -> Dict[str, Any]:
        tool_calls: List[Dict[str, Any]] = []

        allowed, denial_reason = PermissionBroker.can_execute_tool(user.role, "query_complaints")
        if not allowed:
            return {
                "response_text": f"Permission Denied: {denial_reason}",
                "tool_calls": [{
                    "tool_name": "query_complaints",
                    "tool_input": {"user_id": str(user.id)},
                    "status": "FORBIDDEN",
                    "summary": denial_reason
                }],
                "citations": [],
                "metadata": {"error": "RBAC_REJECTED"}
            }

        complaints = await DatabaseTools.search_tenant_complaints(
            db=db,
            tenant_id=user.tenant_id,
            user_id=str(user.id),
            user_role=user.role,
            query=query
        )

        tool_calls.append({
            "tool_name": "query_complaints",
            "tool_input": {"tenant_id": user.tenant_id, "user_id": str(user.id), "user_role": user.role},
            "status": "SUCCESS",
            "summary": f"Fetched {len(complaints)} grievance tickets for account {user.email}."
        })

        if not complaints:
            return {
                "response_text": (
                    f"No active grievance or maintenance tickets found for your account in **{user.tenant_id}**.\n\n"
                    f"If you need to report an infrastructure, lab, or academic issue, visit the **Complaints Desk** tab to submit a new ticket."
                ),
                "tool_calls": tool_calls,
                "citations": [],
                "metadata": {"count": 0}
            }

        lines = [f"🛠️ **Grievance Desk Summary** ({user.tenant_id}):\n"]
        citations = []

        for idx, c in enumerate(complaints, 1):
            status_badge = {
                "OPEN": "🟡 OPEN",
                "ASSIGNED": "🔵 ASSIGNED",
                "IN_PROGRESS": "🟣 IN PROGRESS",
                "RESOLVED": "🟢 RESOLVED",
                "CLOSED": "⚪ CLOSED"
            }.get(c["status"], c["status"])

            lines.append(
                f"**{idx}. {c['title']}** [{status_badge}]\n"
                f"- **Category & Location**: {c['category']} | {c['location']}\n"
                f"- **Priority**: {c['priority']}\n"
                f"- **Description**: {c['description']}\n"
                f"- **Resolution Update**: {c['resolution_notes']}\n"
            )

            citations.append({
                "document_title": f"Complaint Ticket: {c['title']}",
                "chunk_index": idx,
                "content": f"Ticket: {c['title']}, Status: {c['status']}, Location: {c['location']}",
                "doc_type": "GRIEVANCE",
                "similarity": 0.95
            })

        lines.append("For urgent escalation, please visit the Department Maintenance Section.")

        return {
            "response_text": "\n".join(lines),
            "tool_calls": tool_calls,
            "citations": citations,
            "metadata": {"count": len(complaints)}
        }
