from typing import Optional, List, Dict, Any, Union
from datetime import datetime
import uuid
from pydantic import BaseModel, ConfigDict

class RAGQueryRequest(BaseModel):
    query: str
    department_id: Optional[str] = None
    forced_agent_id: Optional[str] = None
    selected_model: Optional[str] = "claude-3.5-sonnet"  # claude-3.5-sonnet, gemini-1.5-flash, gpt-4o

class Citation(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    document_title: str
    chunk_index: int
    content: str
    doc_type: str
    similarity: float

class ToolCallRecord(BaseModel):
    tool_name: str
    tool_input: Dict[str, Any]
    status: str
    summary: str

class RAGQueryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    query: str
    answer: str
    citations: List[Citation]
    tenant_id: str
    resolved_by_agent: str
    agent_id: Optional[str] = None
    selected_model: Optional[str] = "claude-3.5-sonnet"
    intent_detected: Optional[str] = None
    intent_confidence: Optional[float] = None
    rbac_allowed: Optional[bool] = True
    tool_calls: Optional[List[Dict[str, Any]]] = None
    metadata: Optional[Dict[str, Any]] = None

class DocumentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: Union[uuid.UUID, str]
    tenant_id: str
    title: str
    doc_type: str
    access_level: str
    department_id: Optional[str] = None
    file_path: Optional[str] = None
    total_chunks: int
    created_at: datetime

class ChunkResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: Union[uuid.UUID, str]
    chunk_index: int
    content: str
    chunk_metadata: Dict[str, Any]
