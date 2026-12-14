import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport
from app.main import app
from app.seeds.seed_data import seed_database

@pytest_asyncio.fixture(autouse=True)
async def prepare_db():
    await seed_database()

@pytest.mark.asyncio
async def test_conflict_advisories_listing_and_filtering():
    """Validates retrieval and status filtering of institutional conflict advisories."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Login as IU Dean
        login_res = await client.post("/api/v1/auth/login", json={
            "email": "dean.engg@iul.ac.in",
            "password": "Astra@2026",
            "tenant_id": "IU001"
        })
        token = login_res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # 1. Retrieve all advisories
        res_all = await client.get("/api/v1/conflicts", headers=headers)
        assert res_all.status_code == 200
        advisories = res_all.json()
        assert len(advisories) >= 3
        types = {a["conflict_type"] for a in advisories}
        assert "DATE_TIMELINE_MISMATCH" in types
        assert "VENUE_DOUBLE_BOOKING" in types

        # 2. Filter by status ACTIVE
        res_active = await client.get("/api/v1/conflicts?status=ACTIVE", headers=headers)
        assert res_active.status_code == 200
        actives = res_active.json()
        assert all(a["status"] == "ACTIVE" for a in actives)
        assert len(actives) >= 2

@pytest.mark.asyncio
async def test_conflict_sandbox_scanner():
    """Validates pre-publishing conflict scanner on draft content and venue reservations."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Login as IU Faculty
        login_res = await client.post("/api/v1/auth/login", json={
            "email": "faculty.cse@iul.ac.in",
            "password": "Astra@2026",
            "tenant_id": "IU001"
        })
        token = login_res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # 1. Venue double-booking draft scan
        clash_res = await client.post("/api/v1/conflicts/scan", json={
            "title": "Freshers Induction Ceremony 2026",
            "raw_content": "Welcoming incoming batch to the university.",
            "venue": "University Central Auditorium"
        }, headers=headers)
        assert clash_res.status_code == 200
        clash_data = clash_res.json()
        assert clash_data["has_conflict"] is True
        assert clash_data["conflict_type"] == "VENUE_DOUBLE_BOOKING"
        assert clash_data["severity"] == "CRITICAL"
        assert "already reserved" in clash_data["message"]

        # 2. Clean draft scan
        clean_res = await client.post("/api/v1/conflicts/scan", json={
            "title": "Faculty Development Program on Cloud Computing",
            "raw_content": "Training session scheduled for staff members on emerging cloud native paradigms.",
            "venue": "Room 302, Academic Block D"
        }, headers=headers)
        assert clean_res.status_code == 200
        clean_data = clean_res.json()
        assert clean_data["has_conflict"] is False
        assert "Clean draft" in clean_data["message"]

@pytest.mark.asyncio
async def test_conflict_human_resolution_workflow():
    """Validates human resolution lifecycle: RBAC checks and resolution audit logging."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Student attempts to resolve advisory -> Forbidden
        st_login = await client.post("/api/v1/auth/login", json={
            "email": "arqam@iul.ac.in",
            "password": "Astra@2026",
            "tenant_id": "IU001"
        })
        st_token = st_login.json()["access_token"]
        st_headers = {"Authorization": f"Bearer {st_token}"}

        list_res = await client.get("/api/v1/conflicts?status=ACTIVE", headers=st_headers)
        active_adv = list_res.json()[0]
        adv_id = active_adv["id"]

        forbidden_res = await client.patch(f"/api/v1/conflicts/{adv_id}/resolve", json={
            "action": "DISMISS",
            "notes": "Student trying to resolve administrative clash."
        }, headers=st_headers)
        assert forbidden_res.status_code == 403

        # 2. HOD resolves advisory -> Permitted
        hod_login = await client.post("/api/v1/auth/login", json={
            "email": "hodcse@iul.ac.in",
            "password": "Astra@2026",
            "tenant_id": "IU001"
        })
        hod_token = hod_login.json()["access_token"]
        hod_headers = {"Authorization": f"Bearer {hod_token}"}

        resolve_res = await client.patch(f"/api/v1/conflicts/{adv_id}/resolve", json={
            "action": "OVERWRITE",
            "notes": "Verified with Controller of Examinations. Sessional commencement confirmed for revised timeline."
        }, headers=hod_headers)
        assert resolve_res.status_code == 200
        resolved_data = resolve_res.json()
        assert resolved_data["status"] == "RESOLVED"
        assert resolved_data["resolution_action"] == "OVERWRITE"
        assert "Controller of Examinations" in resolved_data["resolution_notes"]

@pytest.mark.asyncio
async def test_conflict_and_analytics_tenant_isolation():
    """Validates that conflict advisories and institutional analytics are isolated per tenant."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Login as LU Dean
        lu_login = await client.post("/api/v1/auth/login", json={
            "email": "dean@lkouniv.ac.in",
            "password": "Astra@2026",
            "tenant_id": "LU001"
        })
        lu_token = lu_login.json()["access_token"]
        lu_headers = {"Authorization": f"Bearer {lu_token}"}

        # LU Advisories
        lu_conflicts = await client.get("/api/v1/conflicts", headers=lu_headers)
        assert lu_conflicts.status_code == 200
        lu_list = lu_conflicts.json()
        assert len(lu_list) == 1
        assert lu_list[0]["tenant_id"] == "LU001"
        assert "Convocation" in lu_list[0]["title"]
        assert not any("Integral" in a["title"] for a in lu_list)

        # LU Analytics
        lu_analytics = await client.get("/api/v1/analytics/dashboard", headers=lu_headers)
        assert lu_analytics.status_code == 200
        data = lu_analytics.json()
        assert data["tenant_id"] == "LU001"
        assert "Lucknow" in data["university_name"]

@pytest.mark.asyncio
async def test_institutional_analytics_kpi_dashboard():
    """Validates executive analytics calculations and multi-channel metrics."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Login as IU Dean
        login_res = await client.post("/api/v1/auth/login", json={
            "email": "dean.engg@iul.ac.in",
            "password": "Astra@2026",
            "tenant_id": "IU001"
        })
        token = login_res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        res = await client.get("/api/v1/analytics/dashboard", headers=headers)
        assert res.status_code == 200
        data = res.json()
        assert data["tenant_id"] == "IU001"
        assert "Integral" in data["university_name"]

        # Check overview metrics
        ov = data["overview"]
        assert ov["total_students"] >= 1
        assert ov["total_faculty"] >= 1
        assert ov["total_departments"] >= 1
        assert ov["total_notices"] >= 1
        assert ov["knowledge_nodes_count"] >= 15
        assert ov["sla_compliance_rate"] > 0

        # Check broadcast & channel breakdown
        bm = data["broadcast_metrics"]
        assert bm["total_messages_dispatched"] > 0
        assert bm["delivery_rate"] > 90

        # Check conflict prevention metrics
        cm = data["conflict_analytics"]
        assert cm["active_count"] >= 1
        assert cm["prevented_conflicts_count"] > 0
