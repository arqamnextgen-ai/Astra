import enum
import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Integer, Boolean, ForeignKey, DateTime, JSON, Text
from sqlalchemy.orm import relationship
from app.models.base import TenantAwareModel, Base, GUID

class EnrollmentStatus(str, enum.Enum):
    ACTIVE = "ACTIVE"
    GRADUATED = "GRADUATED"
    SUSPENDED = "SUSPENDED"
    INACTIVE = "INACTIVE"
    WITHDRAWN = "WITHDRAWN"

class Programme(Base):
    """
    Academic Programme entity scoped to a Department and Tenant.
    E.g., B.Tech CSE (4 years / 8 semesters), BCA (3 years / 6 semesters), MCA (2 years / 4 semesters).
    """
    __tablename__ = "programmes"

    id = Column(String(64), primary_key=True)  # e.g., 'IU001_BTECH_CSE'
    tenant_id = Column(String(32), ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False, index=True)
    department_id = Column(String(64), ForeignKey("departments.id", ondelete="CASCADE"), nullable=False, index=True)
    name = Column(String(128), nullable=False)  # 'B.Tech in Computer Science & Engineering'
    code = Column(String(32), nullable=False)   # 'BTECH_CSE'
    duration_years = Column(Integer, default=4, nullable=False)
    total_semesters = Column(Integer, default=8, nullable=False)
    degree_level = Column(String(32), default="UNDERGRADUATE", nullable=False)  # UNDERGRADUATE, POSTGRADUATE, DIPLOMA

    # Relationships
    department = relationship("Department", backref="programmes")
    specializations = relationship("Specialization", back_populates="programme", cascade="all, delete-orphan")
    courses = relationship("AcademicCourse", back_populates="programme")

class Specialization(Base):
    """
    Academic Specialization within a Programme.
    E.g., B.Tech CSE -> AI & ML, Data Science, Cyber Security, General.
    """
    __tablename__ = "specializations"

    id = Column(String(64), primary_key=True)  # e.g., 'IU001_BTECH_CSE_AIML'
    tenant_id = Column(String(32), ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False, index=True)
    programme_id = Column(String(64), ForeignKey("programmes.id", ondelete="CASCADE"), nullable=False, index=True)
    name = Column(String(128), nullable=False)  # 'Artificial Intelligence & Machine Learning'
    code = Column(String(32), nullable=False)   # 'AI_ML'

    # Relationships
    programme = relationship("Programme", back_populates="specializations")

class AcademicCourse(Base):
    """
    Course/Subject entity offered by a Department/Programme.
    E.g., Data Structures (CS301), Operating Systems (CS302).
    """
    __tablename__ = "academic_courses"

    id = Column(String(64), primary_key=True)  # e.g., 'IU001_CS301'
    tenant_id = Column(String(32), ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False, index=True)
    department_id = Column(String(64), ForeignKey("departments.id", ondelete="SET NULL"), nullable=True, index=True)
    programme_id = Column(String(64), ForeignKey("programmes.id", ondelete="SET NULL"), nullable=True, index=True)
    code = Column(String(32), nullable=False)   # 'CS301'
    name = Column(String(128), nullable=False)  # 'Data Structures & Algorithms'
    credits = Column(Integer, default=4, nullable=False)
    semester = Column(Integer, nullable=True)

    # Relationships
    programme = relationship("Programme", back_populates="courses")
    enrollments = relationship("CourseEnrollment", back_populates="course", cascade="all, delete-orphan")

class CourseEnrollment(Base):
    """
    Student Course Enrollment linking real users to registered courses.
    """
    __tablename__ = "course_enrollments"

    id = Column(String(64), primary_key=True)  # e.g., 'ENR_UUID'
    tenant_id = Column(String(32), ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id = Column(GUID(), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    course_id = Column(String(64), ForeignKey("academic_courses.id", ondelete="CASCADE"), nullable=False, index=True)
    academic_year = Column(String(16), nullable=False)  # e.g., '2025-2026'
    semester = Column(Integer, nullable=False)          # e.g., 6
    status = Column(String(32), default="ENROLLED", nullable=False)  # ENROLLED, COMPLETED, DROPPED

    # Relationships
    course = relationship("AcademicCourse", back_populates="enrollments")
    user = relationship("User", backref="course_enrollments")

class AudienceSegment(TenantAwareModel):
    """
    Reusable Saved Audience Segment storing dynamic filter rules (NOT frozen emails).
    When resolved, always executes against active database to prevent stale recipient lists.
    """
    __tablename__ = "audience_segments"

    name = Column(String(128), nullable=False)  # E.g., 'CSE 3rd Year Section A'
    description = Column(String(256), nullable=True)
    created_by = Column(GUID(), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    filter_rules = Column(JSON, nullable=False)  # Structured filter criteria
    is_system_preset = Column(Boolean, default=False, nullable=False)
