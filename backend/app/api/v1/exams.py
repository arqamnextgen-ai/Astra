from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from app.api.deps import get_current_user, require_roles, AuthenticatedContext
from app.models.user import UserRole
from app.services.watermark_service import exam_security_service

router = APIRouter()

@router.get("/papers")
async def list_exam_papers(
    ctx: AuthenticatedContext = Depends(require_roles([
        UserRole.COE.value,
        UserRole.VICE_CHANCELLOR.value,
        UserRole.CHANCELLOR.value,
        UserRole.PRO_CHANCELLOR.value,
        UserRole.REGISTRAR.value,
        UserRole.DEAN.value,
        UserRole.HOD.value,
        UserRole.FACULTY.value,
        UserRole.SUPER_ADMIN.value
    ]))
):
    """
    List Examination Question Papers.
    Students have ZERO ACCESS (Strict RBAC Zero Data Leakage).
    Faculty sees only papers uploaded by them or within their department.
    """
    papers = exam_security_service.list_papers()
    if ctx.role == UserRole.FACULTY.value:
        # Filter strictly
        inst_id = ctx.user.institutional_id or ctx.user_id
        return [p for p in papers if p["uploaded_by"] == inst_id or ctx.role in [UserRole.COE.value, UserRole.SUPER_ADMIN.value]]
    return papers

@router.post("/papers/upload")
async def upload_exam_paper(
    title: str = Form(...),
    course_code: str = Form(...),
    course_name: str = Form(...),
    file: UploadFile = File(...),
    ctx: AuthenticatedContext = Depends(require_roles([UserRole.FACULTY.value, UserRole.HOD.value, UserRole.COE.value, UserRole.SUPER_ADMIN.value]))
):
    """
    Upload Question Paper with SHA-256 Digital Signature and Dynamic Forensic Watermark.
    """
    content = await file.read()
    uploader_id = ctx.user.institutional_id or ctx.user_id
    paper = exam_security_service.upload_paper(
        title=title,
        course_code=course_code,
        course_name=course_name,
        uploader_role=ctx.role,
        uploader_id=uploader_id,
        file_bytes=content
    )
    return paper

@router.get("/papers/{paper_id}/watermark")
async def get_forensic_watermark(
    paper_id: str,
    ctx: AuthenticatedContext = Depends(require_roles([
        UserRole.COE.value,
        UserRole.VICE_CHANCELLOR.value,
        UserRole.REGISTRAR.value,
        UserRole.DEAN.value,
        UserRole.HOD.value,
        UserRole.FACULTY.value,
        UserRole.SUPER_ADMIN.value
    ]))
):
    """Generates dynamic forensic watermark identifying user, role, timestamp, and signature."""
    return exam_security_service.generate_forensic_watermark(
        paper_id=paper_id,
        viewer_id=str(ctx.user_id),
        viewer_role=ctx.role,
        inst_id=ctx.user.institutional_id
    )

@router.post("/papers/{paper_id}/lock")
async def toggle_moderation_lock(
    paper_id: str,
    locked: bool = True,
    ctx: AuthenticatedContext = Depends(require_roles([UserRole.COE.value, UserRole.SUPER_ADMIN.value]))
):
    """Enforce or release Moderation Lock (COE exclusive)."""
    updated = exam_security_service.toggle_moderation_lock(paper_id, locked, ctx.role)
    if not updated:
        raise HTTPException(status_code=404, detail="Exam paper not found")
    return {"status": "success", "paper": updated}

@router.post("/papers/{paper_id}/freeze-marks")
async def toggle_marks_freeze(
    paper_id: str,
    frozen: bool = True,
    ctx: AuthenticatedContext = Depends(require_roles([UserRole.COE.value, UserRole.SUPER_ADMIN.value]))
):
    """Immutable Marks Freeze Toggle to prevent tampering after moderation."""
    updated = exam_security_service.toggle_marks_freeze(paper_id, frozen)
    if not updated:
        raise HTTPException(status_code=404, detail="Exam paper not found")
    return {"status": "success", "paper": updated}
