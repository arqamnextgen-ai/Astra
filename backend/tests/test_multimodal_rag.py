import io
import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport
from app.main import app
from app.seeds.seed_data import seed_database

@pytest_asyncio.fixture(autouse=True)
async def prepare_db():
    await seed_database()

@pytest.mark.asyncio
async def test_multimodal_document_upload_and_chunking():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Login as Integral University HOD (CSE)
        login_res = await client.post("/api/v1/auth/login", json={
            "email": "hodcse@iul.ac.in",
            "password": "Astra@2026",
            "tenant_id": "IU001"
        })
        assert login_res.status_code == 200
        token = login_res.json()["access_token"]

        # 2. Upload sample institutional curriculum policy document
        sample_doc_content = b"""
INTEGRAL UNIVERSITY - DEPARTMENT OF COMPUTER SCIENCE & ENGINEERING
ACADEMIC REGULATION 2026: ARTIFICIAL INTELLIGENCE SPECIALIZATION

Section 1: Laboratory Attendance Rules
Students enrolled in B.Tech CSE AI Specialization must complete at least 80% practical laboratory attendance.
Failure to maintain 80% practical attendance will bar the candidate from the final practical exam viva.

Section 2: Capstone Project Evaluation Criteria
The Capstone Project carries 10 academic credits. Evaluation is based on IEEE standards, code repo audit, and autonomous agent benchmarking.
        """

        files = {
            "file": ("iu_cse_ai_regulations.txt", io.BytesIO(sample_doc_content), "text/plain")
        }
        data = {
            "title": "B.Tech CSE AI Specialization Lab & Capstone Regulations 2026",
            "doc_type": "ACADEMIC_ORDINANCE",
            "access_level": "PUBLIC"
        }

        upload_res = await client.post(
            "/api/v1/documents/upload",
            data=data,
            files=files,
            headers={"Authorization": f"Bearer {token}"}
        )
        assert upload_res.status_code == 200
        doc = upload_res.json()
        doc_id = doc["id"]
        assert doc["total_chunks"] >= 2
        assert doc["tenant_id"] == "IU001"

        # 3. Inspect chunks for the document
        chunk_res = await client.get(
            f"/api/v1/documents/{doc_id}/chunks",
            headers={"Authorization": f"Bearer {token}"}
        )
        assert chunk_res.status_code == 200
        chunks = chunk_res.json()
        assert len(chunks) >= 2
        chunk_contents = [c["content"] for c in chunks]
        assert any("80% practical laboratory attendance" in c for c in chunk_contents)

        # 4. Query RAG Assistant for this newly ingested policy
        query_res = await client.post(
            "/api/v1/rag/query",
            json={"query": "What is the practical laboratory attendance requirement for AI specialization?"},
            headers={"Authorization": f"Bearer {token}"}
        )
        assert query_res.status_code == 200
        rag_data = query_res.json()
        assert "80%" in rag_data["answer"]
        assert any("AI Specialization" in c["document_title"] for c in rag_data["citations"])

@pytest.mark.asyncio
async def test_multimodal_tenant_isolation_and_access_control():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Login as IU HOD and upload an ADMIN_ONLY document
        iu_login = await client.post("/api/v1/auth/login", json={
            "email": "hodcse@iul.ac.in",
            "password": "Astra@2026",
            "tenant_id": "IU001"
        })
        iu_token = iu_login.json()["access_token"]

        secret_content = b"Confidential Faculty Appraisal and Salary Increment Formula 2026 for Integral University."
        upload_res = await client.post(
            "/api/v1/documents/upload",
            data={
                "title": "Faculty Appraisal Guidelines 2026",
                "doc_type": "CONFIDENTIAL",
                "access_level": "ADMIN_ONLY"
            },
            files={"file": ("faculty_appraisal.txt", io.BytesIO(secret_content), "text/plain")},
            headers={"Authorization": f"Bearer {iu_token}"}
        )
        assert upload_res.status_code == 200
        iu_doc_id = upload_res.json()["id"]

        # 2. Login as IU Student (Mohammed Arqam Nadeem)
        student_login = await client.post("/api/v1/auth/login", json={
            "email": "arqam@iul.ac.in",
            "password": "Astra@2026",
            "tenant_id": "IU001"
        })
        student_token = student_login.json()["access_token"]

        # Student queries for confidential appraisal -> must NOT return citations from ADMIN_ONLY doc
        student_query = await client.post(
            "/api/v1/rag/query",
            json={"query": "What is the faculty salary increment formula?"},
            headers={"Authorization": f"Bearer {student_token}"}
        )
        assert student_query.status_code == 200
        citations = student_query.json()["citations"]
        assert not any("Faculty Appraisal" in c["document_title"] for c in citations)

        # 3. Login as Lucknow University Student (Rahul Verma)
        lu_login = await client.post("/api/v1/auth/login", json={
            "email": "student@lkouniv.ac.in",
            "password": "Astra@2026",
            "tenant_id": "LU001"
        })
        lu_token = lu_login.json()["access_token"]

        # LU user attempts to directly access IU document chunks -> HTTP 404 / Forbidden
        cross_res = await client.get(
            f"/api/v1/documents/{iu_doc_id}/chunks",
            headers={"Authorization": f"Bearer {lu_token}"}
        )
        assert cross_res.status_code == 404  # STRICT ZERO LEAKAGE
