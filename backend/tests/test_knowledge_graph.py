import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport
from app.main import app
from app.seeds.seed_data import seed_database

@pytest_asyncio.fixture(autouse=True)
async def prepare_db():
    await seed_database()

@pytest.mark.asyncio
async def test_knowledge_graph_subgraph_and_metrics():
    """Validates campus knowledge graph topology and structural metrics for a tenant."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Login as IU Student
        login_res = await client.post("/api/v1/auth/login", json={
            "email": "arqam@iul.ac.in",
            "password": "Astra@2026",
            "tenant_id": "IU001"
        })
        token = login_res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # Retrieve subgraph
        graph_res = await client.get("/api/v1/graph/subgraph", headers=headers)
        assert graph_res.status_code == 200
        data = graph_res.json()
        assert data["tenant_id"] == "IU001"
        assert data["metrics"]["total_nodes"] >= 15
        assert data["metrics"]["total_edges"] >= 15
        assert data["metrics"]["density"] > 0

        # Check entity labels present
        labels = {n["label"] for n in data["nodes"]}
        assert "Department" in labels
        assert "Faculty" in labels
        assert "Course" in labels
        assert "Topic" in labels
        assert "Venue" in labels
        assert "Event" in labels

        # Check relation types present
        relations = {e["relation_type"] for e in data["edges"]}
        assert "HEADS" in relations
        assert "OFFERS" in relations
        assert "TEACHES" in relations
        assert "REQUIRES_PREREQUISITE" in relations
        assert "COVERS_TOPIC" in relations

@pytest.mark.asyncio
async def test_knowledge_graph_tenant_isolation():
    """Validates that Knowledge Graph entities and paths are strictly isolated per tenant."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Login as LU Student
        lu_login = await client.post("/api/v1/auth/login", json={
            "email": "student@lkouniv.ac.in",
            "password": "Astra@2026",
            "tenant_id": "LU001"
        })
        lu_token = lu_login.json()["access_token"]
        lu_headers = {"Authorization": f"Bearer {lu_token}"}

        # 2. Get LU Subgraph
        lu_graph_res = await client.get("/api/v1/graph/subgraph", headers=lu_headers)
        assert lu_graph_res.status_code == 200
        lu_data = lu_graph_res.json()
        assert lu_data["tenant_id"] == "LU001"

        # Verify only LU entities exist, zero IU entities
        lu_names = [n["name"] for n in lu_data["nodes"]]
        assert any("Malviya Hall" in name for name in lu_names)
        assert any("Prof. Arvind Verma" in name for name in lu_names)
        assert not any("Integral" in name for name in lu_names)
        assert not any("Fatima Siddiqui" in name for name in lu_names)
        assert not any("CS401" in name for name in lu_names)

        # 3. Query IU courses from LU session
        prereq_res = await client.get("/api/v1/graph/prerequisites?course=CS401", headers=lu_headers)
        assert prereq_res.status_code == 200
        assert prereq_res.json()["found"] is False

@pytest.mark.asyncio
async def test_knowledge_graph_path_finding_and_prerequisites():
    """Validates multi-hop path finding and prerequisite DAG traversal."""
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

        # 1. Test Prerequisite Tree for CS401
        prereq_res = await client.get("/api/v1/graph/prerequisites?course=CS401", headers=headers)
        assert prereq_res.status_code == 200
        prereq_data = prereq_res.json()
        assert prereq_data["found"] is True
        assert len(prereq_data["prerequisites"]) >= 3  # CS401 -> CS301 -> CS201 -> CS101

        # 2. Test Multi-hop Path between Faculty (Dr. Fatima) and Venue (Integral Central Auditorium)
        subgraph_res = await client.get("/api/v1/graph/subgraph", headers=headers)
        nodes = subgraph_res.json()["nodes"]
        fatima_id = next(n["id"] for n in nodes if "Fatima" in n["name"])
        auditorium_id = next(n["id"] for n in nodes if "Auditorium" in n["name"])

        path_res = await client.post("/api/v1/graph/path", json={
            "source_node_id": fatima_id,
            "target_node_id": auditorium_id
        }, headers=headers)
        assert path_res.status_code == 200
        path_data = path_res.json()
        assert path_data["path_length"] >= 2
        assert len(path_data["hops"]) >= 2

@pytest.mark.asyncio
async def test_knowledge_graph_hybrid_rag_reasoning():
    """Validates Hybrid Graph RAG multi-hop factual extraction and synthesis."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Login as IU Student
        login_res = await client.post("/api/v1/auth/login", json={
            "email": "arqam@iul.ac.in",
            "password": "Astra@2026",
            "tenant_id": "IU001"
        })
        token = login_res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        rag_res = await client.post("/api/v1/graph/rag-query", json={
            "query": "Who teaches Advanced AI and what are its prerequisites and topics?"
        }, headers=headers)
        assert rag_res.status_code == 200
        data = rag_res.json()
        assert data["confidence"] >= 0.8
        assert len(data["seed_entities_matched"]) >= 1
        assert len(data["traversed_hops"]) >= 1
        assert "Fatima Siddiqui" in data["answer"] or "CS401" in data["answer"]
        assert "Deep Learning" in data["answer"] or "Neural Networks" in data["answer"] or "CS301" in data["answer"]

@pytest.mark.asyncio
async def test_knowledge_graph_rbac_and_mutation():
    """Validates RBAC restrictions on modifying knowledge graph entities and relationships."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Student attempts to create node -> Forbidden
        st_login = await client.post("/api/v1/auth/login", json={
            "email": "arqam@iul.ac.in",
            "password": "Astra@2026",
            "tenant_id": "IU001"
        })
        st_token = st_login.json()["access_token"]
        st_headers = {"Authorization": f"Bearer {st_token}"}

        forbidden_res = await client.post("/api/v1/graph/nodes", json={
            "label": "Course",
            "name": "CS999 - Rogue Course",
            "properties": {}
        }, headers=st_headers)
        assert forbidden_res.status_code == 403

        # 2. HOD creates new course node -> Permitted
        hod_login = await client.post("/api/v1/auth/login", json={
            "email": "hodcse@iul.ac.in",
            "password": "Astra@2026",
            "tenant_id": "IU001"
        })
        hod_token = hod_login.json()["access_token"]
        hod_headers = {"Authorization": f"Bearer {hod_token}"}

        node_res = await client.post("/api/v1/graph/nodes", json={
            "label": "Course",
            "name": "CS505 - Quantum Information Systems",
            "properties": {"code": "CS505", "credits": 4}
        }, headers=hod_headers)
        assert node_res.status_code == 200
        new_node_id = node_res.json()["id"]

        # 3. HOD connects CS505 to CSE Department with OFFERS relation
        subgraph = await client.get("/api/v1/graph/subgraph", headers=hod_headers)
        dept_id = next(n["id"] for n in subgraph.json()["nodes"] if n["label"] == "Department" and "Computer Science" in n["name"])

        edge_res = await client.post("/api/v1/graph/edges", json={
            "source_node_id": dept_id,
            "target_node_id": new_node_id,
            "relation_type": "OFFERS",
            "properties": {"year_introduced": 2026}
        }, headers=hod_headers)
        assert edge_res.status_code == 200
        assert edge_res.json()["relation_type"] == "OFFERS"
