import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport
from app.main import app
from app.seeds.seed_data import seed_database

@pytest_asyncio.fixture(autouse=True)
async def prepare_db():
    await seed_database()

@pytest.mark.asyncio
async def test_multi_agent_intent_routing_and_tool_trace():
    """
    Validates autonomous routing to specialized sub-agents:
    AcademicAgent, NoticeAgent, StudentAgent, and ComplaintAgent,
    ensuring each agent executes audited tools with trace telemetry.
    """
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Login as Integral University Student
        login_res = await client.post("/api/v1/auth/login", json={
            "email": "arqam@iul.ac.in",
            "password": "Astra@2026",
            "tenant_id": "IU001"
        })
        assert login_res.status_code == 200
        token = login_res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # 1. Academic Ordinance Query -> Routes to AcademicAgent
        acad_res = await client.post("/api/v1/rag/query", json={
            "query": "What is the minimum attendance required for semester examinations?"
        }, headers=headers)
        assert acad_res.status_code == 200
        acad_data = acad_res.json()
        assert acad_data["intent_detected"] == "ACADEMIC"
        assert acad_data["agent_id"] == "academic_agent"
        assert acad_data["rbac_allowed"] is True
        assert len(acad_data["tool_calls"]) >= 1
        assert acad_data["tool_calls"][0]["tool_name"] == "query_academic_knowledge"
        assert acad_data["tool_calls"][0]["status"] == "SUCCESS"
        assert "75%" in acad_data["answer"]

        # 2. Campus Notice Query -> Routes to NoticeAgent
        notice_res = await client.post("/api/v1/rag/query", json={
            "query": "When is the final year major project report submission deadline and viva schedule?"
        }, headers=headers)
        assert notice_res.status_code == 200
        notice_data = notice_res.json()
        assert notice_data["intent_detected"] == "NOTICE"
        assert notice_data["agent_id"] == "notice_agent"
        assert notice_data["rbac_allowed"] is True
        assert len(notice_data["tool_calls"]) >= 1
        assert notice_data["tool_calls"][0]["tool_name"] == "query_notice_feed"
        assert notice_data["tool_calls"][0]["status"] == "SUCCESS"
        assert "Final Year Major Project" in notice_data["answer"]

        # 3. Personal Student Record Query -> Routes to StudentAgent
        student_res = await client.post("/api/v1/rag/query", json={
            "query": "What is my enrollment number and batch details for my profile?"
        }, headers=headers)
        assert student_res.status_code == 200
        student_data = student_res.json()
        assert student_data["intent_detected"] == "STUDENT"
        assert student_data["agent_id"] == "student_agent"
        assert student_data["rbac_allowed"] is True
        assert len(student_data["tool_calls"]) >= 1
        assert student_data["tool_calls"][0]["tool_name"] == "query_student_records"
        assert student_data["tool_calls"][0]["status"] == "SUCCESS"
        assert "2100101554" in student_data["answer"]

        # 4. Campus Grievance Ticket Query -> Routes to ComplaintAgent
        complaint_res = await client.post("/api/v1/rag/query", json={
            "query": "Check status of the AC unit maintenance ticket in Lab 204"
        }, headers=headers)
        assert complaint_res.status_code == 200
        complaint_data = complaint_res.json()
        assert complaint_data["intent_detected"] == "COMPLAINT"
        assert complaint_data["agent_id"] == "complaint_agent"
        assert complaint_data["rbac_allowed"] is True
        assert len(complaint_data["tool_calls"]) >= 1
        assert complaint_data["tool_calls"][0]["tool_name"] == "query_complaints"
        assert complaint_data["tool_calls"][0]["status"] == "SUCCESS"
        assert "Lab 204" in complaint_data["answer"]

@pytest.mark.asyncio
async def test_multi_agent_rbac_enforcement():
    """
    Validates institutional RBAC security guard:
    - Student asking for broadcast telemetry is blocked with FORBIDDEN tool trace.
    - HOD asking for broadcast telemetry is authorized and receives telemetry.
    """
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Student attempts to access broadcast telemetry
        student_login = await client.post("/api/v1/auth/login", json={
            "email": "arqam@iul.ac.in",
            "password": "Astra@2026",
            "tenant_id": "IU001"
        })
        student_token = student_login.json()["access_token"]

        student_query_res = await client.post("/api/v1/rag/query", json={
            "query": "Show me the broadcast delivery rate and recipient reach telemetry"
        }, headers={"Authorization": f"Bearer {student_token}"})
        assert student_query_res.status_code == 200
        res_json = student_query_res.json()

        assert res_json["intent_detected"] == "BROADCAST"
        assert res_json["rbac_allowed"] is False
        assert "Permission Denied" in res_json["answer"] or "Access Restricted" in res_json["answer"]
        assert len(res_json["tool_calls"]) >= 1
        assert res_json["tool_calls"][0]["status"] == "FORBIDDEN"

        # 2. HOD queries broadcast telemetry -> Authorized
        hod_login = await client.post("/api/v1/auth/login", json={
            "email": "hodcse@iul.ac.in",
            "password": "Astra@2026",
            "tenant_id": "IU001"
        })
        hod_token = hod_login.json()["access_token"]

        hod_query_res = await client.post("/api/v1/rag/query", json={
            "query": "Show me the broadcast delivery rate and recipient reach telemetry"
        }, headers={"Authorization": f"Bearer {hod_token}"})
        assert hod_query_res.status_code == 200
        hod_data = hod_query_res.json()

        assert hod_data["intent_detected"] == "BROADCAST"
        assert hod_data["agent_id"] == "broadcast_agent"
        assert hod_data["rbac_allowed"] is True
        assert len(hod_data["tool_calls"]) >= 1
        assert hod_data["tool_calls"][0]["status"] == "SUCCESS"
        assert "SmartBroadcast Intelligence Report" in hod_data["answer"]

@pytest.mark.asyncio
async def test_multi_agent_cross_tenant_isolation():
    """
    Ensures multi-agent sub-agents strictly preserve tenant data boundaries.
    """
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # IU Student login
        iu_login = await client.post("/api/v1/auth/login", json={
            "email": "arqam@iul.ac.in",
            "password": "Astra@2026",
            "tenant_id": "IU001"
        })
        iu_token = iu_login.json()["access_token"]

        # LU Student login
        lu_login = await client.post("/api/v1/auth/login", json={
            "email": "student@lkouniv.ac.in",
            "password": "Astra@2026",
            "tenant_id": "LU001"
        })
        lu_token = lu_login.json()["access_token"]

        # 1. IU Student queries for convocation notice (Only exists in LU001)
        iu_conv_res = await client.post("/api/v1/rag/query", json={
            "query": "When is the convocation ceremony registration date and event?"
        }, headers={"Authorization": f"Bearer {iu_token}"})
        assert iu_conv_res.status_code == 200
        iu_conv_data = iu_conv_res.json()
        # Must NOT leak LU Convocation into IU001
        assert "Malviya Hall" not in iu_conv_data["answer"]
        assert "University of Lucknow" not in iu_conv_data["answer"]

        # 2. LU Student queries for convocation notice
        lu_conv_res = await client.post("/api/v1/rag/query", json={
            "query": "When is the convocation ceremony registration date and event?"
        }, headers={"Authorization": f"Bearer {lu_token}"})
        assert lu_conv_res.status_code == 200
        lu_conv_data = lu_conv_res.json()
        assert "LU Annual Convocation Registration 2026" in lu_conv_data["answer"]
