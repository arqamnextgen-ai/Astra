from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.api.deps import get_current_user, AuthenticatedContext
from app.schemas.rag import RAGQueryRequest, RAGQueryResponse
from app.ai.agents.supervisor import campus_supervisor

router = APIRouter()

@router.post("/query", response_model=RAGQueryResponse)
async def query_knowledge_base(
    req: RAGQueryRequest,
    ctx: AuthenticatedContext = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Execute autonomous multi-agent university intelligence query.
    Classifies intent, enforces RBAC via PermissionBroker, executes audited tools,
    and returns grounded response with complete tool execution trace.
    """
    response_data = await campus_supervisor.route_and_execute(
        db=db,
        user=ctx.user,
        query=req.query,
        forced_agent_id=req.forced_agent_id,
        selected_model=req.selected_model
    )
    return response_data

