import enum
from sqlalchemy import Column, String, Text, ForeignKey, JSON, Integer
from sqlalchemy.orm import relationship
from app.models.base import TenantAwareModel, GUID

class DocumentAccessLevel(str, enum.Enum):
    PUBLIC = "PUBLIC"
    STUDENT_ONLY = "STUDENT_ONLY"
    FACULTY_ONLY = "FACULTY_ONLY"
    ADMIN_ONLY = "ADMIN_ONLY"

class RAGDocument(TenantAwareModel):
    """Institutional knowledge base document (ordinances, calendars, regulations)."""
    __tablename__ = "rag_documents"

    title = Column(String(255), nullable=False)
    doc_type = Column(String(64), default="GENERAL", nullable=False)
    department_id = Column(String(64), nullable=True)
    access_level = Column(String(32), default=DocumentAccessLevel.PUBLIC.value, nullable=False)
    file_path = Column(String(512), nullable=True)
    total_chunks = Column(Integer, default=0, nullable=False)

    # Relationships
    chunks = relationship("RAGChunk", back_populates="document", cascade="all, delete-orphan")

class RAGChunk(TenantAwareModel):
    """Semantic chunk of an institutional document with pre-filtered embeddings."""
    __tablename__ = "rag_chunks"

    document_id = Column(GUID(), ForeignKey("rag_documents.id", ondelete="CASCADE"), nullable=False)
    chunk_index = Column(Integer, nullable=False)
    content = Column(Text, nullable=False)
    chunk_metadata = Column(JSON, default=dict, nullable=False)
    # Stored as JSON or float array for maximum cross-DB compatibility (Postgres pgvector/Sqlite)
    embedding = Column(JSON, nullable=True)

    # Relationships
    document = relationship("RAGDocument", back_populates="chunks")
