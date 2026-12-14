from typing import Dict, Any, List
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.user import User
from app.ai.agents.base_agent import BaseAgent
from app.ai.tools.db_tools import DatabaseTools
from app.ai.tools.permission_broker import PermissionBroker
from app.ai.llm.grounded_reasoner import GroundedReasoner

class AcademicAgent(BaseAgent):
    agent_id = "academic_agent"
    agent_name = "Academic & Ordinance Agent"
    description = "Specialized in university academic regulations, attendance ordinances, grading criteria, syllabus, and project evaluation policies."
    primary_intent = "ACADEMIC"

    async def run(
        self,
        db: AsyncSession,
        user: User,
        query: str
    ) -> Dict[str, Any]:
        tool_calls: List[Dict[str, Any]] = []
        citations: List[Dict[str, Any]] = []

        # Verify tool permission
        allowed, denial_reason = PermissionBroker.can_execute_tool(user.role, "query_academic_knowledge")
        if not allowed:
            return {
                "response_text": f"Permission Denied: {denial_reason}",
                "tool_calls": [{
                    "tool_name": "query_academic_knowledge",
                    "tool_input": {"tenant_id": user.tenant_id, "query": query},
                    "status": "FORBIDDEN",
                    "summary": denial_reason
                }],
                "citations": [],
                "metadata": {"error": "RBAC_REJECTED"}
            }

        # Execute institutional RAG search
        knowledge_res = await DatabaseTools.search_academic_knowledge(
            db=db,
            tenant_id=user.tenant_id,
            user_role=user.role,
            query=query,
            limit=3
        )

        tool_calls.append({
            "tool_name": "query_academic_knowledge",
            "tool_input": {"tenant_id": user.tenant_id, "user_role": user.role, "query": query},
            "status": "SUCCESS",
            "summary": f"Retrieved {knowledge_res['count']} verified ordinance/curriculum segments."
        })

        citations = knowledge_res["citations"]

        response_text = await GroundedReasoner.synthesize(
            query=query,
            intent=self.primary_intent,
            user_role=user.role,
            user_tenant=user.tenant_id,
            tool_results=tool_calls,
            citations=citations,
        )

        return {
            "response_text": response_text,
            "tool_calls": tool_calls,
            "citations": citations,
            "metadata": {
                "matches_found": len(citations),
                "tenant_id": user.tenant_id
            }
        }
