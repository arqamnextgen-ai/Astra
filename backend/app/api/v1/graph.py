from typing import Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.api.deps import get_current_user, AuthenticatedContext
from app.models.user import UserRole
from app.schemas.graph import (
    GraphNodeCreate,
    GraphNodeResponse,
    GraphEdgeCreate,
    GraphEdgeResponse,
    GraphSubgraphResponse,
    GraphPathRequest,
    GraphPathResponse,
    GraphPrerequisiteResponse,
    GraphRagRequest,
    GraphRagResponse
)
from app.services.graph_service import CampusKnowledgeGraphService

router = APIRouter()

@router.get("/subgraph", response_model=GraphSubgraphResponse)
async def get_subgraph(
    label_filter: Optional[str] = None,
    search_query: Optional[str] = None,
    ctx: AuthenticatedContext = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Retrieve tenant-isolated campus knowledge subgraph with metrics and topology."""
    return await CampusKnowledgeGraphService.get_subgraph(
        db=db,
        tenant_id=ctx.tenant_id,
        label_filter=label_filter,
        search_query=search_query
    )

@router.get("/nodes/{node_id}/neighbors")
async def get_node_neighbors(
    node_id: str,
    depth: int = 1,
    ctx: AuthenticatedContext = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Retrieve ego subgraph and direct relationships around a given node."""
    return await CampusKnowledgeGraphService.get_node_neighbors(
        db=db,
        tenant_id=ctx.tenant_id,
        node_id=node_id,
        depth=depth
    )

@router.post("/path", response_model=Optional[GraphPathResponse])
async def find_connection_path(
    path_req: GraphPathRequest,
    ctx: AuthenticatedContext = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Find the shortest multi-hop relationship path connecting two entities."""
    path_result = await CampusKnowledgeGraphService.find_shortest_path(
        db=db,
        tenant_id=ctx.tenant_id,
        source_node_id=path_req.source_node_id,
        target_node_id=path_req.target_node_id
    )
    if not path_result:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No relationship path found between the specified entities."
        )
    return path_result

@router.get("/prerequisites", response_model=GraphPrerequisiteResponse)
async def get_course_prerequisites(
    course: str,
    ctx: AuthenticatedContext = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Retrieve course prerequisite dependency chain and unlocked downstream courses."""
    return await CampusKnowledgeGraphService.get_prerequisites(
        db=db,
        tenant_id=ctx.tenant_id,
        course_name_or_code=course
    )

@router.post("/rag-query", response_model=GraphRagResponse)
async def query_hybrid_graph_rag(
    rag_in: GraphRagRequest,
    ctx: AuthenticatedContext = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Hybrid Graph RAG reasoning endpoint.
    Extracts entities, traverses relational graph hops, and synthesizes accurate academic knowledge.
    """
    return await CampusKnowledgeGraphService.hybrid_graph_rag_query(
        db=db,
        tenant_id=ctx.tenant_id,
        query=rag_in.query
    )

@router.post("/nodes", response_model=GraphNodeResponse)
async def create_node(
    node_in: GraphNodeCreate,
    ctx: AuthenticatedContext = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Add a new node to the tenant campus knowledge graph."""
    if ctx.role not in [
        UserRole.SUPER_ADMIN.value,
        UserRole.REGISTRAR.value,
        UserRole.DEPUTY_REGISTRAR.value,
        UserRole.VICE_CHANCELLOR.value,
        UserRole.CHANCELLOR.value,
        UserRole.DEAN.value,
        UserRole.HOD.value,
        UserRole.FACULTY.value,
    ]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only faculty and administrative staff can create knowledge graph entities."
        )
    node = await CampusKnowledgeGraphService.create_node(
        db=db,
        tenant_id=ctx.tenant_id,
        user=ctx.user,
        node_in=node_in
    )
    return GraphNodeResponse(
        id=node.id,
        tenant_id=node.tenant_id,
        label=node.label,
        name=node.name,
        properties=node.properties or {},
        degree=0
    )

@router.post("/edges", response_model=GraphEdgeResponse)
async def create_edge(
    edge_in: GraphEdgeCreate,
    ctx: AuthenticatedContext = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Add a directed relationship edge between two nodes in the tenant knowledge graph."""
    if ctx.role not in [
        UserRole.SUPER_ADMIN.value,
        UserRole.REGISTRAR.value,
        UserRole.DEPUTY_REGISTRAR.value,
        UserRole.VICE_CHANCELLOR.value,
        UserRole.CHANCELLOR.value,
        UserRole.DEAN.value,
        UserRole.HOD.value,
        UserRole.FACULTY.value,
    ]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only faculty and administrative staff can create knowledge graph relationships."
        )
    edge = await CampusKnowledgeGraphService.create_edge(
        db=db,
        tenant_id=ctx.tenant_id,
        user=ctx.user,
        edge_in=edge_in
    )
    return GraphEdgeResponse(
        id=edge.id,
        tenant_id=edge.tenant_id,
        source=edge.source_node_id,
        target=edge.target_node_id,
        relation_type=edge.relation_type,
        properties=edge.properties or {}
    )
