import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport
from app.main import app
from app.seeds.seed_data import seed_database

@pytest_asyncio.fixture(autouse=True)
async def prepare_db():
    await seed_database()

@pytest.mark.asyncio
async def test_event_checkin_and_verifiable_certificate():
    """
    Validates end-to-end event check-in flow and cryptographic SHA-256
    certificate verification.
    """
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Login as Student
        st_login = await client.post("/api/v1/auth/login", json={
            "email": "arqam@iul.ac.in",
            "password": "Astra@2026",
            "tenant_id": "IU001"
        })
        assert st_login.status_code == 200
        st_token = st_login.json()["access_token"]
        st_user_id = st_login.json()["user_id"]
        st_headers = {"Authorization": f"Bearer {st_token}"}

        # 2. Get list of events
        events_res = await client.get("/api/v1/events", headers=st_headers)
        assert events_res.status_code == 200
        events = events_res.json()
        assert len(events) > 0
        event = events[0]
        event_id = event["id"]

        # 3. Register student for event
        reg_res = await client.post(f"/api/v1/events/{event_id}/register", headers=st_headers)
        assert reg_res.status_code == 200
        reg_data = reg_res.json()
        assert reg_data["status"] in ["CONFIRMED", "REGISTERED"]
        qr_pass_code = reg_data["qr_pass_code"]

        # 4. Login as Coordinator (Faculty) to perform Check-In
        fac_login = await client.post("/api/v1/auth/login", json={
            "email": "faculty.cse@iul.ac.in",
            "password": "Astra@2026",
            "tenant_id": "IU001"
        })
        fac_token = fac_login.json()["access_token"]
        fac_headers = {"Authorization": f"Bearer {fac_token}"}

        # 5. Check in the student attendee using ticket QR pass code
        checkin_res = await client.post(
            f"/api/v1/events/{event_id}/check-in",
            json={"qr_pass_code": qr_pass_code},
            headers=fac_headers
        )
        assert checkin_res.status_code == 200
        checkin_data = checkin_res.json()
        assert checkin_data["status"] == "CHECKED_IN"
        assert checkin_data["certificate_id"] is not None
        cert_id = checkin_data["certificate_id"]

        # 6. Student views their E-Certificate
        cert_res = await client.get(f"/api/v1/events/{event_id}/certificate", headers=st_headers)
        assert cert_res.status_code == 200
        cert_data = cert_res.json()
        assert cert_data["certificate_id"] == cert_id
        assert cert_data["recipient_name"] is not None
        assert cert_data["verification_hash"] is not None
        assert len(cert_data["verification_hash"]) == 32

        # 7. Public verification of the certificate (no auth required)
        verify_res = await client.get(f"/api/v1/events/certificates/{cert_id}/verify")
        assert verify_res.status_code == 200
        verify_data = verify_res.json()
        assert verify_data["is_valid"] is True
        assert verify_data["certificate_id"] == cert_id
        assert verify_data["verification_hash"] == cert_data["verification_hash"]
        assert "Integral University" in verify_data["institution"]

@pytest.mark.asyncio
async def test_personalized_daily_brief():
    """
    Validates personalized morning briefing for student with class schedule,
    urgent notices, upcoming deadlines, and proactive AI recommendations.
    """
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Login as Student
        st_login = await client.post("/api/v1/auth/login", json={
            "email": "arqam@iul.ac.in",
            "password": "Astra@2026",
            "tenant_id": "IU001"
        })
        assert st_login.status_code == 200
        st_token = st_login.json()["access_token"]
        headers = {"Authorization": f"Bearer {st_token}"}

        res = await client.get("/api/v1/analytics/daily-brief", headers=headers)
        assert res.status_code == 200
        brief = res.json()
        assert "greeting" in brief
        assert "schedule_items" in brief
        assert len(brief["schedule_items"]) >= 2
        assert "upcoming_deadlines" in brief
        assert "high_priority_notices" in brief
        assert "ai_action_items" in brief
        assert brief["attendance_percentage"] >= 75.0

@pytest.mark.asyncio
async def test_naac_institutional_audit_report():
    """
    Validates 1-Click Institutional Accreditation (NAAC Criteria 1-4) Audit Report.
    """
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Login as Registrar
        reg_login = await client.post("/api/v1/auth/login", json={
            "email": "registrar@example.edu",
            "password": "Astra@2026",
            "tenant_id": "IU001"
        })
        assert reg_login.status_code == 200
        reg_token = reg_login.json()["access_token"]
        headers = {"Authorization": f"Bearer {reg_token}"}

        res = await client.get("/api/v1/analytics/naac-audit-report", headers=headers)
        assert res.status_code == 200
        report = res.json()
        assert report["tenant_id"] == "IU001"
        assert "Integral University" in report["institution_name"]
        assert "criteria_1_curricular" in report
        assert "criteria_2_teaching_learning" in report
        assert "criteria_3_student_support" in report
        assert "criteria_4_governance_practices" in report
        assert report["institutional_health_score"] > 3.0
        assert "Grade A+" in report["accreditation_readiness"]
