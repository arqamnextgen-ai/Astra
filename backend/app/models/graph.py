import uuid
from sqlalchemy import Column, String, JSON, ForeignKey
from sqlalchemy.orm import relationship
from app.models.base import TenantAwareModel, GUID

class GraphNode(TenantAwareModel):
    __tablename__ = "graph_nodes"

    label = Column(String(64), nullable=False, index=True)  # Department, Course, Faculty, Room, Topic, Event
    name = Column(String(255), nullable=False, index=True)
    properties = Column(JSON, default=dict, nullable=False)

    outgoing_edges = relationship(
        "GraphEdge",
        foreign_keys="GraphEdge.source_node_id",
        back_populates="source_node",
        cascade="all, delete-orphan",
        lazy="selectin"
    )
    incoming_edges = relationship(
        "GraphEdge",
        foreign_keys="GraphEdge.target_node_id",
        back_populates="target_node",
        cascade="all, delete-orphan",
        lazy="selectin"
    )

class GraphEdge(TenantAwareModel):
    __tablename__ = "graph_edges"

    source_node_id = Column(GUID(), ForeignKey("graph_nodes.id", ondelete="CASCADE"), nullable=False, index=True)
    target_node_id = Column(GUID(), ForeignKey("graph_nodes.id", ondelete="CASCADE"), nullable=False, index=True)
    relation_type = Column(String(64), nullable=False, index=True)  # HEADS, OFFERS, TEACHES, REQUIRES_PREREQUISITE, COVERS_TOPIC, LOCATED_IN, ORGANIZES
    properties = Column(JSON, default=dict, nullable=False)

    source_node = relationship("GraphNode", foreign_keys=[source_node_id], back_populates="outgoing_edges")
    target_node = relationship("GraphNode", foreign_keys=[target_node_id], back_populates="incoming_edges")
