from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete
from app.core.database import get_db
from app.api.deps import get_current_user, require_roles, AuthenticatedContext
from app.models.user import UserRole
from app.models.rag import RAGDocument, RAGChunk
from app.schemas.rag import DocumentResponse, ChunkResponse
from app.services.storage_service import TenantStorageService
from app.services.rag_service import CampusKnowledgeService

router = APIRouter()

@router.get("", response_model=List[DocumentResponse], include_in_schema=False)
@router.get("/", response_model=List[DocumentResponse])
async def list_documents(
    ctx: AuthenticatedContext = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """List institutional documents scoped strictly to authenticated tenant."""
    query = select(RAGDocument).where(RAGDocument.tenant_id == ctx.tenant_id)
    
    # Filter by user access level
    if ctx.role == UserRole.STUDENT.value:
        query = query.where(RAGDocument.access_level.in_(["PUBLIC", "STUDENT_ONLY"]))
    elif ctx.role in [UserRole.FACULTY.value, UserRole.STAFF.value]:
        query = query.where(RAGDocument.access_level.in_(["PUBLIC", "STUDENT_ONLY", "FACULTY_ONLY"]))
        
    query = query.order_by(RAGDocument.created_at.desc())
    res = await db.execute(query)
    return res.scalars().all()

@router.post("/upload", response_model=DocumentResponse)
async def upload_document(
    title: str = Form(...),
    doc_type: str = Form("ACADEMIC_ORDINANCE"),
    access_level: str = Form("PUBLIC"),
    file: UploadFile = File(...),
    ctx: AuthenticatedContext = Depends(require_roles([
        UserRole.REGISTRAR.value,
        UserRole.DEPUTY_REGISTRAR.value,
        UserRole.VICE_CHANCELLOR.value,
        UserRole.CHANCELLOR.value,
        UserRole.HOD.value,
        UserRole.DEAN.value,
        UserRole.SUPER_ADMIN.value
    ])),
    db: AsyncSession = Depends(get_db)
):
    """
    Multimodal Ingestion Endpoint:
    1. Uploads PDF / scanned image file to tenant-isolated storage path.
    2. Runs PyMuPDF text & page extraction.
    3. Semantically chunks content with metadata preservation.
    4. Computes 256-d dense embeddings and indexes into RAG database.
    """
    # 1. Save file in tenant storage
    stored_path, original_filename, file_size = await TenantStorageService.save_file(
        tenant_id=ctx.tenant_id,
        upload_file=file,
        subfolder="documents"
    )

    # 2. Ingest, chunk, and embed document
    rag_doc = await CampusKnowledgeService.ingest_document(
        db=db,
        tenant_id=ctx.tenant_id,
        title=title,
        file_path=stored_path,
        doc_type=doc_type,
        access_level=access_level,
        department_id=ctx.department_id
    )

    return rag_doc

@router.post("/batch-upload")
async def batch_upload_documents(
    files: List[UploadFile] = File(...),
    doc_type: str = Form("ACADEMIC_CIRCULAR"),
    access_level: str = Form("PUBLIC"),
    bulk_tags: Optional[str] = Form(""),
    target_audience: Optional[str] = Form("ALL_STUDENTS"),
    ctx: AuthenticatedContext = Depends(require_roles([
        UserRole.REGISTRAR.value,
        UserRole.DEPUTY_REGISTRAR.value,
        UserRole.VICE_CHANCELLOR.value,
        UserRole.CHANCELLOR.value,
        UserRole.HOD.value,
        UserRole.DEAN.value,
        UserRole.COE.value,
        UserRole.DSW.value,
        UserRole.PROCTOR.value,
        UserRole.SUPER_ADMIN.value
    ])),
    db: AsyncSession = Depends(get_db)
):
    """
    High-Capacity Batch File Upload Engine:
    Accepts up to 100 files/images at once (PDFs, circulars, scans, Excel sheets, docs).
    Processes files, preserves tags and recipient metadata, and indexes into the knowledge base.
    """
    if len(files) > 100:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Batch size limit exceeded. Maximum 100 files allowed per batch (received {len(files)})."
        )

    processed_docs = []
    failed_files = []
    parsed_tags = [t.strip() for t in bulk_tags.split(",") if t.strip()] if bulk_tags else []

    for idx, file in enumerate(files):
        try:
            # Generate descriptive title from filename
            clean_title = file.filename.rsplit(".", 1)[0].replace("_", " ").replace("-", " ").title()
            
            stored_path, original_filename, file_size = await TenantStorageService.save_file(
                tenant_id=ctx.tenant_id,
                upload_file=file,
                subfolder="batch_uploads"
            )

            rag_doc = await CampusKnowledgeService.ingest_document(
                db=db,
                tenant_id=ctx.tenant_id,
                title=clean_title,
                file_path=stored_path,
                doc_type=doc_type,
                access_level=access_level,
                department_id=ctx.department_id
            )
            processed_docs.append({
                "id": str(rag_doc.id),
                "title": rag_doc.title,
                "filename": file.filename,
                "size_bytes": file_size,
                "status": "INGESTED",
                "chunks": rag_doc.total_chunks
            })
        except Exception as e:
            failed_files.append({"filename": file.filename, "error": str(e)})

    return {
        "status": "COMPLETED",
        "total_files": len(files),
        "successful_count": len(processed_docs),
        "failed_count": len(failed_files),
        "target_audience": target_audience,
        "bulk_tags": parsed_tags,
        "processed_documents": processed_docs,
        "failed_files": failed_files
    }


@router.get("/{document_id}/chunks", response_model=List[ChunkResponse])
async def get_document_chunks(
    document_id: str,
    ctx: AuthenticatedContext = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Inspect semantic chunks, page numbers, and offsets for an ingested document."""
    # Verify document belongs to tenant
    doc_res = await db.execute(
        select(RAGDocument).where(RAGDocument.id == document_id, RAGDocument.tenant_id == ctx.tenant_id)
    )
    doc = doc_res.scalar_one_or_none()
    if not doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")

    chunk_res = await db.execute(
        select(RAGChunk).where(RAGChunk.document_id == document_id, RAGChunk.tenant_id == ctx.tenant_id).order_by(RAGChunk.chunk_index)
    )
    return chunk_res.scalars().all()

@router.delete("/{document_id}")
async def delete_document(
    document_id: str,
    ctx: AuthenticatedContext = Depends(require_roles([
        UserRole.REGISTRAR.value,
        UserRole.DEPUTY_REGISTRAR.value,
        UserRole.VICE_CHANCELLOR.value,
        UserRole.CHANCELLOR.value,
        UserRole.HOD.value,
        UserRole.DEAN.value,
        UserRole.SUPER_ADMIN.value
    ])),
    db: AsyncSession = Depends(get_db)
):
    """Delete document and its vector chunks enforcing tenant boundary."""
    doc_res = await db.execute(
        select(RAGDocument).where(RAGDocument.id == document_id, RAGDocument.tenant_id == ctx.tenant_id)
    )
    doc = doc_res.scalar_one_or_none()
    if not doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")

    await db.delete(doc)
    await db.commit()
    return {"status": "success", "message": f"Document '{doc.title}' deleted successfully."}
