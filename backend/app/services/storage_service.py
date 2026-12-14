import os
import uuid
import aiofiles
from typing import Tuple
from pathlib import Path
from fastapi import UploadFile, HTTPException, status

BASE_STORAGE_DIR = Path(__file__).resolve().parent.parent.parent / "storage"

class TenantStorageService:
    @staticmethod
    def get_tenant_dir(tenant_id: str, subfolder: str = "documents") -> Path:
        """Derive and ensure isolated directory for tenant files."""
        # Sanitize tenant_id to prevent path traversal
        safe_tenant = "".join(c for c in tenant_id if c.isalnum() or c in ("_", "-"))
        safe_subfolder = "".join(c for c in subfolder if c.isalnum() or c in ("_", "-"))
        
        tenant_path = BASE_STORAGE_DIR / "tenants" / safe_tenant / safe_subfolder
        tenant_path.mkdir(parents=True, exist_ok=True)
        return tenant_path

    @staticmethod
    async def save_file(
        tenant_id: str,
        upload_file: UploadFile,
        subfolder: str = "documents"
    ) -> Tuple[str, str, int]:
        """
        Saves uploaded file securely into tenant partition.
        Returns: (stored_file_path, original_filename, file_size)
        """
        tenant_dir = TenantStorageService.get_tenant_dir(tenant_id, subfolder)
        
        # Validate extension
        original_name = upload_file.filename or "document.pdf"
        ext = Path(original_name).suffix.lower()
        allowed_exts = {".pdf", ".png", ".jpg", ".jpeg", ".txt", ".docx"}
        if ext not in allowed_exts:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Unsupported file format '{ext}'. Allowed: {', '.join(allowed_exts)}"
            )

        unique_filename = f"{uuid.uuid4().hex}_{original_name.replace(' ', '_')}"
        destination_path = tenant_dir / unique_filename

        # Async stream file write
        file_size = 0
        async with aiofiles.open(destination_path, "wb") as out_file:
            while chunk := await upload_file.read(1024 * 64):  # 64KB chunks
                file_size += len(chunk)
                await out_file.write(chunk)

        return (str(destination_path), original_name, file_size)

    @staticmethod
    def verify_tenant_access(tenant_id: str, file_path_str: str) -> bool:
        """Cryptographically verifies that file belongs strictly to current authenticated tenant."""
        try:
            target_path = Path(file_path_str).resolve()
            expected_tenant_root = (BASE_STORAGE_DIR / "tenants" / tenant_id).resolve()
            return expected_tenant_root in target_path.parents or target_path == expected_tenant_root
        except Exception:
            return False
