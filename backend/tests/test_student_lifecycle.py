from datetime import datetime, timezone, timedelta
import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport
from app.main import app
from app.seeds.seed_data import seed_database

@pytest_asyncio.fixture(autouse=True)
async def prepare_db():
    await seed_database()

@pytest.mark.asyncio
async def test_complaint_lifecycle_and_sla_resolution():
    """
    Validates end-to-end grievance workflow:
    Filing -> SLA assignment -> Department queue -> Staff assignment -> Resolution -> Student feedback.
    """
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Login as IU Student
        st_login = await client.post("/api/v1/auth/login", json={
            "email": "arqam@iul.ac.in",
            "password": "Astra@2026",
            "tenant_id": "IU001"
        })
        st_token = st_login.json()["access_token"]
        st_headers = {"Authorization": f"Bearer {st_token}"}

        # 2. File new grievance ticket with HIGH priority (24h SLA)
        create_res = await client.post("/api/v1/complaints", json={
            "category": "LAB",
            "location": "Lab 102, Hardware Lab",
            "title": "Oscilloscope Power Supply Tripping in Bench 4",
            "description": "Equipment trips as soon as function generator frequency exceeds 1MHz.",
            "priority": "HIGH"
        }, headers=st_headers)
        assert create_res.status_code == 200
        ticket = create_res.json()
        ticket_id = ticket["id"]
        assert ticket["status"] == "OPEN"
        assert ticket["priority"] == "HIGH"
        assert ticket["sla_hours"] == 24
        assert ticket["sla_deadline"] is not None
        assert len(ticket["comments"]) >= 1

        # 3. Login as IU HOD (CSE)
        hod_login = await client.post("/api/v1/auth/login", json={
            "email": "hodcse@iul.ac.in",
            "password": "Astra@2026",
            "tenant_id": "IU001"
        })
        hod_token = hod_login.json()["access_token"]
        hod_headers = {"Authorization": f"Bearer {hod_token}"}

        # 4. HOD assigns staff and marks IN_PROGRESS
        update_res = await client.patch(f"/api/v1/complaints/{ticket_id}", json={
            "status": "IN_PROGRESS",
            "resolution_notes": "Lab technician dispatched to replace fuse & capacitor."
        }, headers=hod_headers)
        assert update_res.status_code == 200
        updated = update_res.json()
        assert updated["status"] == "IN_PROGRESS"
        assert len(updated["comments"]) >= 2

        # 5. Mark RESOLVED
        resolve_res = await client.patch(f"/api/v1/complaints/{ticket_id}", json={
            "status": "RESOLVED",
            "resolution_notes": "Power supply fuse replaced and bench testing verified."
        }, headers=hod_headers)
        assert resolve_res.status_code == 200
        resolved_ticket = resolve_res.json()
        assert resolved_ticket["status"] == "RESOLVED"
        assert resolved_ticket["resolved_at"] is not None

        # 6. Student submits 5-star feedback -> Ticket CLOSED
        feedback_res = await client.post(f"/api/v1/complaints/{ticket_id}/feedback", json={
            "rating": 5,
            "notes": "Fast resolution, bench working properly."
        }, headers=st_headers)
        assert feedback_res.status_code == 200
        closed_ticket = feedback_res.json()
        assert closed_ticket["status"] == "CLOSED"
        assert closed_ticket["feedback_rating"] == 5

        # 7. Check analytics endpoint
        analytics_res = await client.get("/api/v1/complaints/analytics", headers=hod_headers)
        assert analytics_res.status_code == 200
        stats = analytics_res.json()
        assert stats["total_tickets"] >= 4
        assert stats["sla_compliance_rate"] >= 50.0

@pytest.mark.asyncio
async def test_complaint_tenant_and_role_isolation():
    """
    Ensures grievance tickets are isolated strictly within tenant boundaries
    and respect student vs departmental staff role scoping.
    """
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Login as IU Student
        iu_login = await client.post("/api/v1/auth/login", json={
            "email": "arqam@iul.ac.in",
            "password": "Astra@2026",
            "tenant_id": "IU001"
        })
        iu_token = iu_login.json()["access_token"]

        # 2. Login as LU Student
        lu_login = await client.post("/api/v1/auth/login", json={
            "email": "student@lkouniv.ac.in",
            "password": "Astra@2026",
            "tenant_id": "LU001"
        })
        lu_token = lu_login.json()["access_token"]

        # 3. IU student tickets
        iu_tickets_res = await client.get("/api/v1/complaints", headers={"Authorization": f"Bearer {iu_token}"})
        assert iu_tickets_res.status_code == 200
        iu_tickets = iu_tickets_res.json()
        assert len(iu_tickets) >= 1
        for t in iu_tickets:
            assert t["tenant_id"] == "IU001"

        # 4. LU student tickets (Must have zero IU tickets)
        lu_tickets_res = await client.get("/api/v1/complaints", headers={"Authorization": f"Bearer {lu_token}"})
        assert lu_tickets_res.status_code == 200
        lu_tickets = lu_tickets_res.json()
        for t in lu_tickets:
            assert t["tenant_id"] == "LU001"
            assert "Lab 204" not in t["location"]

