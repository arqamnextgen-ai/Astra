# ASTRA — Academic System Telemetry & Routing Architecture

> **One University. One Intelligent Layer.**
> An AI-powered university intelligence, multi-tenant SaaS, and omnichannel institutional communication platform built with **FastAPI** and **Next.js 14**.

---

## Overview

**ASTRA** unifies campus notices, multi-agent AI reasoning, multimodal RAG knowledge bases, examination vault security, student grievance workflows, smart omnichannel broadcasting, and enterprise ERP/SSO integrations into a single multi-tenant institutional operating system.

Each university tenant operates in strict data isolation with fine-grained Role-Based Access Control (RBAC) spanning 14 institutional roles — from `STUDENT` and `FACULTY` up to `COE`, `REGISTRAR`, `DEAN`, `VICE_CHANCELLOR`, `CHANCELLOR`, and `SUPER_ADMIN`.

---

## Key Capabilities & Modules

### 1. Executive & Leadership
- **Macro Governance Cockpit**: Executive telemetry and university-wide operational oversight for Chancellors, Vice Chancellors, and Registrars.
- **COE Exam Vault & Forensic Watermarking**: Secure question paper uploads with SHA-256 digital signatures, dynamic user/role forensic watermarks, COE-exclusive moderation locks, immutable marks freeze controls, and zero student access.
- **Anti-Ragging & Whistleblower Portal**: Confidential reporting workflow routed to DSW, Proctor, and senior leadership.
- **Registrar Bulk CSV Desk & CLI**: High-throughput batch ingestion for 15,000+ students, faculty, and leadership records into isolated university tenants (`backend/scripts/bulk_import_cli.py`).
- **SmartBroadcast Studio**: 3W (`WHO`, `WHERE`, `WHEN`) audience targeting, AI-assisted email composition, rate-limited batch dispatch, and multi-channel delivery (`SMTP`, `Google Workspace`, `Microsoft Graph`, `Resend`, `SendGrid`, `WhatsApp Business Cloud API`, and `Sandbox` mode).

### 2. Campus Intelligence & Multi-Agent AI
- **Multi-Agent Supervisor (`CampusSupervisorAgent`)**: Classifies query intent, enforces RBAC via `PermissionBroker`, and routes requests to specialized sub-agents with full tool execution audit trails:
  - `AcademicAgent` — academic ordinances, regulations, credits, and attendance policies
  - `NoticeAgent` — real-time circulars, deadlines, events, and placement drives
  - `StudentAgent` — personal enrollment, batch, and semester records
  - `ComplaintAgent` — campus grievances and maintenance ticket status
  - `BroadcastAgent` — campaign telemetry, delivery rates, and reach analytics
- **OpenAI-Compatible LLM Provider**: Asynchronous adapter supporting OpenAI, Azure OpenAI, OpenRouter, Groq, Together, and local vLLM/Ollama endpoints, with grounded reasoning fallback.
- **Batch Document Ingestion & RAG**: Multimodal document parsing, chunking, and retrieval-augmented generation scoped per tenant and access level.
- **Campus Knowledge Graph (Graph RAG)**: Interactive knowledge graph modeling institutional entities, programmes, courses, and relationships.
- **Voice AI & Audio Studio**: Multimodal voice interaction interface for campus queries.

### 3. Spatial, Welfare & Campus Life
- **Student Grievance Desk**: SLA-driven complaint tracking, priority triage, and resolution comments.
- **Campus Events & Calendar**: Event discovery, registration, QR/check-in workflow, and certificate modals.
- **3D Campus Digital Twin**: Interactive spatial campus visualization.
- **Campus Notice Feed**: Categorized, urgency-tagged institutional circulars with conflict and duplicate detection.

### 4. Career, Governance & Enterprise Integration
- **Institutional KPIs & NAAC Accreditation Copilot**: Operational analytics and automated NAAC compliance reporting.
- **Enterprise SSO & ERP Integration**: Tenant-scoped SSO identity provider configuration (`SAML2`, `OIDC`, `LDAP`), outbound/inbound ERP webhook subscriptions, delivery logs, and API gateway metrics.
- **Placement Hub & Parent Outreach Portal**: Corporate recruitment tracking and parent communication workflows.
- **Multi-Tenant Security & Isolation**: Strict tenant scoping (`tenant_id`) across models, API dependencies, and seeded demo institutions (`IU001` — Integral University, `LU001` — University of Lucknow).

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend** | Python, FastAPI, Uvicorn, Pydantic v2 (`pydantic-settings`), SQLAlchemy 2.0 (Async), `aiosqlite`, `asyncpg` |
| **Auth & Security** | PyJWT (`pyjwt[crypto]`), Argon2 (`argon2-cffi`), RBAC `PermissionBroker`, SHA-256 Exam Paper Signatures |
| **AI & Integration** | Multi-Agent Supervisor, Custom RAG Pipeline, Graph RAG, `httpx` OpenAI-Compatible LLM & Email/WhatsApp Adapters |
| **Frontend** | Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Framer Motion, Lucide Icons |
| **Testing** | `pytest`, `pytest-asyncio`, `httpx` |

---

## Project Structure

