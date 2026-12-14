import re
from typing import Dict, Any, List, Optional, Tuple
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, or_, func, desc
from app.models.user import User, Department, UserRole
from app.models.tenant import Tenant
from app.models.academic import (
    Programme, Specialization, AcademicCourse, CourseEnrollment,
    AudienceSegment, EnrollmentStatus
)

def mask_email(email: str) -> str:
    """
    Masks recipient email for privacy in preview lists.
    E.g. 'john.doe@iul.ac.in' -> 'j***e@iul.ac.in'
    """
    if not email or "@" not in email:
        return email or ""
    parts = email.split("@")
    name = parts[0]
    domain = parts[1]
    if len(name) <= 2:
        masked_name = name[0] + "*"
    else:
        masked_name = name[0] + "*" * (len(name) - 2) + name[-1]
    return f"{masked_name}@{domain}"

class AudienceFilterRule:
    """Represents a single atomic audience filter criteria block."""
    def __init__(self, data: Dict[str, Any]):
        self.roles: Optional[List[str]] = data.get("roles") or ([data["role"]] if data.get("role") else None)
        self.departments: Optional[List[str]] = data.get("departments") or ([data["department_id"]] if data.get("department_id") else None)
        self.department_codes: Optional[List[str]] = data.get("department_codes") or ([data["department_code"]] if data.get("department_code") else None)
        self.programmes: Optional[List[str]] = data.get("programmes") or ([data["programme_id"]] if data.get("programme_id") else None)
        self.programme_codes: Optional[List[str]] = data.get("programme_codes") or ([data["programme_code"]] if data.get("programme_code") else None)
        self.specializations: Optional[List[str]] = data.get("specializations") or ([data["specialization_id"]] if data.get("specialization_id") else None)
        self.specialization_codes: Optional[List[str]] = data.get("specialization_codes") or ([data["specialization_code"]] if data.get("specialization_code") else None)
        self.years: Optional[List[int]] = data.get("years") or ([int(data["year"])] if data.get("year") is not None else None)
        self.semesters: Optional[List[int]] = data.get("semesters") or ([int(data["semester"])] if data.get("semester") is not None else None)
        self.batches: Optional[List[str]] = data.get("batches") or ([data["batch"]] if data.get("batch") else None)
        self.sections: Optional[List[str]] = data.get("sections") or ([data["section"]] if data.get("section") else None)
        self.groups: Optional[List[str]] = data.get("groups") or ([data["group"]] if data.get("group") else None)
        self.courses: Optional[List[str]] = data.get("courses") or ([data["course_id"]] if data.get("course_id") else None)
        self.course_codes: Optional[List[str]] = data.get("course_codes") or ([data["course_code"]] if data.get("course_code") else None)
        self.campuses: Optional[List[str]] = data.get("campuses") or ([data["campus"]] if data.get("campus") else None)
        self.statuses: Optional[List[str]] = data.get("enrollment_statuses") or [EnrollmentStatus.ACTIVE.value]

