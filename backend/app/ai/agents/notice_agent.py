from typing import Dict, Any, List
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.user import User
from app.ai.agents.base_agent import BaseAgent
from app.ai.tools.db_tools import DatabaseTools
from app.ai.tools.permission_broker import PermissionBroker

class NoticeAgent(BaseAgent):
    agent_id = "notice_agent"
    agent_name = "Notice & Circular Agent"
    description = "Specialized in real-time university notices, deadlines, placement notifications, examination dates, and event announcements."
    primary_intent = "NOTICE"

    async def run(
        self,
        db: AsyncSession,
        user: User,
        query: str
    ) -> Dict[str, Any]:
        tool_calls: List[Dict[str, Any]] = []

        allowed, denial_reason = PermissionBroker.can_execute_tool(user.role, "query_notice_feed")
        if not allowed:
            return {
                "response_text": f"Permission Denied: {denial_reason}",
                "tool_calls": [{
                    "tool_name": "query_notice_feed",
                    "tool_input": {"tenant_id": user.tenant_id, "query": query},
                    "status": "FORBIDDEN",
                    "summary": denial_reason
                }],
                "citations": [],
                "metadata": {"error": "RBAC_REJECTED"}
            }

        notices = await DatabaseTools.search_tenant_notices(
            db=db,
            tenant_id=user.tenant_id,
            query=query,
            limit=4
        )

        tool_calls.append({
            "tool_name": "query_notice_feed",
            "tool_input": {"tenant_id": user.tenant_id, "query": query},
            "status": "SUCCESS",
            "summary": f"Found {len(notices)} matching published campus notices."
        })

        if not notices:
            return {
                "response_text": (
                    f"No active notices or circulars matching *'{query}'* were found in the official bulletin for **{user.tenant_id}**.\n\n"
                    f"Please check the Notice Feed tab or contact the department notice coordinator."
                ),
                "tool_calls": tool_calls,
                "citations": [],
                "metadata": {"matches_found": 0}
            }

        # Build formatted response
        lines = [f"📢 **University Notice Bulletin** ({user.tenant_id}):\n"]
        citations = []

        for idx, n in enumerate(notices, 1):
            urgency_icon = "🚨" if n["urgency"] in ["CRITICAL", "HIGH"] else "ℹ️"
            lines.append(
                f"**{idx}. {n['title']}** [{n['category']}] {urgency_icon}\n"
                f"- **Summary**: {n['summary']}\n"
                f"- **Deadline**: {n['deadline']} | **Venue**: {n['venue']}\n"
            )
            citations.append({
                "document_title": f"Notice: {n['title']}",
                "chunk_index": idx,
                "content": n["content_snippet"],
                "doc_type": "NOTICE",
                "similarity": 0.88 + (0.02 * (4 - idx))
            })

        lines.append("\n⚠️ *Please adhere to all stated deadlines to avoid academic penalty.*")

        return {
            "response_text": "\n".join(lines),
            "tool_calls": tool_calls,
            "citations": citations,
            "metadata": {"matches_found": len(notices)}
        }
