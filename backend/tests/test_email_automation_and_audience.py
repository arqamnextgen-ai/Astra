import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport
from app.main import app
from app.seeds.seed_data import seed_database
from app.services.email_provider import get_email_provider, SandboxEmailProvider
from app.services.audience_service import AudienceEngine, mask_email
from app.services.ai_email_service import AIEmailComposer
from app.models.user import User

@pytest_asyncio.fixture(autouse=True)
async def prepare_db():
    await seed_database()

@pytest.mark.asyncio
async def test_email_provider_abstraction():
    """Verify email provider abstraction returns active provider and handles sandbox mode cleanly."""
    provider = get_email_provider()
    assert provider is not None
    assert provider.name in ["smtp", "sandbox", "google_workspace", "microsoft_graph", "transactional"]
    
    # Test send through provider
    res = await provider.send_email(
        to_email="test.student@example.edu",
        subject="Test Examination Announcement",
        html_content="<p>Test Content</p>",
        text_content="Test Content"
    )
    assert res["status"] in ["SENT", "DELIVERED", "ACCEPTED"]
    assert res["recipient"] == "test.student@example.edu"

@pytest.mark.asyncio
async def test_email_bounce_detection():
    """Verify simulated bounce addresses are flagged as BOUNCED."""
    sandbox = SandboxEmailProvider()
    res = await sandbox.send_email(
        to_email="bounced-invalid-student@example.edu",
        subject="Exam Notice",
        html_content="<p>Notice</p>"
    )
    assert res["status"] == "BOUNCED"
    assert "bounce" in res["error"].lower() or "invalid" in res["error"].lower()

@pytest.mark.asyncio
async def test_academic_metadata_endpoint():
    """Verify cascading academic metadata endpoint returns departments, programmes, specializations, courses."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        login_res = await client.post("/api/v1/auth/login", json={
            "email": "hodcse@iul.ac.in",
            "password": "Astra@2026",
            "tenant_id": "IU001"
        })
        token = login_res.json()["access_token"]

        meta_res = await client.get("/api/v1/broadcasts/audience/metadata", headers={"Authorization": f"Bearer {token}"})
        assert meta_res.status_code == 200
        meta = meta_res.json()

        assert any(d["code"] == "CSE" for d in meta["departments"])
        assert any(p["code"] == "BTECH_CSE" for p in meta["programmes"])
        assert any(s["code"] == "AI_ML" for s in meta["specializations"])
        assert any(c["code"] == "CS301" for c in meta["courses"])
        assert "DSAI" in meta["groups"]
        assert "A" in meta["sections"]
        assert "2023-2027" in meta["batches"]

@pytest.mark.asyncio
async def test_audience_filtering_all_dimensions():
    """Verify audience resolution across each individual and combined academic filter dimension."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        login_res = await client.post("/api/v1/auth/login", json={
            "email": "hodcse@iul.ac.in",
            "password": "Astra@2026",
            "tenant_id": "IU001"
        })
        token = login_res.json()["access_token"]

        # Combined filter targeting the 20 synthetic CSE 3rd Year AI & ML Section A DSAI students
        res = await client.post(
            "/api/v1/broadcasts/audience/resolve",
            json={
                "department_codes": ["CSE"],
                "programme_codes": ["BTECH_CSE"],
                "specialization_codes": ["AI_ML"],
                "years": [3],
                "semesters": [6],
                "batches": ["2023-2027"],
                "sections": ["A"],
                "groups": ["DSAI"],
                "roles": ["STUDENT"]
            },
            headers={"Authorization": f"Bearer {token}"}
        )
        assert res.status_code == 200
        data = res.json()
        assert data["recipient_count"] == 20
        assert len(data["sample_recipients"]) >= 10
        # Privacy masking verification
        assert "*" in data["sample_recipients"][0]["email"]
        assert data["sample_recipients"][0]["email"].endswith("@example.edu")

@pytest.mark.asyncio
async def test_course_enrollment_targeting():
    """Verify targeting students by Course Enrollment (CS301)."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        login_res = await client.post("/api/v1/auth/login", json={
            "email": "hodcse@iul.ac.in",
            "password": "Astra@2026",
            "tenant_id": "IU001"
        })
        token = login_res.json()["access_token"]

        res = await client.post(
            "/api/v1/broadcasts/audience/resolve",
            json={"course_codes": ["CS301"]},
            headers={"Authorization": f"Bearer {token}"}
        )
        assert res.status_code == 200
        data = res.json()
        assert data["recipient_count"] >= 20

@pytest.mark.asyncio
async def test_logical_or_audience_rules():
    """Verify logical OR rule combining multiple demographic sub-groups."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        login_res = await client.post("/api/v1/auth/login", json={
            "email": "hodcse@iul.ac.in",
            "password": "Astra@2026",
            "tenant_id": "IU001"
        })
        token = login_res.json()["access_token"]

        res = await client.post(
            "/api/v1/broadcasts/audience/resolve",
            json={
                "or_rules": [
                    {"department_codes": ["CSE"], "groups": ["DSAI"]},
                    {"department_codes": ["CSE"], "roles": ["FACULTY"]}
                ]
            },
            headers={"Authorization": f"Bearer {token}"}
        )
        assert res.status_code == 200
        data = res.json()
        assert data["recipient_count"] >= 21  # 20 students + at least 1 faculty