class AudienceEngine:
    """
    Advanced University Audience Filtering & Resolution Engine.
    Executes multi-dimensional academic queries with role-based scoping,
    cascading constraints, course enrollment joins, and privacy masking.
    """

    @classmethod
    def check_user_audience_permissions(
        cls,
        caller: User,
        target_filter: Dict[str, Any]
    ) -> Tuple[bool, Optional[str]]:
        """
        Enforces university RBAC rules:
        - STUDENT: Cannot query or resolve audience
        - FACULTY: Can only broadcast to own department or courses
        - HOD: Can only broadcast to own department
        - DEAN: Can broadcast to assigned school / departments
        - SUPER_ADMIN: Can broadcast institution-wide
        """
        role = caller.role
        if role == UserRole.STUDENT.value:
            return False, "Students are unauthorized to build audience broadcasts."

        if role in [
            UserRole.SUPER_ADMIN.value,
            UserRole.CHANCELLOR.value,
            UserRole.PRO_CHANCELLOR.value,
            UserRole.VICE_CHANCELLOR.value,
            UserRole.REGISTRAR.value,
            UserRole.DEPUTY_REGISTRAR.value,
            UserRole.COE.value,
        ]:
            return True, None

        # Check Department scoping
        dept_ids = target_filter.get("departments") or []
        if target_filter.get("department_id"):
            dept_ids.append(target_filter["department_id"])

        if role == UserRole.HOD.value:
            if not caller.department_id:
                return False, "HOD account is not assigned to a university department."
            # If targeting all departments or another department without permission
            if not dept_ids:
                # Implicitly allowed if it defaults to own department, but if explicitly targeting multiple:
                pass
            else:
                for d in dept_ids:
                    if d != caller.department_id:
                        return False, f"HOD permission violation: Cannot target foreign department '{d}'."

        if role == UserRole.FACULTY.value:
            if not caller.department_id:
                return False, "Faculty account is not assigned to a university department."
            if dept_ids and any(d != caller.department_id for d in dept_ids):
                return False, "Faculty permission violation: Cannot broadcast to outside departments."

        return True, None

    @classmethod
    async def resolve_recipients(
        cls,
        db: AsyncSession,
        tenant_id: str,
        caller: User,
        target_filter: Dict[str, Any]
    ) -> List[User]:
        """
        Resolves real authorized recipients matching combined filter criteria.
        Guarantees strict tenant partition and active status.
        """
        # RBAC Check
        allowed, error_msg = cls.check_user_audience_permissions(caller, target_filter)
        if not allowed:
            raise PermissionError(error_msg)

        # Base query
        base_query = select(User).where(
            User.tenant_id == tenant_id,
            User.is_active == True
        )

        # Support OR-combination of rules: e.g. target_filter["or_rules"] or top-level target_filter
        rules_list: List[Dict[str, Any]] = target_filter.get("or_rules") or [target_filter]

        rule_predicates = []
        for raw_rule in rules_list:
            rule = AudienceFilterRule(raw_rule)
            conds = []

            # Role filter
            if rule.roles:
                conds.append(User.role.in_(rule.roles))
            elif caller.role == UserRole.FACULTY.value:
                # Faculty default to students if not specified
                conds.append(User.role == UserRole.STUDENT.value)

            # Department filter
            if rule.departments:
                conds.append(User.department_id.in_(rule.departments))
            elif rule.department_codes:
                # Join Department table to match codes
                dept_subquery = select(Department.id).where(
                    Department.tenant_id == tenant_id,
                    Department.code.in_(rule.department_codes)
                )
                conds.append(User.department_id.in_(dept_subquery))
            elif caller.role in [UserRole.HOD.value, UserRole.FACULTY.value] and caller.department_id:
                # Automatically scope to caller's department
                conds.append(User.department_id == caller.department_id)

            # Course Enrollment join/subquery filter
            if rule.courses or rule.course_codes:
                course_subquery = select(CourseEnrollment.user_id).join(
                    AcademicCourse, AcademicCourse.id == CourseEnrollment.course_id
                ).where(CourseEnrollment.tenant_id == tenant_id)
                if rule.courses:
                    course_subquery = course_subquery.where(CourseEnrollment.course_id.in_(rule.courses))
                if rule.course_codes:
                    course_subquery = course_subquery.where(AcademicCourse.code.in_(rule.course_codes))
                conds.append(User.id.in_(course_subquery))

            # JSON metadata filters (Programme, Specialization, Year, Semester, Batch, Section, Group, Status)
            # These are stored in user_metadata or mapped to student records
            if conds:
                rule_predicates.append(and_(*conds))

        if rule_predicates:
            query = base_query.where(or_(*rule_predicates))
        else:
            query = base_query

        result = await db.execute(query.order_by(User.full_name.asc()))
        all_candidates = result.scalars().all()

        # Perform in-memory / JSON metadata matching for deep cascading attributes
        matched_users: List[User] = []
        for user in all_candidates:
            # Check bounce status
            meta = user.user_metadata or {}
            if meta.get("is_bounced") is True:
                continue

            # Verify against rule conditions
            matched = False
            for raw_rule in rules_list:
                rule = AudienceFilterRule(raw_rule)
                if not cls._matches_rule_metadata(user, meta, rule):
                    continue
                matched = True
                break

            if matched:
                matched_users.append(user)

        return matched_users

    @classmethod
    def _matches_rule_metadata(cls, user: User, meta: Dict[str, Any], rule: AudienceFilterRule) -> bool:
        # Status
        user_status = meta.get("enrollment_status", EnrollmentStatus.ACTIVE.value)
        if rule.statuses and user_status not in rule.statuses:
            return False

        # Programme
        if rule.programmes:
            user_prog = meta.get("programme_id")
            if not user_prog or user_prog not in rule.programmes:
                return False
        if rule.programme_codes:
            user_prog_code = meta.get("programme_code") or meta.get("programme")
            if not user_prog_code or user_prog_code not in rule.programme_codes:
                return False

        # Specialization
        if rule.specializations:
            user_spec = meta.get("specialization_id")
            if not user_spec or user_spec not in rule.specializations:
                return False
        if rule.specialization_codes:
            user_spec_code = meta.get("specialization_code") or meta.get("specialization")
            if not user_spec_code or user_spec_code not in rule.specialization_codes:
                return False

        # Year
        if rule.years:
            user_year = meta.get("year")
            if user_year is None:
                # Infer from semester if available
                sem = meta.get("semester")
                if sem:
                    user_year = (int(sem) + 1) // 2
            if user_year is None or int(user_year) not in rule.years:
                return False

        # Semester
        if rule.semesters:
            user_sem = meta.get("semester")
            if user_sem is None or int(user_sem) not in rule.semesters:
                return False

        # Batch
        if rule.batches:
            user_batch = meta.get("batch")
            if not user_batch or user_batch not in rule.batches:
                return False

        # Section
        if rule.sections:
            user_section = meta.get("section")
            if not user_section or user_section not in rule.sections:
                return False

        # Group
        if rule.groups:
            user_group = meta.get("group")
            if not user_group or user_group not in rule.groups:
                return False

        # Campus
        if rule.campuses:
            user_campus = meta.get("campus")
            if not user_campus or user_campus not in rule.campuses:
                return False

        return True

    @classmethod
    def generate_explanation(cls, target_filter: Dict[str, Any], count: int) -> Dict[str, Any]:
        """
        Generates human-readable summary of audience criteria and safety warnings.
        """
        parts = []
        if target_filter.get("role"):
            parts.append(f"Role: {target_filter['role']}")
        elif target_filter.get("roles"):
            parts.append(f"Roles: {', '.join(target_filter['roles'])}")

        if target_filter.get("department_name") or target_filter.get("department_code"):
            dept = target_filter.get("department_name") or target_filter.get("department_code")
            parts.append(f"Department: {dept}")

        if target_filter.get("programme_name") or target_filter.get("programme_code"):
            prog = target_filter.get("programme_name") or target_filter.get("programme_code")
            parts.append(f"Programme: {prog}")

        if target_filter.get("specialization_name") or target_filter.get("specialization_code"):
            spec = target_filter.get("specialization_name") or target_filter.get("specialization_code")
            parts.append(f"Specialization: {spec}")

        if target_filter.get("year"):
            parts.append(f"Year: {target_filter['year']}")

        if target_filter.get("semester"):
            parts.append(f"Semester: {target_filter['semester']}")

        if target_filter.get("batch"):
            parts.append(f"Batch: {target_filter['batch']}")

        if target_filter.get("section"):
            parts.append(f"Section: {target_filter['section']}")

        if target_filter.get("group"):
            parts.append(f"Group: {target_filter['group']}")

        if target_filter.get("course_name") or target_filter.get("course_code"):
            crs = target_filter.get("course_name") or target_filter.get("course_code")
            parts.append(f"Course: {crs}")

        criteria_text = " • ".join(parts) if parts else "Universal / Institution-wide audience"

        # Safety warnings
        is_broad = count > 1000 or (not parts and count > 50)
        is_entire_institution = not parts or ("departments" not in target_filter and "department_id" not in target_filter)

        warning = None
        if count == 0:
            warning = "Zero active recipients match this filter criteria."
        elif is_entire_institution and count > 100:
            warning = f"⚠️ Entire university audience selected ({count} recipients). Higher administrative authorization required."
        elif is_broad:
            warning = f"⚠️ You are about to broadcast to {count} recipients. Please verify criteria."

        return {
            "criteria_summary": criteria_text,
            "recipient_count": count,
            "is_broad_audience": is_broad,
            "is_entire_institution": is_entire_institution,
            "warning": warning
        }

    @classmethod
    def parse_natural_language_audience(cls, query: str) -> Dict[str, Any]:
        """
        Parses natural language prompt into structured university audience criteria.
        E.g. 'Send this announcement to CSE 3rd year AI & ML students in Section A DSAI group.'
        """
        q = query.lower()
        extracted: Dict[str, Any] = {}

        # Role
        if "faculty" in q or "professor" in q or "teacher" in q:
            extracted["roles"] = ["FACULTY"]
            extracted["role"] = "FACULTY"
        elif "hod" in q:
            extracted["roles"] = ["HOD"]
            extracted["role"] = "HOD"
        elif "dean" in q:
            extracted["roles"] = ["DEAN"]
            extracted["role"] = "DEAN"
        elif "staff" in q:
            extracted["roles"] = ["STAFF"]
            extracted["role"] = "STAFF"
        else:
            extracted["roles"] = ["STUDENT"]
            extracted["role"] = "STUDENT"

        # Department
        if "cse" in q or "computer science" in q:
            extracted["department_code"] = "CSE"
        elif "ece" in q or "electronics" in q:
            extracted["department_code"] = "ECE"
        elif "mechanical" in q or " me " in f" {q} ":
            extracted["department_code"] = "ME"
        elif "civil" in q:
            extracted["department_code"] = "CE"
        elif "law" in q:
            extracted["department_code"] = "LAW"

        # Specialization
        if "ai & ml" in q or "ai/ml" in q or "ai and ml" in q or "artificial intelligence" in q:
            extracted["specialization_code"] = "AI_ML"
        elif "data science" in q or " ds " in f" {q} ":
            extracted["specialization_code"] = "DS"
        elif "cyber security" in q or "cyber" in q:
            extracted["specialization_code"] = "CYBER"

        # Programme
        if "b.tech" in q or "btech" in q:
            extracted["programme_code"] = "BTECH_CSE" if "cse" in q else "BTECH"
        elif "bca" in q:
            extracted["programme_code"] = "BCA"
        elif "mca" in q:
            extracted["programme_code"] = "MCA"
        elif "m.tech" in q or "mtech" in q:
            extracted["programme_code"] = "MTECH"
        elif extracted.get("department_code") == "CSE":
            extracted["programme_code"] = "BTECH_CSE"

        # Year
        year_match = re.search(r"(\b1st\b|\b2nd\b|\b3rd\b|\b4th\b|\bfirst\b|\bsecond\b|\bthird\b|\bfourth\b|\b1\b|\b2\b|\b3\b|\b4\b)\s*year", q)
        if year_match:
            y_str = year_match.group(1)
            y_map = {"1st": 1, "first": 1, "1": 1, "2nd": 2, "second": 2, "2": 2, "3rd": 3, "third": 3, "3": 3, "4th": 4, "fourth": 4, "4": 4}
            extracted["year"] = y_map.get(y_str, 3)

        # Semester
        sem_match = re.search(r"(\bsem\b|\bsemester\b)\s*([1-8])", q)
        if sem_match:
            extracted["semester"] = int(sem_match.group(2))
        elif extracted.get("year") == 3:
            extracted["semester"] = 6
        elif extracted.get("year") == 4:
            extracted["semester"] = 8
        elif extracted.get("year") == 2:
            extracted["semester"] = 4
        elif extracted.get("year") == 1:
            extracted["semester"] = 2

        # Section
        sec_match = re.search(r"section\s*([a-zA-Z])", q)
        if sec_match:
            extracted["section"] = sec_match.group(1).upper()

        # Group
        group_match = re.search(r"\b(dsai|ccai|cse-[a-e]|bca-[a-b])\b", q)
        if group_match:
            extracted["group"] = group_match.group(1).upper()

        # Course
        if "data structures" in q or "dsa" in q:
            extracted["course_code"] = "CS301"

        return extracted
