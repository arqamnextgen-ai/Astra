import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport
from app.main import app
from app.seeds.seed_data import seed_database

@pytest_asyncio.fixture(autouse=True)
async def prepare_db():
    await seed_database()

@pytest.mark.asyncio
async def test_smart_broadcast_3w_preview():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Login as Integral University HOD CSE
        login_res = await client.post("/api/v1/auth/login", json={
            "email": "hodcse@iul.ac.in",
            "password": "Astra@2026",
            "tenant_id": "IU001"
        })
        assert login_res.status_code == 200
        token = login_res.json()["access_token"]

        # 2. Get notices
        notices_res = await client.get("/api/v1/notices", headers={"Authorization": f"Bearer {token}"})
        assert notices_res.status_code == 200
        notices = notices_res.json()
        assert len(notices) >= 1
        test_notice = notices[0]

        # 3. Compute 3W Preview
        preview_res = await client.post(
            "/api/v1/broadcasts/preview",
            json={"notice_id": test_notice["id"]},
            headers={"Authorization": f"Bearer {token}"}
        )
        assert preview_res.status_code == 200
        preview = preview_res.json()

        # Validate 3W schema
        assert preview["notice_id"] == test_notice["id"]
        assert preview["estimated_recipient_count"] > 0
        assert "demographic_breakdown" in preview
        assert preview["demographic_breakdown"]["total_eligible"] > 0
        assert len(preview["recommended_channels"]) >= 1
        assert "dispatch_schedule" in preview
        assert preview["dispatch_schedule"]["mode"] in ["IMMEDIATE", "SCHEDULED"]

        # Validate channel previews
        channel_previews = preview["channel_previews"]
        assert "EMAIL" in channel_previews
        assert "html" in channel_previews["EMAIL"]
        assert "Integral University" in channel_previews["EMAIL"]["html"]
        assert "WHATSAPP" in channel_previews
        assert "PORTAL" in channel_previews

@pytest.mark.asyncio
async def test_smart_broadcast_rbac_enforcement():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Login as Student (Mohammed Arqam Nadeem)
        student_res = await client.post("/api/v1/auth/login", json={
            "email": "arqam@iul.ac.in",
            "password": "Astra@2026",
            "tenant_id": "IU001"
        })
        assert student_res.status_code == 200
        student_token = student_res.json()["access_token"]

        # 2. Student tries to preview broadcast -> Must be 403 Forbidden
        preview_res = await client.post(
            "/api/v1/broadcasts/preview",
            json={"notice_id": "00000000-0000-0000-0000-000000000000"},
            headers={"Authorization": f"Bearer {student_token}"}
        )
        assert preview_res.status_code == 403

        # 3. Student tries to execute broadcast -> Must be 403 Forbidden
        exec_res = await client.post(
            "/api/v1/broadcasts/execute",
            json={
                "notice_id": "00000000-0000-0000-0000-000000000000",
                "channels": ["EMAIL"]
            },
            headers={"Authorization": f"Bearer {student_token}"}
        )
        assert exec_res.status_code == 403

@pytest.mark.asyncio
async def test_smart_broadcast_tenant_isolation():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Login as IU HOD
        iu_res = await client.post("/api/v1/auth/login", json={
            "email": "hodcse@iul.ac.in",
            "password": "Astra@2026",
            "tenant_id": "IU001"
        })
        iu_token = iu_res.json()["access_token"]

        iu_notices = (await client.get("/api/v1/notices", headers={"Authorization": f"Bearer {iu_token}"})).json()
        iu_notice_id = iu_notices[0]["id"]

        # 2. Login as LU Dean
        lu_res = await client.post("/api/v1/auth/login", json={
            "email": "dean@lkouniv.ac.in",
            "password": "Astra@2026",
            "tenant_id": "LU001"
        })
        assert lu_res.status_code == 200
        lu_token = lu_res.json()["access_token"]

        # 3. LU Dean attempts to preview IU notice -> 404 Notice Not Found in Tenant
        preview_res = await client.post(
            "/api/v1/broadcasts/preview",
            json={"notice_id": iu_notice_id},
            headers={"Authorization": f"Bearer {lu_token}"}
        )
        assert preview_res.status_code == 404

@pytest.mark.asyncio
async def test_smart_broadcast_execution_and_delivery_logs():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Login as IU HOD
        login_res = await client.post("/api/v1/auth/login", json={
            "email": "hodcse@iul.ac.in",
            "password": "Astra@2026",
            "tenant_id": "IU001"
        })
        token = login_res.json()["access_token"]

        notices = (await client.get("/api/v1/notices", headers={"Authorization": f"Bearer {token}"})).json()
        notice_id = notices[0]["id"]

        # 2. Execute broadcast
        exec_res = await client.post(
            "/api/v1/broadcasts/execute",
            json={
                "notice_id": notice_id,
                "channels": ["EMAIL", "WHATSAPP", "PORTAL"],
                "target_filter": {"roles": ["STUDENT", "FACULTY"]}
            },
            headers={"Authorization": f"Bearer {token}"}
        )
        assert exec_res.status_code == 200
        job = exec_res.json()
        job_id = job["id"]
        assert job["status"] == "COMPLETED"
        assert job["total_recipients"] > 0
        assert job["delivered_count"] > 0
        assert len(job["channels"]) == 3

        # 3. Fetch broadcast history
        history_res = await client.get("/api/v1/broadcasts/history", headers={"Authorization": f"Bearer {token}"})
        assert history_res.status_code == 200
        history = history_res.json()
        assert len(history) >= 1
        assert any(h["id"] == job_id for h in history)

        # 4. Fetch job detail
        detail_res = await client.get(f"/api/v1/broadcasts/{job_id}", headers={"Authorization": f"Bearer {token}"})
        assert detail_res.status_code == 200
        detail = detail_res.json()
        assert detail["id"] == job_id
        assert "recipients_sample" in detail

        # 5. Fetch recipient delivery audit logs
        logs_res = await client.get(f"/api/v1/broadcasts/{job_id}/recipients", headers={"Authorization": f"Bearer {token}"})
        assert logs_res.status_code == 200
        logs = logs_res.json()
        assert len(logs) > 0
        first_log = logs[0]
        assert first_log["status"] == "DELIVERED"
        assert first_log["channel"] in ["EMAIL", "WHATSAPP", "PORTAL"]
        assert "recipient_email" in first_log

        # 6. Fetch analytics summary
        analytics_res = await client.get("/api/v1/broadcasts/analytics/summary", headers={"Authorization": f"Bearer {token}"})
        assert analytics_res.status_code == 200
        analytics = analytics_res.json()
        assert analytics["total_jobs"] >= 1
        assert analytics["total_messages_dispatched"] > 0
        assert analytics["overall_delivery_rate"] > 0
