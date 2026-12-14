from typing import Optional, List, Union, Dict, Any
from datetime import datetime
import uuid
from pydantic import BaseModel, ConfigDict

class GraphNodeCreate(BaseModel):
    label: str  # Department, Course, Faculty, Room, Topic, Event
    name: str
    properties: Dict[str, Any] = {}

class GraphNodeResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: Union[uuid.UUID, str]
    tenant_id: str
    label: str
    name: str
    properties: Dict[str, Any] = {}
    degree: Optional[int] = 0

class GraphEdgeCreate(BaseModel):
    source_node_id: Union[uuid.UUID, str]
    target_node_id: Union[uuid.UUID, str]
    relation_type: str  # HEADS, OFFERS, TEACHES, REQUIRES_PREREQUISITE, COVERS_TOPIC, LOCATED_IN, ORGANIZES
    properties: Dict[str, Any] = {}

class GraphEdgeResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: Union[uuid.UUID, str]
    tenant_id: str
    source: Union[uuid.UUID, str]
    target: Union[uuid.UUID, str]
    relation_type: str
    properties: Dict[str, Any] = {}

class GraphMetrics(BaseModel):
    total_nodes: int
    total_edges: int
    subgraph_nodes: int
    subgraph_edges: int
    density: float
    average_degree: float

class GraphSubgraphResponse(BaseModel):
    tenant_id: str
    metrics: GraphMetrics
    nodes: List[Dict[str, Any]]
    edges: List[Dict[str, Any]]

class GraphPathRequest(BaseModel):
    source_node_id: str
    target_node_id: str

class GraphPathHop(BaseModel):
    from_node: Dict[str, Any]
    relation: str
    direction: str
    to_node: Dict[str, Any]

class GraphPathResponse(BaseModel):
    path_length: int
    nodes: List[Dict[str, Any]]
    hops: List[GraphPathHop]

class GraphPrerequisiteResponse(BaseModel):
    found: bool
    message: Optional[str] = None
    target_course: Optional[Dict[str, Any]] = None
    prerequisites: List[Dict[str, Any]] = []
    unlocked_courses: List[Dict[str, Any]] = []
    total_prerequisite_depth: int = 0

class GraphRagRequest(BaseModel):
    query: str

class GraphRagResponse(BaseModel):
    query: str
    tenant_id: str
    answer: str
    confidence: float
    seed_entities_matched: List[str] = []
    relational_facts: List[str] = []
    traversed_hops: List[Dict[str, Any]] = []
    nodes_traversed_count: int = 0
