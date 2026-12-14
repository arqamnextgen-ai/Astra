from typing import List, Optional, Dict, Any
import uuid
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException, status
from app.models.graph import GraphNode, GraphEdge
from app.models.user import User
from app.models.audit import AuditLog
from app.schemas.graph import GraphNodeCreate, GraphEdgeCreate
from app.ai.graph.graph_client import campus_graph_engine

class CampusKnowledgeGraphService:
    """
    Campus Knowledge Graph Service.
    Coordinates database persistence, audit logging, and in-memory graph operations
    with tenant-level isolation.
    """

    @classmethod
    async def get_subgraph(
        cls,
        db: AsyncSession,
        tenant_id: str,
        label_filter: Optional[str] = None,
        search_query: Optional[str] = None
    ) -> Dict[str, Any]:
        return await campus_graph_engine.get_subgraph(
            db=db,
            tenant_id=tenant_id,
            label_filter=label_filter,
            search_query=search_query
        )

    @classmethod
    async def create_node(
        cls,
        db: AsyncSession,
        tenant_id: str,
        user: User,
        node_in: GraphNodeCreate
    ) -> GraphNode:
        node = GraphNode(
            tenant_id=tenant_id,
            label=node_in.label.strip().capitalize(),
            name=node_in.name.strip(),
            properties=node_in.properties or {}
        )
        db.add(node)
        await db.commit()
        await db.refresh(node)

        # Audit log
        audit = AuditLog(
            tenant_id=tenant_id,
            user_id=user.id,
            user_email=user.email,
            user_role=user.role,
            action="CREATE_GRAPH_NODE",
            resource_type="GraphNode",
            resource_id=str(node.id),
            details={"label": node.label, "name": node.name}
        )
        db.add(audit)
        await db.commit()

        # Sync graph cache
        await campus_graph_engine.sync_from_db(db, tenant_id)
        return node

    @classmethod
    async def create_edge(
        cls,
        db: AsyncSession,
        tenant_id: str,
        user: User,
        edge_in: GraphEdgeCreate
    ) -> GraphEdge:
        src_id = edge_in.source_node_id if isinstance(edge_in.source_node_id, uuid.UUID) else uuid.UUID(str(edge_in.source_node_id))
        tgt_id = edge_in.target_node_id if isinstance(edge_in.target_node_id, uuid.UUID) else uuid.UUID(str(edge_in.target_node_id))

        # Validate both source and target belong to the same tenant
        stmt_src = select(GraphNode).where(GraphNode.id == src_id, GraphNode.tenant_id == tenant_id)
        res_src = await db.execute(stmt_src)
        if not res_src.scalar_one_or_none():
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Source node {src_id} not found in tenant {tenant_id}."
            )

        stmt_tgt = select(GraphNode).where(GraphNode.id == tgt_id, GraphNode.tenant_id == tenant_id)
        res_tgt = await db.execute(stmt_tgt)
        if not res_tgt.scalar_one_or_none():
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Target node {tgt_id} not found in tenant {tenant_id}."
            )

        edge = GraphEdge(
            tenant_id=tenant_id,
            source_node_id=src_id,
            target_node_id=tgt_id,
            relation_type=edge_in.relation_type.strip().upper(),
            properties=edge_in.properties or {}
        )
        db.add(edge)
        await db.commit()
        await db.refresh(edge)

        # Audit log
        audit = AuditLog(
            tenant_id=tenant_id,
            user_id=user.id,
            user_email=user.email,
            user_role=user.role,
            action="CREATE_GRAPH_EDGE",
            resource_type="GraphEdge",
            resource_id=str(edge.id),
            details={
                "source_id": str(src_id),
                "target_id": str(tgt_id),
                "relation_type": edge.relation_type
            }
        )
        db.add(audit)
        await db.commit()

        # Sync graph cache
        await campus_graph_engine.sync_from_db(db, tenant_id)
        return edge

    @classmethod
    async def get_node_neighbors(
        cls,
        db: AsyncSession,
        tenant_id: str,
        node_id: str,
        depth: int = 1
    ) -> Dict[str, Any]:
        return await campus_graph_engine.get_node_neighbors(
            db=db,
            tenant_id=tenant_id,
            node_id=node_id,
            depth=depth
        )

    @classmethod
    async def find_shortest_path(
        cls,
        db: AsyncSession,
        tenant_id: str,
        source_node_id: str,
        target_node_id: str
    ) -> Optional[Dict[str, Any]]:
        return await campus_graph_engine.find_shortest_path(
            db=db,
            tenant_id=tenant_id,
            source_node_id=source_node_id,
            target_node_id=target_node_id
        )

    @classmethod
    async def get_prerequisites(
        cls,
        db: AsyncSession,
        tenant_id: str,
        course_name_or_code: str
    ) -> Dict[str, Any]:
        return await campus_graph_engine.get_prerequisite_tree(
            db=db,
            tenant_id=tenant_id,
            course_name_or_code=course_name_or_code
        )

    @classmethod
    async def hybrid_graph_rag_query(
        cls,
        db: AsyncSession,
        tenant_id: str,
        query: str
    ) -> Dict[str, Any]:
        return await campus_graph_engine.hybrid_graph_rag_query(
            db=db,
            tenant_id=tenant_id,
            query=query
        )
