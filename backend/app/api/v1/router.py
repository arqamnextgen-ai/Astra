from fastapi import APIRouter
from app.api.v1 import auth, tenants, notices, broadcasts, complaints, rag, documents, events, graph, conflicts, analytics, enterprise, exams

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(tenants.router, prefix="/tenants", tags=["Tenants"])
api_router.include_router(notices.router, prefix="/notices", tags=["Notices"])
api_router.include_router(broadcasts.router, prefix="/broadcasts", tags=["SmartBroadcast"])
api_router.include_router(complaints.router, prefix="/complaints", tags=["Complaints"])
api_router.include_router(events.router, prefix="/events", tags=["Campus Events & Calendar"])
api_router.include_router(graph.router, prefix="/graph", tags=["Campus Knowledge Graph & Graph RAG"])
api_router.include_router(conflicts.router, prefix="/conflicts", tags=["Conflict & Duplicate Detection"])
api_router.include_router(analytics.router, prefix="/analytics", tags=["Institutional Analytics & Decision Intelligence"])
api_router.include_router(rag.router, prefix="/rag", tags=["Campus Intelligence & RAG"])
api_router.include_router(documents.router, prefix="/documents", tags=["Multimodal Documents & Knowledge Base"])
api_router.include_router(enterprise.router, prefix="/enterprise", tags=["Enterprise Integrations (Phase 8)"])
api_router.include_router(exams.router, prefix="/exams", tags=["Examination Security & COE"])


