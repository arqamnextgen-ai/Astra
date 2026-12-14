from abc import ABC, abstractmethod
from typing import Dict, Any, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.user import User

class BaseAgent(ABC):
    """
    Abstract Base Sub-Agent.
    Every agent operates within the authenticated user's tenant sandbox and
    interacts with university data strictly through audited tool calls.
    """

    agent_id: str
    agent_name: str
    description: str
    primary_intent: str

    @abstractmethod
    async def run(
        self,
        db: AsyncSession,
        user: User,
        query: str
    ) -> Dict[str, Any]:
        """
        Execute sub-agent workflow.
        Returns:
            {
                "response_text": str,
                "tool_calls": List[Dict[str, Any]],
                "citations": List[Dict[str, Any]],
                "metadata": Dict[str, Any]
            }
        """
        pass
