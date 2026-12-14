from typing import Optional, List, Callable
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app.core.security import decode_token
from app.models.user import User, UserRole
from app.models.tenant import Tenant

security = HTTPBearer(auto_error=False)

class AuthenticatedContext:
    def __init__(self, user: User, tenant: Tenant):
        self.user = user
        self.tenant = tenant
        self.tenant_id = tenant.id
        self.user_id = str(user.id)
        self.role = user.role
        self.department_id = user.department_id

async def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
    db: AsyncSession = Depends(get_db)
) -> AuthenticatedContext:
    """Validate Bearer token, extract tenant context, and load user entity."""
    if not credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication credentials were not provided",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    token = credentials.credentials
    try:
        payload = decode_token(token)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    user_id = payload.get("sub")
    tenant_id = payload.get("tenant_id")
    
    if not user_id or not tenant_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token payload missing required identity claims",
        )
    
    # Load tenant
    tenant_res = await db.execute(select(Tenant).where(Tenant.id == tenant_id, Tenant.is_active == True))
    tenant = tenant_res.scalar_one_or_none()
    if not tenant and tenant_id != "GLOBAL_ADMIN":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Tenant is inactive or not found",
        )

    # Load user with tenant boundary verification
    user_res = await db.execute(select(User).where(User.id == user_id, User.tenant_id == tenant_id, User.is_active == True))
    user = user_res.scalar_one_or_none()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found or disabled for this tenant",
        )
    
    return AuthenticatedContext(user=user, tenant=tenant)

def require_roles(allowed_roles: List[str]) -> Callable:
    """Role-based authorization dependency guard."""
    async def role_checker(ctx: AuthenticatedContext = Depends(get_current_user)) -> AuthenticatedContext:
        if ctx.role == UserRole.SUPER_ADMIN.value:
            return ctx
        if ctx.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Access denied. Required roles: {', '.join(allowed_roles)}. Your role: {ctx.role}",
            )
        return ctx
    return role_checker