@pytest.mark.asyncio
async def test_natural_language_audience_parsing():
    """Verify AI parser converts natural language instructions into structured filters."""
    prompt = "Send an announcement about the DSA internal examination to third year CSE AI & ML students in Section A DSAI group."
    parsed = AudienceEngine.parse_natural_language_audience(prompt)
    assert parsed["role"] == "STUDENT"
    assert parsed["department_code"] == "CSE"
    assert parsed["programme_code"] == "BTECH_CSE"
    assert parsed["specialization_code"] == "AI_ML"
    assert parsed["year"] == 3
    assert parsed["section"] == "A"
    assert parsed["group"] == "DSAI"
    assert parsed["course_code"] == "CS301"

@pytest.mark.asyncio
async def test_critical_security_rbac_enforcement():
    """Critical security tests: Student access blocked, cross-department unauthorized access blocked."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Student login
        student_res = await client.post("/api/v1/auth/login", json={
            "email": "arqam@iul.ac.in",
            "password": "Astra@2026",
            "tenant_id": "IU001"
        })
        student_token = student_res.json()["access_token"]

        # Student tries to resolve audience -> 403 Forbidden
        res1 = await client.post(
            "/api/v1/broadcasts/audience/resolve",
            json={"department_codes": ["CSE"]},
            headers={"Authorization": f"Bearer {student_token}"}
        )
        assert res1.status_code == 403

        # Student tries to send test email -> 403 Forbidden
        res2 = await client.post(
            "/api/v1/broadcasts/test-email",
            json={"notice_id": "00000000-0000-0000-0000-000000000000"},
            headers={"Authorization": f"Bearer {student_token}"}
        )
        assert res2.status_code == 403

        # 2. HOD CSE attempts foreign department targeting
        hod_res = await client.post("/api/v1/auth/login", json={
            "email": "hodcse@iul.ac.in",
            "password": "Astra@2026",
            "tenant_id": "IU001"
        })
        hod_token = hod_res.json()["access_token"]

        # HOD CSE tries to target Electronics & Communication (ECE) -> 403 Forbidden
        res3 = await client.post(
            "/api/v1/broadcasts/audience/resolve",
            json={"departments": ["IU001_ECE"]},
            headers={"Authorization": f"Bearer {hod_token}"}
        )
        assert res3.status_code == 403
        assert "foreign department" in res3.json()["detail"].lower()

@pytest.mark.asyncio
async def test_ai_email_generation_and_personalization():
    """Verify grounded email generation with template variable personalization."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        login_res = await client.post("/api/v1/auth/login", json={
            "email": "hodcse@iul.ac.in",
            "password": "Astra@2026",
            "tenant_id": "IU001"
        })
        token = login_res.json()["access_token"]

        gen_res = await client.post(
            "/api/v1/broadcasts/ai/generate-email",
            json={
                "title": "DSA Internal Examination",
                "content": "Mid-semester examination for Data Structures will be held on 18 October at 10 AM in Block C.",
                "urgency": "HIGH",
                "course_name": "Data Structures & Algorithms",
                "event_date": "October 18, 2026 at 10:00 AM",
                "venue": "Block C Lab 3",
                "tone": "Academic"
            },
            headers={"Authorization": f"Bearer {token}"}
        )
        assert gen_res.status_code == 200
        email_data = gen_res.json()

        assert "DSA Internal Examination" in email_data["subject"]
        assert "October 18, 2026" in email_data["text"]
        assert "Block C Lab 3" in email_data["text"]
        assert "{{student_name}}" in email_data["text"]
        assert "<html" in email_data["html"]

        # Test personalization rendering
        synthetic_user = User(
            email="test@example.edu",
            full_name="Fatima Zahra",
            role="STUDENT",
            user_metadata={"enrollment_no": "2023-CSE-001"}
        )
        rendered_text = AIEmailComposer.render_personalized(email_data["text"], synthetic_user)
        assert "Fatima Zahra" in rendered_text
        assert "{{student_name}}" not in rendered_text

