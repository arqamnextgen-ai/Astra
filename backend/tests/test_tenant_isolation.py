import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport
from app.main import app
from app.seeds.seed_data import seed_database

@pytest_asyncio.fixture(autouse=True)
async def prepare_db():
    await seed_database()

@pytest.mark.asyncio
async def test_multi_tenant_authentication_and_isolation():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Login as Integral University Student (Mohammed Arqam Nadeem)
        iu_login_res = await client.post("/api/v1/auth/login", json={
            "email": "arqam@iul.ac.in",
            "password": "Astra@2026",
            "tenant_id": "IU001"
        })
        assert iu_login_res.status_code == 200
        iu_data = iu_login_res.json()
        iu_token = iu_data["access_token"]
        assert iu_data["tenant_id"] == "IU001"
        assert iu_data["role"] == "STUDENT"

        # 2. Login as Lucknow University Student (Rahul Verma)
        lu_login_res = await client.post("/api/v1/auth/login", json={
            "email": "student@lkouniv.ac.in",
            "password": "Astra@2026",
            "tenant_id": "LU001"
        })
        assert lu_login_res.status_code == 200
        lu_data = lu_login_res.json()
        lu_token = lu_data["access_token"]
        assert lu_data["tenant_id"] == "LU001"

        # 3. IU Student lists notices -> Must only get IU notices (never LU Convocation)
        iu_notices_res = await client.get("/api/v1/notices", headers={"Authorization": f"Bearer {iu_token}"})
        assert iu_notices_res.status_code == 200
        iu_notices = iu_notices_res.json()
        assert len(iu_notices) >= 2
        titles = [n["title"] for n in iu_notices]
        assert "Final Year Major Project Submission & Viva Schedule" in titles
        assert "Campus Placement Drive: TCS Digital & Infosys" in titles
        assert "LU Annual Convocation Registration 2026" not in titles  # ZERO CROSS-TENANT LEAKAGE

        # 4. LU Student lists notices -> Must only get LU notices
        lu_notices_res = await client.get("/api/v1/notices", headers={"Authorization": f"Bearer {lu_token}"})
        assert lu_notices_res.status_code == 200
        lu_notices = lu_notices_res.json()
        lu_titles = [n["title"] for n in lu_notices]
        assert "LU Annual Convocation Registration 2026" in lu_titles
        assert "Final Year Major Project Submission & Viva Schedule" not in lu_titles

@pytest.mark.asyncio
async def test_rag_tenant_isolation():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Login as IU student
        login_res = await client.post("/api/v1/auth/login", json={
            "email": "arqam@iul.ac.in",
            "password": "Astra@2026"
        })
        token = login_res.json()["access_token"]

        # Query IU knowledge base for attendance
        rag_res = await client.post("/api/v1/rag/query", 
            json={"query": "What is the minimum attendance requirement for exams?"},
            headers={"Authorization": f"Bearer {token}"}
        )
        assert rag_res.status_code == 200
        rag_data = rag_res.json()
        assert rag_data["tenant_id"] == "IU001"
        assert "75%" in rag_data["answer"]  # Integral University policy (75%)
        assert "70%" not in rag_data["answer"]  # Lucknow University policy (70%) not leaked

@pytest.mark.asyncio
async def test_conflict_detection_on_notice_creation():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Login as IU HOD
        login_res = await client.post("/api/v1/auth/login", json={
            "email": "hodcse@iul.ac.in",
            "password": "Astra@2026"
        })
        token = login_res.json()["access_token"]

        # Create conflicting notice regarding project viva date
        conflict_notice_res = await client.post("/api/v1/notices",
            json={
                "title": "Final Year Major Project Submission Revised Date",
                "raw_content": "Please note that Final Year Major Project Report submission deadline is now moved to 29th May 2026.",
                "category": "ACADEMIC",
                "urgency": "HIGH"
            },
            headers={"Authorization": f"Bearer {token}"}
        )
        assert conflict_notice_res.status_code == 200
        notice = conflict_notice_res.json()
        assert notice["has_conflict"] == True
        assert "CONFLICT DETECTED" in notice["conflict_notes"]
