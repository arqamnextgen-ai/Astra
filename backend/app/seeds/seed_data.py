import asyncio
from datetime import datetime, timezone, timedelta
from app.core.database import AsyncSessionLocal, Base, engine
from app.core.security import get_password_hash
from app.models.tenant import Tenant
from app.models.user import Department, User, UserRole
from app.models.notice import Notice, NoticeCategory, NoticeUrgency, NoticeStatus
from app.models.rag import RAGDocument, RAGChunk, DocumentAccessLevel
from app.models.complaint import Complaint, ComplaintStatus, ComplaintPriority, ComplaintComment
from app.models.event import Event, EventRegistration, EventCategory, EventStatus, RegistrationStatus
from app.models.graph import GraphNode, GraphEdge
from app.models.conflict import ConflictAdvisory, ConflictType, ConflictSeverity, ConflictStatus
from app.models.academic import (
    Programme, Specialization, AcademicCourse, CourseEnrollment,
    AudienceSegment, EnrollmentStatus
)
from app.models.integration import (
    SSOIdentityProvider, SSOProtocol, SSOStatus,
    ERPWebhookSubscription, ERPSystem, WebhookDeliveryLog,
    WebhookDeliveryStatus, WebhookEventType, APIRateLimitLog
)


async def seed_database():
    """Seed multi-tenant database with initial sample universities and accounts."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as session:
        # 1. Create Tenants
        iu = Tenant(
            id="IU001",
            name="Integral University",
            domain="iul.ac.in",
            logo_url="/logos/iu.png",
            config={
                "allowed_channels": ["EMAIL", "WHATSAPP", "PORTAL"],
                "primary_color": "#0284c7",
                "tagline": "Inspiring Excellence"
            }
        )
        lu = Tenant(
            id="LU001",
            name="University of Lucknow",
            domain="lkouniv.ac.in",
            logo_url="/logos/lu.png",
            config={
                "allowed_channels": ["EMAIL", "PORTAL"],
                "primary_color": "#b91c1c",
                "tagline": "Light and Learning"
            }
        )
        session.add_all([iu, lu])
        await session.flush()

        # 2. Create Departments for Integral University
        iu_cse = Department(id="IU001_CSE", tenant_id="IU001", name="Computer Science & Engineering", code="CSE")
        iu_ece = Department(id="IU001_ECE", tenant_id="IU001", name="Electronics & Communication", code="ECE")
        iu_me = Department(id="IU001_ME", tenant_id="IU001", name="Mechanical Engineering", code="ME")
        
        # Departments for Lucknow University
        lu_cse = Department(id="LU001_CSE", tenant_id="LU001", name="Department of Computer Science", code="CS")
        lu_law = Department(id="LU001_LAW", tenant_id="LU001", name="Faculty of Law", code="LAW")

        session.add_all([iu_cse, iu_ece, iu_me, lu_cse, lu_law])
        await session.flush()

        # 2b. Create Academic Programmes, Specializations, and Courses
        iu_btech_cse = Programme(
            id="IU001_BTECH_CSE",
            tenant_id="IU001",
            department_id="IU001_CSE",
            name="B.Tech in Computer Science & Engineering",
            code="BTECH_CSE",
            duration_years=4,
            total_semesters=8,
            degree_level="UNDERGRADUATE"
        )
        iu_bca = Programme(
            id="IU001_BCA",
            tenant_id="IU001",
            department_id="IU001_CSE",
            name="Bachelor of Computer Applications",
            code="BCA",
            duration_years=3,
            total_semesters=6,
            degree_level="UNDERGRADUATE"
        )
        iu_mca = Programme(
            id="IU001_MCA",
            tenant_id="IU001",
            department_id="IU001_CSE",
            name="Master of Computer Applications",
            code="MCA",
            duration_years=2,
            total_semesters=4,
            degree_level="POSTGRADUATE"
        )

        # Specializations
        iu_spec_aiml = Specialization(
            id="IU001_BTECH_CSE_AIML",
            tenant_id="IU001",
            programme_id="IU001_BTECH_CSE",
            name="Artificial Intelligence & Machine Learning",
            code="AI_ML"
        )
        iu_spec_ds = Specialization(
            id="IU001_BTECH_CSE_DS",
            tenant_id="IU001",
            programme_id="IU001_BTECH_CSE",
            name="Data Science",
            code="DS"
        )
        iu_spec_cyber = Specialization(
            id="IU001_BTECH_CSE_CYBER",
            tenant_id="IU001",
            programme_id="IU001_BTECH_CSE",
            name="Cyber Security",
            code="CYBER"
        )
        iu_spec_gen = Specialization(
            id="IU001_BTECH_CSE_GEN",
            tenant_id="IU001",
            programme_id="IU001_BTECH_CSE",
            name="General CSE",
            code="GEN"
        )

        # Academic Courses
        iu_crs_dsa = AcademicCourse(
            id="IU001_CS301",
            tenant_id="IU001",
            department_id="IU001_CSE",
            programme_id="IU001_BTECH_CSE",
            code="CS301",
            name="Data Structures & Algorithms",
            credits=4,
            semester=6
        )
        iu_crs_os = AcademicCourse(
            id="IU001_CS302",
            tenant_id="IU001",
            department_id="IU001_CSE",
            programme_id="IU001_BTECH_CSE",
            code="CS302",
            name="Operating Systems",
            credits=4,
            semester=6
        )

        session.add_all([
            iu_btech_cse, iu_bca, iu_mca,
            iu_spec_aiml, iu_spec_ds, iu_spec_cyber, iu_spec_gen,
            iu_crs_dsa, iu_crs_os
        ])
        await session.flush()

        # Standard password for all demo accounts
        pwd_hash = get_password_hash("Astra@2026")

        # 3. Create Users
        # Super Admin
        super_admin = User(
            email="superadmin@astra.internal",
            hashed_password=pwd_hash,
            full_name="ASTRA System Administrator",
            role=UserRole.SUPER_ADMIN.value,
            institutional_id="ADMIN-01",
            tenant_id="IU001",
            department_id=None,
            user_metadata={"is_platform_admin": True}
        )

        # Integral University Users
        iu_dean = User(
            email="dean.engg@iul.ac.in",
            hashed_password=pwd_hash,
            full_name="Dr. Mohd Rizvi",
            role=UserRole.DEAN.value,
            institutional_id="DEAN-ENG-02",
            tenant_id="IU001",
            department_id="IU001_CSE",
            user_metadata={"office": "Admin Block A-102"}
        )

        iu_hod_cse = User(
            email="hodcse@iul.ac.in",
            hashed_password=pwd_hash,
            full_name="Dr. Mohd Rizvi",
            role=UserRole.HOD.value,
            institutional_id="HOD-CSE-02",
            tenant_id="IU001",
            department_id="IU001_CSE",
            user_metadata={"department": "CSE", "cabin": "CSE Block 3rd Floor"}
        )

        iu_faculty = User(
            email="faculty.cse@iul.ac.in",
            hashed_password=pwd_hash,
            full_name="Dr. Shahnawaz Alam",
            role=UserRole.FACULTY.value,
            institutional_id="F-CSE-102",
            tenant_id="IU001",
            department_id="IU001_CSE",
            user_metadata={"specialization": "Distributed Systems"}
        )

        iu_student = User(
            email="arqam@iul.ac.in",
            hashed_password=pwd_hash,
            full_name="Mohammed Arqam Nadeem",
            role=UserRole.STUDENT.value,
            institutional_id="2100101554",
            enrollment_number="2100101554",
            tenant_id="IU001",
            department_id="IU001_CSE",
            user_metadata={"enrollment_no": "2100101554", "semester": 8, "batch": "2021-2025"}
        )

        # Lucknow University Users
        lu_dean = User(
            email="dean@lkouniv.ac.in",
            hashed_password=pwd_hash,
            full_name="Prof. Alok Kumar Rai",
            role=UserRole.DEAN.value,
            institutional_id="DEAN-LU-01",
            tenant_id="LU001",
            department_id="LU001_CSE",
            user_metadata={"designation": "Vice Chancellor / Dean"}
        )

        lu_student = User(
            email="student@lkouniv.ac.in",
            hashed_password=pwd_hash,
            full_name="Rahul Verma",
            role=UserRole.STUDENT.value,
            institutional_id="LU2021994",
            enrollment_number="LU2021994",
            tenant_id="LU001",
            department_id="LU001_CSE",
            user_metadata={"enrollment_no": "LU2021994", "semester": 8}
        )

        # Complete University Leadership Hierarchy (Institutional ID Prefixes)
        demo_chancellor = User(
            email="chancellor@example.edu",
            hashed_password=pwd_hash,
            full_name="Hon'ble Chancellor Dr. S. W. Akhtar",
            role=UserRole.CHANCELLOR.value,
            institutional_id="CH-01",
            tenant_id="IU001",
            department_id=None,
            user_metadata={"designation": "Chancellor", "office": "Chancellor Secretariat"}
        )

        demo_pro_chancellor = User(
            email="prochancellor@example.edu",
            hashed_password=pwd_hash,
            full_name="Prof. Syed Nadeem Akhtar",
            role=UserRole.PRO_CHANCELLOR.value,
            institutional_id="PC-01",
            tenant_id="IU001",
            department_id=None,
            user_metadata={"designation": "Pro-Chancellor", "office": "Pro-Chancellor Secretariat"}
        )

        demo_vc = User(
            email="vc@example.edu",
            hashed_password=pwd_hash,
            full_name="Prof. Javed Musarrat",
            role=UserRole.VICE_CHANCELLOR.value,
            institutional_id="VC-01",
            tenant_id="IU001",
            department_id=None,
            user_metadata={"designation": "Vice-Chancellor", "office": "Executive Cockpit A-101"}
        )

        demo_registrar = User(
            email="registrar@example.edu",
            hashed_password=pwd_hash,
            full_name="Prof. Syed Aqeel Ahmad (Registrar)",
            role=UserRole.REGISTRAR.value,
            institutional_id="REG-01",
            tenant_id="IU001",
            department_id=None,
            user_metadata={"designation": "Registrar", "office": "Office of the Registrar"}
        )

        demo_deputy_registrar = User(
            email="deputy_registrar@example.edu",
            hashed_password=pwd_hash,
            full_name="Dr. Tariq Mahmood (Deputy Registrar)",
            role=UserRole.DEPUTY_REGISTRAR.value,
            institutional_id="DREG-01",
            tenant_id="IU001",
            department_id=None,
            user_metadata={"designation": "Deputy Registrar", "office": "Academic Administration"}
        )

        demo_coe = User(
            email="coe@example.edu",
            hashed_password=pwd_hash,
            full_name="Prof. A. R. Khan (COE)",
            role=UserRole.COE.value,
            institutional_id="COE-01",
            tenant_id="IU001",
            department_id=None,
            user_metadata={"designation": "Controller of Examinations", "office": "Examination Confidential Wing"}
        )

        demo_dsw = User(
            email="dsw@example.edu",
            hashed_password=pwd_hash,
            full_name="Prof. M. A. Beg (DSW)",
            role=UserRole.DSW.value,
            institutional_id="DSW-01",
            tenant_id="IU001",
            department_id=None,
            user_metadata={"designation": "Dean of Student Welfare", "office": "Student Welfare Centre"}
        )

        demo_proctor = User(
            email="proctor@example.edu",
            hashed_password=pwd_hash,
            full_name="Prof. Haris Siddiqui (Chief Proctor)",
            role=UserRole.PROCTOR.value,
            institutional_id="PROC-01",
            tenant_id="IU001",
            department_id=None,
            user_metadata={"designation": "Chief Proctor", "office": "Proctorial Board Office"}
        )

        # Standard Institutional Demo Users (for verified UI testing)
        demo_student = User(
            email="student@example.edu",
            hashed_password=pwd_hash,
            full_name="Alex Mercer",
            role=UserRole.STUDENT.value,
            institutional_id="2022001042",
            enrollment_number="2022001042",
            tenant_id="IU001",
            department_id="IU001_CSE",
            user_metadata={"enrollment_no": "2022001042", "alt_enrollment": "ENR2026CS0142", "semester": 8, "batch": "2022-2026"}
        )
        demo_dean = User(
            email="dean@example.edu",
            hashed_password=pwd_hash,
            full_name="Dr. K. Verma",
            role=UserRole.DEAN.value,
            institutional_id="DEAN-ENG-01",
            tenant_id="IU001",
            department_id="IU001_CSE",
            user_metadata={"office": "Admin Block A-102"}
        )
        demo_hod = User(
            email="hod@example.edu",
            hashed_password=pwd_hash,
            full_name="Dr. A. Sharma",
            role=UserRole.HOD.value,
            institutional_id="HOD-CSE-01",
            tenant_id="IU001",
            department_id="IU001_CSE",
            user_metadata={"department": "CSE", "cabin": "CSE Block 3rd Floor"}
        )
        demo_faculty = User(
            email="faculty@example.edu",
            hashed_password=pwd_hash,
            full_name="Dr. R. Mehta",
            role=UserRole.FACULTY.value,
            institutional_id="F-CSE-101",
            tenant_id="IU001",
            department_id="IU001_CSE",
            user_metadata={"specialization": "Distributed Systems"}
        )
        demo_admin = User(
            email="admin@example.edu",
            hashed_password=pwd_hash,
            full_name="Campus Administrator",
            role=UserRole.SUPER_ADMIN.value,
            institutional_id="ADMIN-01",
            tenant_id="IU001",
            department_id=None,
            user_metadata={"is_platform_admin": True}
        )

        # 3b. Create 20 Synthetic Students for CSE 3rd Year AI & ML (DSAI Group)
        synthetic_students: list[User] = []
        for i in range(1, 21):
            s_num = f"{i:02d}"
            s_user = User(
                email=f"student-dsai-{s_num}@example.edu",
                hashed_password=pwd_hash,
                full_name=f"Student Candidate {s_num}",
                role=UserRole.STUDENT.value,
                tenant_id="IU001",
                department_id="IU001_CSE",
                user_metadata={
                    "enrollment_no": f"2023-BTECH-CSE-{s_num}",
                    "programme_id": "IU001_BTECH_CSE",
                    "programme_code": "BTECH_CSE",
                    "specialization_id": "IU001_BTECH_CSE_AIML",
                    "specialization_code": "AI_ML",
                    "year": 3,
                    "semester": 6,
                    "batch": "2023-2027",
                    "section": "A",
                    "group": "DSAI",
                    "campus": "Main Campus",
                    "enrollment_status": "ACTIVE"
                }
            )
            synthetic_students.append(s_user)

        session.add_all([
            super_admin, iu_dean, iu_hod_cse, iu_faculty, iu_student, lu_dean, lu_student,
            demo_chancellor, demo_pro_chancellor, demo_vc, demo_registrar, demo_deputy_registrar, demo_coe, demo_dsw, demo_proctor,
            demo_student, demo_dean, demo_hod, demo_faculty, demo_admin,
            *synthetic_students
        ])
        await session.flush()

        # Enroll all 20 synthetic students in Course CS301 (Data Structures)
        synthetic_enrollments = [
            CourseEnrollment(
                id=f"ENR_IU_CS301_{i:02d}",
                tenant_id="IU001",
                user_id=stu.id,
                course_id="IU001_CS301",
                academic_year="2025-2026",
                semester=6,
                status="ENROLLED"
            )
            for i, stu in enumerate(synthetic_students, start=1)
        ]
        session.add_all(synthetic_enrollments)
        await session.flush()

        # Presaved Dynamic Audience Segments (storing rules, not frozen emails)
        seg1 = AudienceSegment(
            tenant_id="IU001",
            name="CSE 3rd Year AI & ML (DSAI)",
            description="All 3rd Year B.Tech CSE students in AI & ML Section A DSAI group",
            filter_rules={
                "department_code": "CSE",
                "programme_code": "BTECH_CSE",
                "specialization_code": "AI_ML",
                "year": 3,
                "semester": 6,
                "section": "A",
                "group": "DSAI"
            },
            is_system_preset=True
        )
        seg2 = AudienceSegment(
            tenant_id="IU001",
            name="All CSE Faculty",
            description="All faculty members in Computer Science & Engineering",
            filter_rules={
                "department_code": "CSE",
                "roles": ["FACULTY", "HOD"]
            },
            is_system_preset=True
        )
        session.add_all([seg1, seg2])
        await session.flush()

        # 4. Create Notices for Integral University
        n1 = Notice(
            tenant_id="IU001",
            department_id="IU001_CSE",
            title="Final Year Major Project Submission & Viva Schedule",
            raw_content="All B.Tech CSE 8th Semester students are hereby informed that the Final Year Major Project Report submission deadline is 25th May 2026. Viva examination will be conducted on 28th May 2026 in Lab 204.",
            summary="Final Major Project submission deadline is 25th May 2026 with Viva on 28th May 2026.",
            category=NoticeCategory.ACADEMIC.value,
            urgency=NoticeUrgency.HIGH.value,
            status=NoticeStatus.PUBLISHED.value,
            target_roles=["STUDENT", "FACULTY"],
            target_batches=["2021-2025"],
            deadline_date=datetime.now(timezone.utc) + timedelta(days=45),
            venue="Lab 204, CSE Building",
            created_by=iu_hod_cse.id,
            approved_by=iu_hod_cse.id
        )

        n2 = Notice(
            tenant_id="IU001",
            department_id="IU001_CSE",
            title="Campus Placement Drive: TCS Digital & Infosys",
            raw_content="Training and Placement Cell announces recruitment drive for B.Tech CSE 2026 graduating batch. Eligible criteria: 7.0+ CGPA. Registration closes on 15th April 2026 at 5:00 PM.",
            summary="Placement drive for 2026 CSE batch with 7.0+ CGPA. Deadline 15th April 2026.",
            category=NoticeCategory.PLACEMENT.value,
            urgency=NoticeUrgency.CRITICAL.value,
            status=NoticeStatus.PUBLISHED.value,
            target_roles=["STUDENT"],
            target_batches=["2021-2025"],
            deadline_date=datetime.now(timezone.utc) + timedelta(days=10),
            venue="University Central Auditorium",
            created_by=iu_hod_cse.id,
            approved_by=iu_dean.id
        )

        # Lucknow University notice
        n_lu = Notice(
            tenant_id="LU001",
            department_id="LU001_CSE",
            title="LU Annual Convocation Registration 2026",
            raw_content="University of Lucknow convocation ceremony will take place on 10th June 2026 at the Malviya Hall. All eligible degree recipients must register online before 30th April 2026.",
            summary="LU Convocation ceremony registration open until 30th April 2026.",
            category=NoticeCategory.EVENT.value,
            urgency=NoticeUrgency.HIGH.value,
            status=NoticeStatus.PUBLISHED.value,
            target_roles=["STUDENT", "FACULTY"],
            created_by=lu_dean.id,
            approved_by=lu_dean.id
        )

        # Notice 3: DSA Internal Examination (CSE 3rd Year AI & ML DSAI Group)
        n_dsa = Notice(
            tenant_id="IU001",
            department_id="IU001_CSE",
            title="DSA Internal Examination — B.Tech CSE 3rd Year",
            raw_content="Mid-semester examination for Data Structures and Algorithms (CS301) will be held on 18 October at 10:00 AM in Block C Lab 3. All B.Tech CSE 3rd Year AI & ML students of Section A (DSAI) are required to report 15 minutes before time with University ID cards.",
            summary="DSA Internal Exam scheduled on 18 October at 10:00 AM in Block C Lab 3 for B.Tech CSE 3rd Year AI & ML Section A DSAI group.",
            category=NoticeCategory.EXAM.value,
            urgency=NoticeUrgency.HIGH.value,
            status=NoticeStatus.PUBLISHED.value,
            target_roles=["STUDENT"],
            target_batches=["2023-2027"],
            event_date=datetime.now(timezone.utc) + timedelta(days=2),
            venue="Block C, Lab 3",
            created_by=iu_hod_cse.id,
            approved_by=iu_hod_cse.id
        )

        session.add_all([n1, n2, n_dsa, n_lu])
        await session.flush()

        # 5. Create RAG Documents & Chunks for Integral University
        rag_doc_iu = RAGDocument(
            tenant_id="IU001",
            title="Integral University B.Tech Academic Ordinances & Attendance Policy",
            doc_type="ACADEMIC_ORDINANCE",
            department_id="IU001_CSE",
            access_level=DocumentAccessLevel.PUBLIC.value,
            total_chunks=3
        )
        session.add(rag_doc_iu)
        await session.flush()

        chunk_1 = RAGChunk(
            tenant_id="IU001",
            document_id=rag_doc_iu.id,
            chunk_index=0,
            content="According to Integral University Ordinance Clause 4.2: A student must maintain a minimum attendance of 75% in aggregate across all lecture, tutorial, and practical classes to be eligible for End-Semester Examinations.",
            chunk_metadata={"section": "Attendance Rules", "clause": "4.2"}
        )
        chunk_2 = RAGChunk(
            tenant_id="IU001",
            document_id=rag_doc_iu.id,
            chunk_index=1,
            content="Ordinance Clause 8.1: Major Project evaluation carries 8 credits. The dissertation must follow IEEE format and include plagiarism report under 15% similarity index.",
            chunk_metadata={"section": "Project Guidelines", "clause": "8.1"}
        )
        session.add_all([chunk_1, chunk_2])

        # Lucknow University Document
        rag_doc_lu = RAGDocument(
            tenant_id="LU001",
            title="University of Lucknow Examination Regulations 2026",
            doc_type="EXAM_REGULATIONS",
            access_level=DocumentAccessLevel.PUBLIC.value,
            total_chunks=1
        )
        session.add(rag_doc_lu)
        await session.flush()

        chunk_lu = RAGChunk(
            tenant_id="LU001",
            document_id=rag_doc_lu.id,
            chunk_index=0,
            content="University of Lucknow Regulations: Minimum attendance required for appearing in university degree examinations is 70% with medical concession up to 60% subject to Vice Chancellor approval.",
            chunk_metadata={"section": "LU Attendance Rules"}
        )
        session.add(chunk_lu)

        # 6. Sample Complaints with SLA tracking for Integral University
        now = datetime.now(timezone.utc)
        comp1 = Complaint(
            tenant_id="IU001",
            student_id=iu_student.id,
            department_id="IU001_CSE",
            category="INFRASTRUCTURE",
            location="Lab 204, CSE Block",
            title="Air Conditioning Unit Malfunctioning in Lab 204",
            description="The central AC unit in Lab 204 has been tripping during high computational workloads. Needs urgent servicing before major project viva.",
            status=ComplaintStatus.IN_PROGRESS.value,
            priority="HIGH",
            assigned_to=iu_faculty.id,
            sla_hours=24,
            sla_deadline=now + timedelta(hours=18),
            sla_breached=False
        )
        session.add(comp1)
        await session.flush()

        comm1_1 = ComplaintComment(
            tenant_id="IU001",
            complaint_id=comp1.id,
            author_id=iu_student.id,
            author_name=iu_student.full_name,
            author_role=iu_student.role,
            message="Ticket filed by student with HIGH priority (SLA: 24h). Assigned to CSE Department.",
            is_internal=False
        )
        comm1_2 = ComplaintComment(
            tenant_id="IU001",
            complaint_id=comp1.id,
            author_id=iu_faculty.id,
            author_name=iu_faculty.full_name,
            author_role=iu_faculty.role,
            message="Maintenance vendor called. Technician scheduled for inspection tomorrow 10:00 AM.",
            is_internal=False
        )
        session.add_all([comm1_1, comm1_2])

        comp2 = Complaint(
            tenant_id="IU001",
            student_id=iu_student.id,
            department_id="IU001_CSE",
            category="INFRASTRUCTURE",
            location="Hostel 4, Block B",
            title="Wi-Fi Access Point Frequent Disconnections in Hall 3",
            description="Signal strength drops intermittently between 8 PM and 11 PM during project work.",
            status=ComplaintStatus.OPEN.value,
            priority="MEDIUM",
            sla_hours=48,
            sla_deadline=now + timedelta(hours=42),
            sla_breached=False
        )
        session.add(comp2)
        await session.flush()

        comm2_1 = ComplaintComment(
            tenant_id="IU001",
            complaint_id=comp2.id,
            author_id=iu_student.id,
            author_name=iu_student.full_name,
            author_role=iu_student.role,
            message="Grievance ticket created with MEDIUM priority (SLA: 48h). Pending network admin assignment.",
            is_internal=False
        )
        session.add(comm2_1)

        comp3 = Complaint(
            tenant_id="IU001",
            student_id=iu_student.id,
            department_id="IU001_CSE",
            category="LAB",
            location="Lab 301, AI Research Facility",
            title="GPU Cluster Driver CUDA 12.4 Mismatch",
            description="Deep learning nodes need nvidia-smi driver update for PyTorch 2.3 training.",
            status=ComplaintStatus.RESOLVED.value,
            priority="CRITICAL",
            assigned_to=iu_faculty.id,
            sla_hours=12,
            sla_deadline=now - timedelta(hours=4),
            sla_breached=False,
            resolution_notes="NVIDIA Driver 550.54 and CUDA 12.4 toolkit reinstalled and verified on all 8 RTX 4090 nodes.",
            resolved_at=now - timedelta(hours=2),
            feedback_rating=5,
            feedback_notes="Resolved rapidly before submission benchmark run. Thank you!"
        )
        session.add(comp3)

        # 7. Phase 5: Campus Events & Academic Calendar Milestones
        evt1 = Event(
            tenant_id="IU001",
            department_id="IU001_CSE",
            title="IU Tech Titans MLH Hackathon 2026",
            description="36-hour national hackathon on Agentic AI, Autonomous Systems, and Full-Stack Engineering with industry mentors and cash prizes.",
            category=EventCategory.HACKATHON.value,
            venue="University Central Auditorium & CSE Innovation Labs",
            start_time=now + timedelta(days=12),
            end_time=now + timedelta(days=14),
            is_registration_open=True,
            max_capacity=250,
            registered_count=1,
            status=EventStatus.PUBLISHED.value,
            target_roles=["STUDENT", "FACULTY"],
            created_by=iu_hod_cse.id
        )
        session.add(evt1)
        await session.flush()

        # Seed RSVP for student
        evt1_reg = EventRegistration(
            tenant_id="IU001",
            event_id=evt1.id,
            user_id=iu_student.id,
            status=RegistrationStatus.CONFIRMED.value,
            qr_pass_code="ASTRA-IU001-EVT-TT2026",
            notes="Team: Tech Titans (Captain: Alex Mercer)"
        )
        session.add(evt1_reg)

        evt2 = Event(
            tenant_id="IU001",
            department_id="IU001_CSE",
            title="Final Year Capstone Project Viva Presentation",
            description="Mandatory in-person defense of B.Tech Major Projects before IEEE external academic jury and departmental examiners.",
            category=EventCategory.ACADEMIC_CALENDAR.value,
            venue="Lab 204 & CSE Seminar Hall",
            start_time=now + timedelta(days=25),
            end_time=now + timedelta(days=26),
            is_registration_open=False,
            max_capacity=120,
            registered_count=0,
            status=EventStatus.PUBLISHED.value,
            target_roles=["STUDENT", "FACULTY"],
            created_by=iu_hod_cse.id
        )

        evt3 = Event(
            tenant_id="IU001",
            department_id="IU001_CSE",
            title="IEEE Workshop: Deep Agentic Architectures",
            description="Hands-on masterclass on building autonomous LLM agents with multi-tenant isolation, tool brokers, and pgvector RAG.",
            category=EventCategory.WORKSHOP.value,
            venue="CSE Seminar Hall 1",
            start_time=now + timedelta(days=8),
            end_time=now + timedelta(days=8, hours=4),
            is_registration_open=True,
            max_capacity=80,
            registered_count=0,
            status=EventStatus.PUBLISHED.value,
            target_roles=["STUDENT", "FACULTY"],
            created_by=iu_faculty.id
        )
        session.add_all([evt2, evt3])

        # Lucknow University Event
        evt_lu = Event(
            tenant_id="LU001",
            department_id="LU001_CSE",
            title="University of Lucknow Annual Convocation 2026",
            description="Conferment of degrees and medals to graduating students at the historic Malviya Hall.",
            category=EventCategory.CONVOCATION.value,
            venue="Malviya Hall, Main Campus",
            start_time=now + timedelta(days=40),
            end_time=now + timedelta(days=40, hours=5),
            is_registration_open=True,
            max_capacity=500,
            registered_count=0,
            status=EventStatus.PUBLISHED.value,
            target_roles=["STUDENT", "FACULTY"],
            created_by=lu_dean.id
        )
        session.add(evt_lu)

        # 9. Phase 6: Seed Campus Knowledge Graph for IU001 and LU001
        # IU001 Nodes
        iu_n_dept_cse = GraphNode(tenant_id="IU001", label="Department", name="Computer Science & Engineering", properties={"code": "CSE", "block": "Block C", "founded": 2004})
        iu_n_dept_ece = GraphNode(tenant_id="IU001", label="Department", name="Electronics & Communication", properties={"code": "ECE", "block": "Block D", "founded": 2006})
        
        iu_n_dean = GraphNode(tenant_id="IU001", label="Faculty", name="Dr. Mohd Rizvi", properties={"designation": "Dean of Engineering", "email": "dean.engg@iul.ac.in", "cabin": "Admin-201"})
        iu_n_hod = GraphNode(tenant_id="IU001", label="Faculty", name="Dr. Mohd Rizvi", properties={"designation": "HOD CSE", "email": "hodcse@iul.ac.in", "cabin": "C-104"})
        iu_n_prof_sharma = GraphNode(tenant_id="IU001", label="Faculty", name="Dr. A. K. Sharma", properties={"designation": "Professor of Algorithms", "email": "aksharma@iul.ac.in", "cabin": "C-208"})
        iu_n_prof_fatima = GraphNode(tenant_id="IU001", label="Faculty", name="Dr. Fatima Siddiqui", properties={"designation": "Associate Professor AI/ML", "email": "fsiddiqui@iul.ac.in", "cabin": "C-312"})
        
        iu_n_cs101 = GraphNode(tenant_id="IU001", label="Course", name="CS101 - Programming Fundamentals", properties={"code": "CS101", "credits": 4, "semester": 1})
        iu_n_cs201 = GraphNode(tenant_id="IU001", label="Course", name="CS201 - Data Structures & Algorithms", properties={"code": "CS201", "credits": 4, "semester": 3})
        iu_n_cs301 = GraphNode(tenant_id="IU001", label="Course", name="CS301 - Design & Analysis of Algorithms", properties={"code": "CS301", "credits": 4, "semester": 5})
        iu_n_cs401 = GraphNode(tenant_id="IU001", label="Course", name="CS401 - Advanced AI & Deep Learning", properties={"code": "CS401", "credits": 4, "semester": 7})
        iu_n_cs305 = GraphNode(tenant_id="IU001", label="Course", name="CS305 - Database Management Systems", properties={"code": "CS305", "credits": 4, "semester": 5})

        iu_n_topic_ds = GraphNode(tenant_id="IU001", label="Topic", name="Trees & Graph Algorithms", properties={"domain": "Core Computer Science"})
        iu_n_topic_dl = GraphNode(tenant_id="IU001", label="Topic", name="Neural Networks & Transformers", properties={"domain": "Artificial Intelligence"})
        iu_n_topic_db = GraphNode(tenant_id="IU001", label="Topic", name="Relational Schema & Indexing", properties={"domain": "Databases"})

        iu_n_hall1 = GraphNode(tenant_id="IU001", label="Venue", name="CSE Seminar Hall 1", properties={"capacity": 120, "floor": 1, "building": "Block C"})
        iu_n_auditorium = GraphNode(tenant_id="IU001", label="Venue", name="Integral Central Auditorium", properties={"capacity": 1200, "floor": 0, "building": "Main Administrative Block"})
        iu_n_lab4 = GraphNode(tenant_id="IU001", label="Venue", name="AI & GPU Research Lab 4", properties={"capacity": 60, "floor": 3, "building": "Block C"})

        iu_n_event_hack = GraphNode(tenant_id="IU001", label="Event", name="ASTRA Annual AI Hackathon 2026", properties={"date": "2026-10-22", "category": "HACKATHON"})

        session.add_all([
            iu_n_dept_cse, iu_n_dept_ece,
            iu_n_dean, iu_n_hod, iu_n_prof_sharma, iu_n_prof_fatima,
            iu_n_cs101, iu_n_cs201, iu_n_cs301, iu_n_cs401, iu_n_cs305,
            iu_n_topic_ds, iu_n_topic_dl, iu_n_topic_db,
            iu_n_hall1, iu_n_auditorium, iu_n_lab4,
            iu_n_event_hack
        ])
        await session.flush()

        # IU001 Edges
        iu_edges = [
            GraphEdge(tenant_id="IU001", source_node_id=iu_n_dean.id, target_node_id=iu_n_dept_cse.id, relation_type="HEADS", properties={"role": "Executive Oversight"}),
            GraphEdge(tenant_id="IU001", source_node_id=iu_n_hod.id, target_node_id=iu_n_dept_cse.id, relation_type="HEADS", properties={"role": "Department Head"}),
            GraphEdge(tenant_id="IU001", source_node_id=iu_n_dept_cse.id, target_node_id=iu_n_cs101.id, relation_type="OFFERS", properties={}),
            GraphEdge(tenant_id="IU001", source_node_id=iu_n_dept_cse.id, target_node_id=iu_n_cs201.id, relation_type="OFFERS", properties={}),
            GraphEdge(tenant_id="IU001", source_node_id=iu_n_dept_cse.id, target_node_id=iu_n_cs301.id, relation_type="OFFERS", properties={}),
            GraphEdge(tenant_id="IU001", source_node_id=iu_n_dept_cse.id, target_node_id=iu_n_cs401.id, relation_type="OFFERS", properties={}),
            GraphEdge(tenant_id="IU001", source_node_id=iu_n_dept_cse.id, target_node_id=iu_n_cs305.id, relation_type="OFFERS", properties={}),
            GraphEdge(tenant_id="IU001", source_node_id=iu_n_prof_sharma.id, target_node_id=iu_n_cs201.id, relation_type="TEACHES", properties={"batch": "2026-A"}),
            GraphEdge(tenant_id="IU001", source_node_id=iu_n_prof_sharma.id, target_node_id=iu_n_cs301.id, relation_type="TEACHES", properties={"batch": "2026-B"}),
            GraphEdge(tenant_id="IU001", source_node_id=iu_n_prof_fatima.id, target_node_id=iu_n_cs401.id, relation_type="TEACHES", properties={"batch": "2026-Honor"}),
            # Prerequisite chain: CS401 -> CS301 -> CS201 -> CS101
            GraphEdge(tenant_id="IU001", source_node_id=iu_n_cs201.id, target_node_id=iu_n_cs101.id, relation_type="REQUIRES_PREREQUISITE", properties={"min_grade": "C"}),
            GraphEdge(tenant_id="IU001", source_node_id=iu_n_cs301.id, target_node_id=iu_n_cs201.id, relation_type="REQUIRES_PREREQUISITE", properties={"min_grade": "C"}),
            GraphEdge(tenant_id="IU001", source_node_id=iu_n_cs401.id, target_node_id=iu_n_cs301.id, relation_type="REQUIRES_PREREQUISITE", properties={"min_grade": "B"}),
            # Topics
            GraphEdge(tenant_id="IU001", source_node_id=iu_n_cs201.id, target_node_id=iu_n_topic_ds.id, relation_type="COVERS_TOPIC", properties={"weeks": 4}),
            GraphEdge(tenant_id="IU001", source_node_id=iu_n_cs401.id, target_node_id=iu_n_topic_dl.id, relation_type="COVERS_TOPIC", properties={"weeks": 6}),
            GraphEdge(tenant_id="IU001", source_node_id=iu_n_cs305.id, target_node_id=iu_n_topic_db.id, relation_type="COVERS_TOPIC", properties={"weeks": 5}),
            # Events and Venues
            GraphEdge(tenant_id="IU001", source_node_id=iu_n_dept_cse.id, target_node_id=iu_n_event_hack.id, relation_type="ORGANIZES", properties={}),
            GraphEdge(tenant_id="IU001", source_node_id=iu_n_event_hack.id, target_node_id=iu_n_auditorium.id, relation_type="LOCATED_IN", properties={}),
            GraphEdge(tenant_id="IU001", source_node_id=iu_n_hall1.id, target_node_id=iu_n_dept_cse.id, relation_type="LOCATED_IN", properties={}),
            GraphEdge(tenant_id="IU001", source_node_id=iu_n_lab4.id, target_node_id=iu_n_dept_cse.id, relation_type="LOCATED_IN", properties={})
        ]
        session.add_all(iu_edges)

        # LU001 Knowledge Graph (Isolated Subgraph)
        lu_n_dept = GraphNode(tenant_id="LU001", label="Department", name="Department of Computer Science (LU)", properties={"code": "LU-CS", "campus": "Old Campus"})
        lu_n_prof = GraphNode(tenant_id="LU001", label="Faculty", name="Prof. Arvind Verma", properties={"designation": "Head of CS", "email": "averma@lkouniv.ac.in"})
        lu_n_course1 = GraphNode(tenant_id="LU001", label="Course", name="LU-CS101 - Computational Thinking", properties={"code": "LU-CS101", "credits": 4})
        lu_n_course2 = GraphNode(tenant_id="LU001", label="Course", name="LU-CS201 - Discrete Mathematics & Algorithms", properties={"code": "LU-CS201", "credits": 4})
        lu_n_hall = GraphNode(tenant_id="LU001", label="Venue", name="Malviya Hall, Main Campus", properties={"capacity": 500})
        
        session.add_all([lu_n_dept, lu_n_prof, lu_n_course1, lu_n_course2, lu_n_hall])
        await session.flush()

        lu_edges = [
            GraphEdge(tenant_id="LU001", source_node_id=lu_n_prof.id, target_node_id=lu_n_dept.id, relation_type="HEADS", properties={}),
            GraphEdge(tenant_id="LU001", source_node_id=lu_n_dept.id, target_node_id=lu_n_course1.id, relation_type="OFFERS", properties={}),
            GraphEdge(tenant_id="LU001", source_node_id=lu_n_dept.id, target_node_id=lu_n_course2.id, relation_type="OFFERS", properties={}),
            GraphEdge(tenant_id="LU001", source_node_id=lu_n_prof.id, target_node_id=lu_n_course1.id, relation_type="TEACHES", properties={}),
            GraphEdge(tenant_id="LU001", source_node_id=lu_n_course2.id, target_node_id=lu_n_course1.id, relation_type="REQUIRES_PREREQUISITE", properties={})
        ]
        session.add_all(lu_edges)

        # 10. Phase 7: Seed Conflict Advisories for IU001 and LU001
        iu_advisory1 = ConflictAdvisory(
            tenant_id="IU001",
            conflict_type=ConflictType.DATE_TIMELINE_MISMATCH.value,
            severity=ConflictSeverity.CRITICAL.value,
            status=ConflictStatus.ACTIVE.value,
            title="Mid-Term Examination Commencement Date Contradiction",
            description="Notice 'Odd Semester Mid-Term Examination Schedule' states examinations commence on Nov 18, 2026, but Dean's Academic Circular announced commencement on Nov 15, 2026.",
            source_entity_type="NOTICE",
            source_entity_id=str(n1.id),
            source_entity_title="Odd Semester Mid-Term Examination Schedule 2026",
            conflicting_entity_type="NOTICE",
            conflicting_entity_id=str(n2.id),
            conflicting_entity_title="Academic Calendar & Sessional Examination Guidelines",
            details={
                "conflicting_dates": ["Nov 15, 2026", "Nov 18, 2026"],
                "affected_departments": ["CSE", "ECE", "ME"],
                "human_action_required": "Confirm actual exam timetable with Controller of Examinations."
            }
        )

        iu_advisory2 = ConflictAdvisory(
            tenant_id="IU001",
            conflict_type=ConflictType.VENUE_DOUBLE_BOOKING.value,
            severity=ConflictSeverity.CRITICAL.value,
            status=ConflictStatus.ACTIVE.value,
            title="Venue Overbooking: Integral Central Auditorium",
            description="Event 'ASTRA Annual AI & Systems Hackathon 2026' and 'University Annual Cultural Inauguration' are both scheduled at Integral Central Auditorium on Oct 22, 2026.",
            source_entity_type="EVENT",
            source_entity_id=str(evt1.id),
            source_entity_title=evt1.title,
            conflicting_entity_type="EVENT",
            conflicting_entity_id=str(evt2.id),
            conflicting_entity_title=evt2.title,
            details={
                "venue": "Integral Central Auditorium",
                "clash_date": "Oct 22, 2026",
                "overlapping_hours": "09:00 AM - 05:00 PM"
            }
        )

        iu_advisory3 = ConflictAdvisory(
            tenant_id="IU001",
            conflict_type=ConflictType.SEMANTIC_DUPLICATE.value,
            severity=ConflictSeverity.ADVISORY.value,
            status=ConflictStatus.RESOLVED.value,
            title="Duplicate Placement Drive Notification",
            description="Notice 'Campus Placement Drive: TCS Digital & Infosys' was reviewed against prior campus placement announcements.",
            source_entity_type="NOTICE",
            source_entity_id=str(n2.id),
            source_entity_title=n2.title,
            conflicting_entity_type="NOTICE",
            conflicting_entity_id=str(n1.id),
            conflicting_entity_title=n1.title,
            details={"similarity_score": 0.88},
            resolution_action="KEEP_BOTH",
            resolution_notes="Authorized as an official final reminder notice before examination cutoff.",
            resolved_by=iu_dean.id,
            resolved_at=now - timedelta(days=2)
        )


        lu_advisory = ConflictAdvisory(
            tenant_id="LU001",
            conflict_type=ConflictType.DATE_TIMELINE_MISMATCH.value,
            severity=ConflictSeverity.WARNING.value,
            status=ConflictStatus.ACTIVE.value,
            title="LU Convocation Rehearsal Schedule Discrepancy",
            description="Rehearsal schedule indicates Dec 12, whereas Main Convocation degree conferment is Dec 14.",
            source_entity_type="EVENT",
            source_entity_id=str(evt_lu.id),
            source_entity_title=evt_lu.title,
            details={"discrepancy": "Rehearsal timing vs degree conferment ceremony"}
        )

        session.add_all([iu_advisory1, iu_advisory2, iu_advisory3, lu_advisory])

        # ── 12. Phase 8 Enterprise Integrations (SSO, Webhooks, API Gateway) ──
        # IU001 Microsoft Entra ID (OIDC)
        iu_sso = SSOIdentityProvider(
            id="SSO_IU001_ENTRA",
            tenant_id="IU001",
            name="Integral University Microsoft Entra ID (Azure AD)",
            protocol=SSOProtocol.OIDC.value,
            status=SSOStatus.ACTIVE.value,
            is_default=True,
            discovery_url="https://login.microsoftonline.com/iul.ac.in/v2.0/.well-known/openid-configuration",
            client_id="astra-iu-entra-prod-client",
            client_secret_hash="hash_iu_prod_secret_2026",
            authorization_endpoint="https://login.microsoftonline.com/iul.ac.in/oauth2/v2.0/authorize",
            token_endpoint="https://login.microsoftonline.com/iul.ac.in/oauth2/v2.0/token",
            userinfo_endpoint="https://graph.microsoft.com/oidc/userinfo",
            allow_jit_provisioning=True,
            enforce_mfa=True,
            session_max_age_hours=12,
        )

        # IU001 SAML2 Backup IdP
        iu_sso_saml = SSOIdentityProvider(
            id="SSO_IU001_SAML",
            tenant_id="IU001",
            name="IU Shibboleth SAML2 Federation",
            protocol=SSOProtocol.SAML2.value,
            status=SSOStatus.ACTIVE.value,
            is_default=False,
            entity_id="https://idp.iul.ac.in/idp/shibboleth",
            sso_url="https://idp.iul.ac.in/idp/profile/SAML2/Redirect/SSO",
            allow_jit_provisioning=False,
            enforce_mfa=False,
            session_max_age_hours=8,
        )

        # IU001 Ellucian Banner ERP Webhook Subscription
        iu_webhook_sub = ERPWebhookSubscription(
            id="SUB_IU001_BANNER",
            tenant_id="IU001",
            name="Ellucian Banner SIS Real-Time Sync",
            erp_system=ERPSystem.BANNER.value,
            description="Receives real-time student registrations, course timetable modifications, and grade releases from Banner 9 SIS.",
            secret_token="banner_hmac_prod_secret_2026",
            event_types=[
                WebhookEventType.STUDENT_ENROLLMENT.value,
                WebhookEventType.COURSE_REGISTRATION.value,
                WebhookEventType.TIMETABLE_CHANGE.value,
                WebhookEventType.EXAM_RESULT.value,
            ],
            is_active=True,
            auto_trigger_broadcast=True,
            auto_create_notice=True,
        )

        # Delivery Logs for IU001
        log1 = WebhookDeliveryLog(
            id="WHL_IU001_001",
            subscription_id="SUB_IU001_BANNER",
            tenant_id="IU001",
            event_type=WebhookEventType.TIMETABLE_CHANGE.value,
            payload={
                "department": "Computer Science & Engineering",
                "course": "CS301 Advanced Operating Systems",
                "description": "Lecture room shifted from Hall 302 to Central Seminar Hall B",
                "effective_date": "2026-10-14"
            },
            headers={"X-Hub-Signature-256": "sha256=a1b2c3d4e5f6...", "Content-Type": "application/json"},
            status=WebhookDeliveryStatus.DELIVERED.value,
            http_status_code=200,
            retry_count=0,
            actions_triggered=["AUTO_NOTICE_CREATED"],
            processing_notes="Notice auto-created for CS301 room change",
            received_at=now - timedelta(hours=3),
            processed_at=now - timedelta(hours=3)
        )

        log2 = WebhookDeliveryLog(
            id="WHL_IU001_002",
            subscription_id="SUB_IU001_BANNER",
            tenant_id="IU001",
            event_type=WebhookEventType.STUDENT_ENROLLMENT.value,
            payload={
                "student_id": "IU2026_CS_209",
                "name": "Ayesha Siddiqui",
                "program": "B.Tech Computer Science & Engineering",
                "semester": 1
            },
            headers={"X-Hub-Signature-256": "sha256=f6e5d4c3b2a1...", "Content-Type": "application/json"},
            status=WebhookDeliveryStatus.DELIVERED.value,
            http_status_code=200,
            retry_count=0,
            actions_triggered=["BROADCAST_QUEUED"],
            processing_notes="Broadcast queued for new student enrollment onboarding",
            received_at=now - timedelta(hours=6),
            processed_at=now - timedelta(hours=6)
        )

        log3 = WebhookDeliveryLog(
            id="WHL_IU001_003",
            subscription_id="SUB_IU001_BANNER",
            tenant_id="IU001",
            event_type=WebhookEventType.EXAM_RESULT.value,
            payload={
                "student_id": "IU2026_CS_042",
                "course": "CS201",
                "semester": 3,
                "sgpa": 8.92
            },
            headers={"Content-Type": "application/json"},
            status=WebhookDeliveryStatus.DELIVERED.value,
            http_status_code=200,
            retry_count=0,
            actions_triggered=["EXAM_RESULT_LOGGED"],
            processing_notes="Exam result record ingested for student IU2026_CS_042",
            received_at=now - timedelta(hours=14),
            processed_at=now - timedelta(hours=14)
        )

        # Sample API Gateway Telemetry Logs
        gw_log1 = APIRateLimitLog(
            id="GW_LOG_IU_001",
            tenant_id="IU001",
            endpoint="/api/v1/notices",
            method="GET",
            response_status=200,
            response_time_ms=18.4,
            is_throttled=False,
            timestamp=now - timedelta(minutes=45)
        )
        gw_log2 = APIRateLimitLog(
            id="GW_LOG_IU_002",
            tenant_id="IU001",
            endpoint="/api/v1/graph/subgraph",
            method="GET",
            response_status=200,
            response_time_ms=32.1,
            is_throttled=False,
            timestamp=now - timedelta(minutes=30)
        )
        gw_log3 = APIRateLimitLog(
            id="GW_LOG_IU_003",
            tenant_id="IU001",
            endpoint="/api/v1/conflicts",
            method="GET",
            response_status=200,
            response_time_ms=24.7,
            is_throttled=False,
            timestamp=now - timedelta(minutes=15)
        )

        session.add_all([
            iu_sso, iu_sso_saml, iu_webhook_sub,
            log1, log2, log3,
            gw_log1, gw_log2, gw_log3
        ])

        await session.commit()
        from app.services.cache_service import cache_service
        cache_service._cache.clear()
        print("Database seeded successfully with multi-tenant IU001 and LU001 records, Phase 6 Graph, Phase 7 Conflicts & Analytics, Phase 8 Enterprise Integrations.")



if __name__ == "__main__":
    asyncio.run(seed_database())
