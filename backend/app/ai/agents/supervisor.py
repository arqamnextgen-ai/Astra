from typing import Dict, Any, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.user import User
from app.ai.agents.base_agent import BaseAgent
from app.ai.agents.academic_agent import AcademicAgent
from app.ai.agents.notice_agent import NoticeAgent
from app.ai.agents.student_agent import StudentAgent
from app.ai.agents.complaint_agent import ComplaintAgent
from app.ai.agents.broadcast_agent import BroadcastAgent
from app.ai.tools.permission_broker import PermissionBroker

class CampusSupervisorAgent:
    """
    Autonomous Multi-Agent Orchestrator & Intent Router.
    Analyzes campus queries, classifies domain intents, performs RBAC security gating,
    and delegates task execution to specialized sub-agents with full tool execution auditing.
    """

    def __init__(self):
        self.academic_agent = AcademicAgent()
        self.notice_agent = NoticeAgent()
        self.student_agent = StudentAgent()
        self.complaint_agent = ComplaintAgent()
        self.broadcast_agent = BroadcastAgent()

        self.agents: Dict[str, BaseAgent] = {
            "ACADEMIC": self.academic_agent,
            "NOTICE": self.notice_agent,
            "STUDENT": self.student_agent,
            "COMPLAINT": self.complaint_agent,
            "BROADCAST": self.broadcast_agent,
        }

    def classify_intent(self, query: str) -> tuple[str, float]:
        """
        Classifies query intent using semantic keywords, institutional terminology, and context.
        Returns: (intent_name, confidence_score)
        """
        q = query.lower()

        # Broadcast telemetry & dispatch
        broadcast_keywords = ["broadcast", "campaign", "delivery rate", "open rate", "dispatch", "telemetry", "reach", "channel analytics"]
        if any(kw in q for kw in broadcast_keywords):
            score = 0.95 if ("delivery" in q or "broadcast" in q) else 0.85
            return "BROADCAST", score

        # Campus grievances & maintenance tickets
        complaint_keywords = ["complaint", "grievance", "ticket", "malfunction", "tripping", "broken", "repair", "maintenance", "ac unit", "air condition", "dirty", "sanitation", "status of my ticket"]
        if any(kw in q for kw in complaint_keywords):
            score = 0.95 if ("ticket" in q or "complaint" in q or "grievance" in q) else 0.88
            return "COMPLAINT", score

        # Personal student records & credentials
        student_keywords = ["my profile", "my enrollment", "my batch", "my semester", "my record", "student details", "who am i", "my credentials", "enrollment number"]
        if any(kw in q for kw in student_keywords):
            return "STUDENT", 0.96

        # Real-time circulars & notices
        notice_keywords = ["notice", "circular", "deadline", "event", "placement", "recruitment", "drive", "convocation", "viva schedule", "upcoming", "announcement", "tcs", "infosys"]
        if any(kw in q for kw in notice_keywords):
            return "NOTICE", 0.92

        # Academic ordinances & regulations
        academic_keywords = ["ordinance", "attendance", "regulation", "credits", "credit", "syllabus", "criteria", "ieee", "policy", "minimum attendance", "exam rule", "passing", "percentage required"]
        if any(kw in q for kw in academic_keywords):
            return "ACADEMIC", 0.94

        # Default fallback to academic regulations RAG
        return "ACADEMIC", 0.70

    async def route_and_execute(
        self,
        db: AsyncSession,
        user: User,
        query: str,
        forced_agent_id: Optional[str] = None,
        selected_model: Optional[str] = "claude-3.5-sonnet"
    ) -> Dict[str, Any]:
        """
        Routes incoming query to the optimal sub-agent, runs execution,
        records tool call traces and audit trails, powered by the selected multi-model.
        """
        chosen_model = selected_model or "claude-3.5-sonnet"

        # Determine intent & target agent
        if forced_agent_id:
            agent_map = {
                "academic_agent": "ACADEMIC",
                "notice_agent": "NOTICE",
                "student_agent": "STUDENT",
                "complaint_agent": "COMPLAINT",
                "broadcast_agent": "BROADCAST"
            }
            intent = agent_map.get(forced_agent_id, "ACADEMIC")
            confidence = 1.0
        else:
            intent, confidence = self.classify_intent(query)

        agent = self.agents.get(intent, self.academic_agent)

        # RBAC pre-check via PermissionBroker
        agent_class_name = agent.__class__.__name__
        is_allowed, denial_reason = PermissionBroker.can_access_agent(user.role, agent_class_name)

        if not is_allowed:
            tool_calls = [{
                "tool_name": f"access_{agent.agent_id}",
                "tool_input": {"role": user.role, "tenant_id": user.tenant_id, "intent": intent, "model": chosen_model},
                "status": "FORBIDDEN",
                "summary": denial_reason
            }]
            return {
                "query": query,
                "answer": f"🛡️ **Institutional Permission Denied**\n\n{denial_reason}\n\nPlease switch to an authorized administrative role (HOD / Dean) in the header dropdown.",
                "citations": [],
                "tenant_id": user.tenant_id,
                "resolved_by_agent": f"{agent.agent_name} (Blocked by Security Guard)",
                "agent_id": agent.agent_id,
                "selected_model": chosen_model,
                "intent_detected": intent,
                "intent_confidence": confidence,
                "rbac_allowed": False,
                "tool_calls": tool_calls,
                "metadata": {
                    "error": "RBAC_RESTRICTED",
                    "required_roles": ["HOD", "DEAN", "SUPER_ADMIN"] if intent == "BROADCAST" else ["ALL"],
                    "current_role": user.role,
                    "model": chosen_model
                }
            }

        # Execute target agent
        result = await agent.run(db=db, user=user, query=query)

        return {
            "query": query,
            "answer": result.get("response_text", ""),
            "citations": result.get("citations", []),
            "tenant_id": user.tenant_id,
            "resolved_by_agent": agent.agent_name,
            "agent_id": agent.agent_id,
            "selected_model": chosen_model,
            "intent_detected": intent,
            "intent_confidence": confidence,
            "rbac_allowed": True,
            "tool_calls": result.get("tool_calls", []),
            "metadata": {**result.get("metadata", {}), "model": chosen_model}
        }

# Global singleton orchestrator
campus_supervisor = CampusSupervisorAgent()
