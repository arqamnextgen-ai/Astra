from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.core.config import settings
from app.core.database import Base, engine
from app.api.v1.router import api_router
from app.seeds.seed_data import seed_database

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Ensure database schema is created and seeded
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    # Automatically seed sample tenants and accounts if fresh
    try:
        await seed_database()
    except Exception as e:
        print(f"Seed note: {e}")
    yield
    # Shutdown
    await engine.dispose()

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="ASTRA — AI-Powered University Intelligence, Multi-Tenant SaaS & Communication Platform",
    version="1.0.0",
    lifespan=lifespan
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Root Health & Metadata
@app.get("/health", tags=["System"])
async def health_check():
    return {
        "status": "online",
        "service": "ASTRA Intelligence Layer",
        "platform": "ASTRA Institutional Intelligence",
        "deployment": "Campus Operational Node"
    }

# Mount v1 Router
app.include_router(api_router, prefix=settings.API_V1_STR)
