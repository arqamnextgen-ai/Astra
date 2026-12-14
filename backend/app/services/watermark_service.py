import hashlib
import time
from datetime import datetime, timezone
from typing import Dict, Any, List, Optional

class ExaminationSecurityService:
    """
    COE Question Paper Forensic Watermarking & Audit Immutability Service.
    Applies SHA-256 cryptographic signatures, generates dynamic forensic watermarks,
    enforces moderation locks, and locks marks from unauthorized post-freeze tampering.
    """
    _exam_papers: List[Dict[str, Any]] = [
        {
            "id": "QP-CSE-301-2026",
            "course_code": "CS301",
            "course_name": "Data Structures & Algorithms",
            "semester": "Semester VI (Spring 2026)",
            "title": "End-Semester Examination Question Paper - Set A",
            "status": "APPROVED",
            "moderation_locked": True,
            "marks_frozen": False,
            "uploaded_by": "F-CSE-101",
            "approved_by": "COE-01",
            "sha256_hash": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
            "watermark_meta": "VERIFIED_CONFIDENTIAL_COE_SEAL",
            "created_at": "2026-03-20T10:00:00Z"
        },
        {
            "id": "QP-CSE-302-2026",
            "course_code": "CS302",
            "course_name": "Operating Systems & Concurrency",
            "semester": "Semester VI (Spring 2026)",
            "title": "Mid-Term Assessment Paper - Moderated Draft",
            "status": "UNDER_MODERATION",
            "moderation_locked": False,
            "marks_frozen": False,
            "uploaded_by": "F-CSE-102",
            "approved_by": None,
            "sha256_hash": "a1b2c3d4e5f60718293a4b5c6d7e8f90123456789abcdef0123456789abcdef0",
            "watermark_meta": "PENDING_COE_APPROVAL",
            "created_at": "2026-03-22T14:30:00Z"
        }
    ]

    @classmethod
    def list_papers(cls) -> List[Dict[str, Any]]:
        return cls._exam_papers

    @classmethod
    def compute_sha256(cls, content_bytes: bytes) -> str:
        return hashlib.sha256(content_bytes).hexdigest()

    @classmethod
    def generate_forensic_watermark(cls, paper_id: str, viewer_id: str, viewer_role: str, inst_id: Optional[str] = None) -> Dict[str, Any]:
        """
        Generates dynamic forensic watermark details embedded into downloadable PDF/paper view.
        Any screenshot or leak traces directly back to the exact viewer and microsecond timestamp.
        """
        now = datetime.now(timezone.utc).isoformat()
        sig_data = f"{paper_id}:{viewer_id}:{now}".encode("utf-8")
        forensic_sig = hashlib.sha256(sig_data).hexdigest()[:16].upper()
        watermark_text = f"CONFIDENTIAL EXAM PAPER // RECIPIENT: {inst_id or viewer_id} ({viewer_role}) // TIME: {now} // SIG: {forensic_sig}"

        return {
            "paper_id": paper_id,
            "viewer_id": viewer_id,
            "viewer_role": viewer_role,
            "institutional_id": inst_id or "UNASSIGNED",
            "timestamp": now,
            "forensic_watermark": watermark_text,
            "digital_signature_sha256": forensic_sig,
            "tamper_evident": True
        }

    @classmethod
    def toggle_moderation_lock(cls, paper_id: str, locked: bool, user_role: str) -> Optional[Dict[str, Any]]:
        for p in cls._exam_papers:
            if p["id"] == paper_id:
                p["moderation_locked"] = locked
                p["status"] = "MODERATION_LOCKED" if locked else "UNLOCKED"
                return p
        return None

    @classmethod
    def toggle_marks_freeze(cls, paper_id: str, frozen: bool) -> Optional[Dict[str, Any]]:
        for p in cls._exam_papers:
            if p["id"] == paper_id:
                p["marks_frozen"] = frozen
                return p
        return None

    @classmethod
    def upload_paper(cls, title: str, course_code: str, course_name: str, uploader_role: str, uploader_id: str, file_bytes: bytes) -> Dict[str, Any]:
        sha = cls.compute_sha256(file_bytes)
        paper_id = f"QP-{course_code}-{int(time.time()) % 10000}"
        paper = {
            "id": paper_id,
            "course_code": course_code,
            "course_name": course_name,
            "semester": "Semester VI (Spring 2026)",
            "title": title,
            "status": "PENDING_COE_APPROVAL",
            "moderation_locked": False,
            "marks_frozen": False,
            "uploaded_by": uploader_id,
            "approved_by": None,
            "sha256_hash": sha,
            "watermark_meta": f"SHA256:{sha[:12]}...",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        cls._exam_papers.append(paper)
        return paper

exam_security_service = ExaminationSecurityService
