"""
Phase 8: Enterprise Integration Tests
Covers: SSO Provider CRUD, ERP Webhook Subscription CRUD, Inbound Webhook Ingestion, Health Summary
"""
import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from app.main import app
from app.core.database import get_db, Base
from app.core.security import get_password_hash

TEST_DB_URL = "sqlite+aiosqlite:///:memory:"

engine = create_async_engine(TEST_DB_URL, echo=False)
TestingSessionLocal = async_sessionmaker(engine, expire_on_commit=False)

async def override_get_db():
    async with TestingSessionLocal() as session:
        yield session

@pytest_asyncio.fixture(scope="module", autouse=True)
async def setup_db():
    app.dependency_overrides[get_db] = override_get_db
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    app.dependency_overrides.pop(get_db, None)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
    await engine.dispose()

@pytest_asyncio.fixture(scope="module")
async def client():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
        yield c

@pytest_asyncio.fixture(scope="module")
async def seeded_db():
    """Seed a tenant and a SUPER_ADMIN user for Phase 8 tests."""
    import uuid as uuid_module
    from app.models.tenant import Tenant
    from app.models.user import User, UserRole, Department

    user_uuid = str(uuid_module.uuid4())  # Must be valid UUID

    async with TestingSessionLocal() as db:
        tenant = Tenant(
            id="IU_P8",
            name="Integral University Phase 8",
            domain="phase8.iul.ac.in",
            is_active=True,
            config={}
        )
        db.add(tenant)
        await db.flush()

        dept = Department(id="IU_P8_CSE", tenant_id="IU_P8", name="CSE", code="CSE")
        db.add(dept)
        await db.flush()

        admin = User(
            id=user_uuid,
            tenant_id="IU_P8",
            email="p8admin@phase8.iul.ac.in",
            hashed_password=get_password_hash("Astra@2026"),
            full_name="Phase 8 Admin",
            role=UserRole.SUPER_ADMIN.value,
            is_active=True,
            user_metadata={}
        )
        db.add(admin)
        await db.commit()
    return True

@pytest_asyncio.fixture(scope="module")
async def admin_token(client: AsyncClient, seeded_db):
    """Obtain a JWT for the SUPER_ADMIN user."""
    resp = await client.post("/api/v1/auth/login", json={
        "email": "p8admin@phase8.iul.ac.in",
        "password": "Astra@2026",
        "tenant_id": "IU_P8"
    })
    assert resp.status_code == 200, resp.text
    return resp.json()["access_token"]

# ─────────────────────────────────────────────
# SSO Provider Tests
# ─────────────────────────────────────────────

