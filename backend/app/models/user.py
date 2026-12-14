import enum
from sqlalchemy import Column, String, Boolean, ForeignKey, JSON, Enum
from sqlalchemy.orm import relationship
from app.models.base import TenantAwareModel, Base
from app.core.database import Base

class UserRole(str, enum.Enum):
    CHANCELLOR = "CHANCELLOR"
    PRO_CHANCELLOR = "PRO_CHANCELLOR"
    VICE_CHANCELLOR = "VICE_CHANCELLOR"
    REGISTRAR = "REGISTRAR"
    DEPUTY_REGISTRAR = "DEPUTY_REGISTRAR"
    DEAN = "DEAN"
    COE = "COE"
    DSW = "DSW"
    PROCTOR = "PROCTOR"
    HOD = "HOD"
    FACULTY = "FACULTY"
    STAFF = "STAFF"
    STUDENT = "STUDENT"
    SUPER_ADMIN = "SUPER_ADMIN"

class Department(Base):
    """Department entity scoped to a specific university tenant."""
    __tablename__ = "departments"

    id = Column(String(64), primary_key=True)  # e.g., 'IU001_CSE'
    tenant_id = Column(String(32), ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False, index=True)
    name = Column(String(128), nullable=False)  # e.g., 'Computer Science & Engineering'
    code = Column(String(32), nullable=False)  # e.g., 'CSE'

    # Relationships
    tenant = relationship("Tenant", back_populates="departments")
    users = relationship("User", back_populates="department")

class User(TenantAwareModel):
    """University User with role-based access control and tenant isolation."""
    __tablename__ = "users"

    email = Column(String(255), nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(128), nullable=False)
    role = Column(String(32), nullable=False, default=UserRole.STUDENT.value, index=True)
    institutional_id = Column(String(64), nullable=True, index=True)  # e.g. 'F123', 'H345', 'DEAN-01', 'COE-01'
    enrollment_number = Column(String(64), nullable=True, index=True)  # e.g. '2026-CSE-0042' for 15,000+ students
    department_id = Column(String(64), ForeignKey("departments.id", ondelete="SET NULL"), nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)
    user_metadata = Column(JSON, default=dict, nullable=False)

    # Relationships
    tenant = relationship("Tenant", back_populates="users")
    department = relationship("Department", back_populates="users")