```text
ASTRA/
├── backend/
│   ├── app/
│   │   ├── ai/
│   │   │   ├── agents/          # Supervisor + Academic, Notice, Student, Complaint, Broadcast agents
│   │   │   ├── graph/           # Knowledge graph client
│   │   │   ├── llm/             # OpenAI-compatible provider & grounded reasoner
│   │   │   ├── rag/             # Document parser, chunker, embedder
│   │   │   └── tools/           # DB tools & RBAC PermissionBroker
│   │   ├── api/
│   │   │   ├── deps.py          # Auth & role dependencies
│   │   │   └── v1/              # Modular REST API routers
│   │   ├── core/                # Config, async database, JWT/Argon2 security
│   │   ├── models/              # Multi-tenant SQLAlchemy models
│   │   ├── schemas/             # Pydantic request/response schemas
│   │   ├── seeds/               # Multi-tenant seed data
│   │   ├── services/            # Business logic, broadcast worker, watermark, SSO/ERP, email/WhatsApp
│   │   └── main.py              # FastAPI application entrypoint & lifespan seeding
│   ├── scripts/
│   │   └── bulk_import_cli.py   # High-performance CSV bulk importer (15k+ users)
│   ├── tests/                   # Async pytest suites (isolation, RAG, agents, broadcasts, enterprise)
│   ├── .env.example             # Environment template
│   └── requirements.txt
├── frontend/
│   ├── public/                  # Static media assets
│   ├── src/
│   │   ├── app/                 # Next.js App Router pages & global styles
│   │   ├── components/          # Dashboard modules, modals, and animated landing page
│   │   ├── lib/api.ts           # Authenticated API client
│   │   └── types/               # Shared TypeScript interfaces
│   ├── package.json
│   └── tailwind.config.ts
├── .gitignore
└── README.md
```

---

## API Overview

Base prefix: `/api/v1` (plus `GET /health` at root)

| Router Prefix | Description |
| :--- | :--- |
| `/api/v1/auth` | JWT login, token refresh, and session identity |
| `/api/v1/tenants` | Multi-tenant university configuration |
| `/api/v1/notices` | Categorized institutional notices and circulars |
| `/api/v1/broadcasts` | 3W audience resolution, AI email composer, broadcast preview & execution |
| `/api/v1/complaints` | Student grievance submission, triage, and SLA tracking |
| `/api/v1/events` | Campus events, registrations, check-ins, and certificates |
| `/api/v1/graph` | Campus Knowledge Graph & Graph RAG queries |
| `/api/v1/conflicts` | Notice/schedule conflict and duplicate detection |
| `/api/v1/analytics` | Institutional KPIs and decision intelligence |
| `/api/v1/rag` | Multi-agent supervisor intelligence query endpoint |
| `/api/v1/documents` | Multimodal document ingestion and knowledge base management |
| `/api/v1/enterprise` | SSO Identity Providers (`SAML2`/`OIDC`/`LDAP`), ERP webhooks, API gateway stats |
| `/api/v1/exams` | COE Exam Vault upload, forensic watermarking, moderation lock, and marks freeze |

---

## Getting Started

### Prerequisites
- **Python 3.10+**
- **Node.js 18+** & **npm**

### 1. Backend Setup

```bash
cd backend
python -m venv venv

# Windows PowerShell
.\venv\Scripts\Activate.ps1
# macOS / Linux
# source venv/bin/activate

pip install -r requirements.txt
```

Create your local environment file from the template:

```bash
cp .env.example .env
```

Start the FastAPI server (automatically initializes the database schema and seeds demo multi-tenant data on startup):

```bash
uvicorn app.main:app --reload --port 8000
```

The API will be available at `http://127.0.0.1:8000` (Swagger docs at `http://127.0.0.1:8000/docs`).

### 2. Frontend Setup

Open a new terminal in `frontend/`:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000` in your browser. By default, the frontend connects to `http://127.0.0.1:8000/api/v1` (configurable via `NEXT_PUBLIC_API_URL`).

---

## Bulk Import CLI

Import large cohorts of students, faculty, or leadership records from CSV into a specific tenant:

```bash
cd backend
python scripts/bulk_import_cli.py --file students.csv --type STUDENTS --tenant IU001
python scripts/bulk_import_cli.py --file faculty.csv --type FACULTY --tenant IU001
python scripts/bulk_import_cli.py --file leadership.csv --type LEADERSHIP --tenant IU001
```

---

## Running Tests

Run the backend test suite from the `backend/` directory:

```bash
cd backend
pytest
```

Test suites cover multi-tenant isolation, multi-agent routing, multimodal RAG, knowledge graph, smart broadcasts, email automation & audience segmentation, conflict detection & analytics, events & daily brief, student lifecycle, and Phase 8 enterprise integrations.

---

## Configuration Reference

See [`backend/.env.example`](backend/.env.example) for all supported settings:
- **Core & Database**: `PROJECT_NAME`, `SECRET_KEY`, `DATABASE_URL`, `SUPER_ADMIN_EMAIL`, `SUPER_ADMIN_PASSWORD`
- **LLM Synthesis**: `OPENAI_API_KEY`, `OPENAI_BASE_URL`, `OPENAI_MODEL`
- **Email Providers**: `EMAIL_PROVIDER` (`smtp`, `google_workspace`, `microsoft_graph`, `resend`, `sendgrid`, `sandbox`) + provider credentials and queue rate limits
- **WhatsApp Business Cloud API**: `WHATSAPP_API_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_BUSINESS_ACCOUNT_ID`