class TestSSOProvider:
    sso_id: str = ""

    async def test_list_empty(self, client: AsyncClient, admin_token: str):
        resp = await client.get("/api/v1/enterprise/sso/providers", headers={"Authorization": f"Bearer {admin_token}"})
        assert resp.status_code == 200
        assert resp.json() == []

    async def test_create_oidc_provider(self, client: AsyncClient, admin_token: str):
        payload = {
            "name": "IU Azure AD OIDC",
            "protocol": "OIDC",
            "discovery_url": "https://login.microsoftonline.com/iu-tenant/.well-known/openid-configuration",
            "client_id": "astra-client-iu-001",
            "client_secret": "super-secret-value",
            "is_default": True,
            "allow_jit_provisioning": True,
            "enforce_mfa": False,
            "session_max_age_hours": 8,
        }
        resp = await client.post(
            "/api/v1/enterprise/sso/providers",
            json=payload,
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert resp.status_code == 201, resp.text
        data = resp.json()
        assert data["protocol"] == "OIDC"
        assert data["is_default"] is True
        assert data["status"] == "TESTING"
        assert "client_secret" not in data   # secret must NOT be returned
        TestSSOProvider.sso_id = data["id"]

    async def test_list_one_provider(self, client: AsyncClient, admin_token: str):
        resp = await client.get("/api/v1/enterprise/sso/providers", headers={"Authorization": f"Bearer {admin_token}"})
        assert resp.status_code == 200
        assert len(resp.json()) == 1

    async def test_get_provider(self, client: AsyncClient, admin_token: str):
        resp = await client.get(
            f"/api/v1/enterprise/sso/providers/{TestSSOProvider.sso_id}",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert resp.status_code == 200
        assert resp.json()["id"] == TestSSOProvider.sso_id

    async def test_test_provider_connectivity(self, client: AsyncClient, admin_token: str):
        resp = await client.post(
            f"/api/v1/enterprise/sso/providers/{TestSSOProvider.sso_id}/test",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert resp.status_code == 200
        result = resp.json()
        assert result["success"] is True
        assert result["endpoint_reachable"] is True
        assert result["latency_ms"] > 0

    async def test_provider_status_updated_to_active(self, client: AsyncClient, admin_token: str):
        resp = await client.get(
            f"/api/v1/enterprise/sso/providers/{TestSSOProvider.sso_id}",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert resp.json()["status"] == "ACTIVE"

    async def test_update_provider(self, client: AsyncClient, admin_token: str):
        resp = await client.patch(
            f"/api/v1/enterprise/sso/providers/{TestSSOProvider.sso_id}",
            json={"enforce_mfa": True, "session_max_age_hours": 4},
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert resp.status_code == 200
        data = resp.json()
        assert data["enforce_mfa"] is True
        assert data["session_max_age_hours"] == 4

    async def test_create_saml2_provider(self, client: AsyncClient, admin_token: str):
        payload = {
            "name": "IU SAML2 Federation",
            "protocol": "SAML2",
            "entity_id": "https://idp.iul.ac.in/saml2/idp",
            "sso_url": "https://idp.iul.ac.in/saml2/sso",
            "idp_certificate": "-----BEGIN CERTIFICATE-----\nMIIBxx...\n-----END CERTIFICATE-----",
            "is_default": False,
        }
        resp = await client.post(
            "/api/v1/enterprise/sso/providers",
            json=payload,
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert resp.status_code == 201
        assert resp.json()["protocol"] == "SAML2"

    async def test_initiate_sso_flow(self, client: AsyncClient, admin_token: str):
        resp = await client.get(
            f"/api/v1/enterprise/sso/initiate?provider_id={TestSSOProvider.sso_id}",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert resp.status_code == 200
        data = resp.json()
        assert "redirect_url" in data
        assert data["redirect_url"] is not None
        assert "client_id=astra-client-iu-001" in data["redirect_url"]

    async def test_delete_provider(self, client: AsyncClient, admin_token: str):
        # Get all providers
        resp = await client.get("/api/v1/enterprise/sso/providers", headers={"Authorization": f"Bearer {admin_token}"})
        providers = resp.json()
        # Delete the SAML2 one (not the default OIDC)
        saml_provider = next((p for p in providers if p["protocol"] == "SAML2"), None)
        assert saml_provider is not None
        del_resp = await client.delete(
            f"/api/v1/enterprise/sso/providers/{saml_provider['id']}",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert del_resp.status_code == 204


# ─────────────────────────────────────────────
# ERP Webhook Subscription Tests
# ─────────────────────────────────────────────

class TestWebhookSubscription:
    sub_id: str = ""
    webhook_url: str = ""

    async def test_list_empty_subscriptions(self, client: AsyncClient, admin_token: str):
        resp = await client.get("/api/v1/enterprise/webhooks/subscriptions", headers={"Authorization": f"Bearer {admin_token}"})
        assert resp.status_code == 200
        assert resp.json() == []

    async def test_create_subscription(self, client: AsyncClient, admin_token: str):
        payload = {
            "name": "Banner Student Enrollment Sync",
            "erp_system": "BANNER",
            "description": "Syncs student enrollment events from Banner SIS",
            "event_types": ["STUDENT_ENROLLMENT", "COURSE_REGISTRATION", "TIMETABLE_CHANGE"],
            "auto_trigger_broadcast": True,
            "auto_create_notice": True,
            "secret_token": "banner-hmac-secret-2026",
        }
        resp = await client.post(
            "/api/v1/enterprise/webhooks/subscriptions",
            json=payload,
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert resp.status_code == 201, resp.text
        data = resp.json()
        assert data["erp_system"] == "BANNER"
        assert "STUDENT_ENROLLMENT" in data["event_types"]
        assert data["is_active"] is True
        assert "webhook_url" in data
        assert "IU_P8" in data["webhook_url"]
        TestWebhookSubscription.sub_id = data["id"]
        TestWebhookSubscription.webhook_url = data["webhook_url"]

    async def test_list_subscriptions(self, client: AsyncClient, admin_token: str):
        resp = await client.get("/api/v1/enterprise/webhooks/subscriptions", headers={"Authorization": f"Bearer {admin_token}"})
        assert resp.status_code == 200
        assert len(resp.json()) == 1

    async def test_update_subscription(self, client: AsyncClient, admin_token: str):
        resp = await client.patch(
            f"/api/v1/enterprise/webhooks/subscriptions/{TestWebhookSubscription.sub_id}",
            json={"is_active": False},
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert resp.status_code == 200
        assert resp.json()["is_active"] is False

    async def test_reactivate_subscription(self, client: AsyncClient, admin_token: str):
        resp = await client.patch(
            f"/api/v1/enterprise/webhooks/subscriptions/{TestWebhookSubscription.sub_id}",
            json={"is_active": True},
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert resp.status_code == 200
        assert resp.json()["is_active"] is True


# ─────────────────────────────────────────────
# Inbound Webhook Ingestion Tests
# ─────────────────────────────────────────────

class TestInboundWebhook:

    async def test_student_enrollment_event(self, client: AsyncClient):
        """Test inbound student enrollment webhook (no auth — HMAC-only endpoint)."""
        payload = {
            "event_type": "STUDENT_ENROLLMENT",
            "source_system": "BANNER",
            "data": {
                "student_id": "STU_2026_0001",
                "name": "Rohan Verma",
                "department": "Computer Science",
                "semester": 1,
            }
        }
        resp = await client.post(
            f"/api/v1/enterprise/webhooks/inbound/IU_P8/{TestWebhookSubscription.sub_id}",
            json=payload
        )
        assert resp.status_code == 200
        data = resp.json()
        assert data["status"] == "DELIVERED"
        assert "BROADCAST_QUEUED" in data["actions_triggered"]

    async def test_timetable_change_event_auto_notice(self, client: AsyncClient, admin_token: str):
        """Test timetable change auto-creates a notice."""
        payload = {
            "event_type": "TIMETABLE_CHANGE",
            "source_system": "BANNER",
            "data": {
                "department": "Computer Science",
                "description": "CS301 lecture moved from 10 AM to 2 PM on 10th October",
                "effective_date": "2026-10-10",
            }
        }
        resp = await client.post(
            f"/api/v1/enterprise/webhooks/inbound/IU_P8/{TestWebhookSubscription.sub_id}",
            json=payload
        )
        assert resp.status_code == 200
        data = resp.json()
        assert data["status"] == "DELIVERED"
        assert "AUTO_NOTICE_CREATED" in data["actions_triggered"]

    async def test_exam_result_event(self, client: AsyncClient):
        payload = {
            "event_type": "EXAM_RESULT",
            "source_system": "BANNER",
            "data": {
                "student_id": "STU_2026_0001",
                "course": "CS301",
                "grade": "A",
                "score": 88.5,
            }
        }
        resp = await client.post(
            f"/api/v1/enterprise/webhooks/inbound/IU_P8/{TestWebhookSubscription.sub_id}",
            json=payload
        )
        assert resp.status_code == 200
        assert resp.json()["status"] == "DELIVERED"
        assert "EXAM_RESULT_LOGGED" in resp.json()["actions_triggered"]

    async def test_webhook_delivery_logs(self, client: AsyncClient, admin_token: str):
        """Delivery logs should record all 3 incoming events."""
        resp = await client.get(
            "/api/v1/enterprise/webhooks/logs",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert resp.status_code == 200
        logs = resp.json()
        assert len(logs) >= 3
        statuses = {log["status"] for log in logs}
        assert "DELIVERED" in statuses

    async def test_logs_filter_by_subscription(self, client: AsyncClient, admin_token: str):
        resp = await client.get(
            f"/api/v1/enterprise/webhooks/logs?sub_id={TestWebhookSubscription.sub_id}",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert resp.status_code == 200
        for log in resp.json():
            assert log["subscription_id"] == TestWebhookSubscription.sub_id


# ─────────────────────────────────────────────
# Enterprise Health Summary Tests
# ─────────────────────────────────────────────

class TestEnterpriseHealth:

    async def test_health_summary(self, client: AsyncClient, admin_token: str):
        resp = await client.get(
            "/api/v1/enterprise/health",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert resp.status_code == 200
        data = resp.json()
        assert data["tenant_id"] == "IU_P8"
        assert data["sso_providers"] >= 1
        assert data["active_sso_providers"] >= 1
        assert data["webhook_subscriptions"] >= 1
        assert data["active_webhook_subscriptions"] >= 1
        assert data["total_webhooks_received"] >= 3
        assert 0 <= data["integration_health_score"] <= 100

    async def test_health_score_non_zero(self, client: AsyncClient, admin_token: str):
        resp = await client.get(
            "/api/v1/enterprise/health",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        score = resp.json()["integration_health_score"]
        assert score > 0, f"Health score should be >0 when SSO + webhooks are active, got {score}"


# ─────────────────────────────────────────────
# Run markers
# ─────────────────────────────────────────────

pytestmark = pytest.mark.asyncio