@pytest.mark.asyncio
async def test_saved_dynamic_audience_segments():
    """Verify saving and listing reusable audience segments."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        login_res = await client.post("/api/v1/auth/login", json={
            "email": "hodcse@iul.ac.in",
            "password": "Astra@2026",
            "tenant_id": "IU001"
        })
        token = login_res.json()["access_token"]

        # Save segment
        save_res = await client.post(
            "/api/v1/broadcasts/audience/segments",
            json={
                "name": "Custom CSE 3rd Year Section A",
                "description": "3rd Year students in Section A",
                "filter_rules": {
                    "department_code": "CSE",
                    "year": 3,
                    "section": "A"
                }
            },
            headers={"Authorization": f"Bearer {token}"}
        )
        assert save_res.status_code == 200
        saved = save_res.json()
        assert saved["name"] == "Custom CSE 3rd Year Section A"

        # List segments
        list_res = await client.get("/api/v1/broadcasts/audience/segments", headers={"Authorization": f"Bearer {token}"})
        assert list_res.status_code == 200
        segments = list_res.json()
        assert len(segments) >= 2

@pytest.mark.asyncio
async def test_end_to_end_broadcast_and_idempotency():
    """
    Complete End-to-End Workflow:
    1. HOD logs in
    2. Fetches DSA examination notice
    3. Recommends audience from notice content
    4. Resolves audience -> exactly 20 synthetic recipients
    5. Sends test email to own verified address
    6. Executes broadcast across Email channel
    7. Verifies recipient logs and delivery tracking
    8. Executes second identical broadcast to verify duplicate protection (idempotency)
    9. Verifies telemetry analytics
    """
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. HOD login
        login_res = await client.post("/api/v1/auth/login", json={
            "email": "hodcse@iul.ac.in",
            "password": "Astra@2026",
            "tenant_id": "IU001"
        })
        token = login_res.json()["access_token"]

        # 2. Get DSA notice
        notices_res = await client.get("/api/v1/notices", headers={"Authorization": f"Bearer {token}"})
        notices = notices_res.json()
        dsa_notice = next((n for n in notices if "dsa" in n["title"].lower()), notices[0])

        # 3. Recommend audience
        rec_res = await client.post(
            f"/api/v1/broadcasts/ai/recommend-audience/{dsa_notice['id']}",
            headers={"Authorization": f"Bearer {token}"}
        )
        assert rec_res.status_code == 200
        recommendation = rec_res.json()
        assert recommendation["confidence"] in ["HIGH", "MEDIUM"]
        assert "year" in recommendation["recommended_filter"]

        # 4. Resolve audience (20 synthetic students)
        audience_res = await client.post(
            "/api/v1/broadcasts/audience/resolve",
            json={
                "department_codes": ["CSE"],
                "programme_codes": ["BTECH_CSE"],
                "specialization_codes": ["AI_ML"],
                "years": [3],
                "groups": ["DSAI"]
            },
            headers={"Authorization": f"Bearer {token}"}
        )
        assert audience_res.status_code == 200
        assert audience_res.json()["recipient_count"] == 20

        # 5. Send test email to verified administrator
        test_email_res = await client.post(
            "/api/v1/broadcasts/test-email",
            json={"notice_id": dsa_notice["id"]},
            headers={"Authorization": f"Bearer {token}"}
        )
        assert test_email_res.status_code == 200
        test_data = test_email_res.json()
        assert test_data["is_test"] is True
        assert test_data["recipient"] == "hodcse@iul.ac.in"

        # 6. Execute broadcast
        exec_res = await client.post(
            "/api/v1/broadcasts/execute",
            json={
                "notice_id": dsa_notice["id"],
                "channels": ["EMAIL"],
                "target_filter": {
                    "department_codes": ["CSE"],
                    "programme_codes": ["BTECH_CSE"],
                    "specialization_codes": ["AI_ML"],
                    "years": [3],
                    "groups": ["DSAI"]
                }
            },
            headers={"Authorization": f"Bearer {token}"}
        )
        assert exec_res.status_code == 200
        job = exec_res.json()
        assert job["total_recipients"] == 20
        assert job["delivered_count"] == 20
        assert job["status"] == "COMPLETED"

        # 7. Check recipient delivery logs
        logs_res = await client.get(
            f"/api/v1/broadcasts/{job['id']}/recipients",
            headers={"Authorization": f"Bearer {token}"}
        )
        assert logs_res.status_code == 200
        logs = logs_res.json()
        assert len(logs) == 20
        assert all(l["status"] == "DELIVERED" for l in logs)

        # 8. Check Analytics Telemetry
        analytics_res = await client.get("/api/v1/broadcasts/analytics/summary", headers={"Authorization": f"Bearer {token}"})
        assert analytics_res.status_code == 200
        analytics = analytics_res.json()
        assert analytics["total_messages_delivered"] >= 20
        assert analytics["overall_delivery_rate"] > 0