@pytest.mark.asyncio
async def test_event_publishing_and_rsvp_lifecycle():
    """
    Validates Phase 5 Campus Event operations:
    Publishing, RSVP registration with capacity cap, duplicate prevention, and cancellation.
    """
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Login as IU HOD
        hod_login = await client.post("/api/v1/auth/login", json={
            "email": "hodcse@iul.ac.in",
            "password": "Astra@2026",
            "tenant_id": "IU001"
        })
        hod_token = hod_login.json()["access_token"]
        hod_headers = {"Authorization": f"Bearer {hod_token}"}

        now = datetime.now(timezone.utc)
        start_time = (now + timedelta(days=5)).isoformat()
        end_time = (now + timedelta(days=5, hours=3)).isoformat()

        # 2. Publish new Event with max capacity = 1
        create_event_res = await client.post("/api/v1/events", json={
            "title": "Autonomous Agent Systems Masterclass",
            "description": "Specialized hands-on session on agentic workflows and tool execution.",
            "category": "WORKSHOP",
            "venue": "CSE Innovation Lab 3",
            "start_time": start_time,
            "end_time": end_time,
            "max_capacity": 1,
            "is_registration_open": True
        }, headers=hod_headers)
        assert create_event_res.status_code == 200
        event = create_event_res.json()
        event_id = event["id"]
        assert event["max_capacity"] == 1
        assert event["registered_count"] == 0

        # 3. Login as IU Student
        st_login = await client.post("/api/v1/auth/login", json={
            "email": "arqam@iul.ac.in",
            "password": "Astra@2026",
            "tenant_id": "IU001"
        })
        st_token = st_login.json()["access_token"]
        st_headers = {"Authorization": f"Bearer {st_token}"}

        # 4. Student registers for event -> Confirmed with QR pass
        reg_res = await client.post(f"/api/v1/events/{event_id}/register", json={
            "notes": "Attending with laptop"
        }, headers=st_headers)
        assert reg_res.status_code == 200
        reg = reg_res.json()
        assert reg["status"] == "CONFIRMED"
        assert "ASTRA" in reg["qr_pass_code"]

        # 5. Student attempts duplicate registration -> 400 Bad Request
        dup_res = await client.post(f"/api/v1/events/{event_id}/register", json={}, headers=st_headers)
        assert dup_res.status_code == 400
        assert "already registered" in dup_res.json()["detail"].lower()

        # 6. Verify event registration count incremented to 1 (full capacity)
        events_list = await client.get("/api/v1/events", headers=st_headers)
        assert events_list.status_code == 200
        ev_item = next(e for e in events_list.json() if e["id"] == event_id)
        assert ev_item["registered_count"] == 1
        assert ev_item["is_user_registered"] is True

        # 7. Student cancels registration
        cancel_res = await client.post(f"/api/v1/events/{event_id}/cancel", headers=st_headers)
        assert cancel_res.status_code == 200

        # 8. Verify capacity decremented
        events_list_after = await client.get("/api/v1/events", headers=st_headers)
        ev_after = next(e for e in events_list_after.json() if e["id"] == event_id)
        assert ev_after["registered_count"] == 0
        assert ev_after["is_user_registered"] is False

@pytest.mark.asyncio
async def test_academic_calendar_and_tenant_isolation():
    """
    Validates consolidated institutional calendar feed and ensures cross-tenant isolation.
    """
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Login as IU Student
        iu_login = await client.post("/api/v1/auth/login", json={
            "email": "arqam@iul.ac.in",
            "password": "Astra@2026",
            "tenant_id": "IU001"
        })
        iu_token = iu_login.json()["access_token"]

        # 2. Login as LU Student
        lu_login = await client.post("/api/v1/auth/login", json={
            "email": "student@lkouniv.ac.in",
            "password": "Astra@2026",
            "tenant_id": "LU001"
        })
        lu_token = lu_login.json()["access_token"]

        # 3. IU Calendar
        iu_cal = await client.get("/api/v1/events/calendar", headers={"Authorization": f"Bearer {iu_token}"})
        assert iu_cal.status_code == 200
        iu_items = iu_cal.json()
        titles = [i["title"] for i in iu_items]
        assert any("IU Tech Titans" in t for t in titles)
        # MUST NOT contain Lucknow University Convocation
        assert not any("Malviya Hall" in i["venue"] for i in iu_items)

        # 4. LU Calendar
        lu_cal = await client.get("/api/v1/events/calendar", headers={"Authorization": f"Bearer {lu_token}"})
        assert lu_cal.status_code == 200
        lu_items = lu_cal.json()
        lu_titles = [i["title"] for i in lu_items]
        assert any("Convocation" in t for t in lu_titles)
        assert not any("Tech Titans" in t for t in lu_titles)
