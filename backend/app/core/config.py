from typing import List, Optional
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import AnyHttpUrl, field_validator

class Settings(BaseSettings):
    PROJECT_NAME: str = "ASTRA"
    API_V1_STR: str = "/api/v1"
    SECRET_KEY: str = "astra_super_secret_production_key_change_in_env_32_bytes_min"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 1 day for dev/eval
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # Database
    DATABASE_URL: str = "sqlite+aiosqlite:///./astra.db"
    POSTGRES_SERVER: Optional[str] = None
    POSTGRES_USER: Optional[str] = None
    POSTGRES_PASSWORD: Optional[str] = None
    POSTGRES_DB: Optional[str] = None

    # CORS
    BACKEND_CORS_ORIGINS: List[str] = ["http://localhost:3000", "http://localhost:3001", "http://127.0.0.1:3000"]

    # Security
    SUPER_ADMIN_EMAIL: str = "admin@astra.internal"
    SUPER_ADMIN_PASSWORD: str = "AstraAdmin@2026"

    # LLM Provider Configuration
    OPENAI_API_KEY: Optional[str] = None
    OPENAI_BASE_URL: Optional[str] = "https://api.openai.com/v1"
    OPENAI_MODEL: str = "gpt-4o-mini"

    # Email Service Configuration & Provider Abstraction
    EMAIL_PROVIDER: str = "smtp"  # smtp, google_workspace, microsoft_graph, resend, sendgrid, sandbox
    SMTP_HOST: Optional[str] = None
    SMTP_PORT: int = 587
    SMTP_USER: Optional[str] = None
    SMTP_PASSWORD: Optional[str] = None
    SMTP_FROM_EMAIL: str = "announcements@campus.edu"
    SMTP_USE_TLS: bool = True

    # Cloud & Transactional Email Providers (authorized integrations)
    GOOGLE_WORKSPACE_ACCESS_TOKEN: Optional[str] = None
    MICROSOFT_GRAPH_ACCESS_TOKEN: Optional[str] = None
    RESEND_API_KEY: Optional[str] = None
    SENDGRID_API_KEY: Optional[str] = None

    # Delivery & Queue Controls
    EMAIL_RATE_LIMIT_PER_MINUTE: int = 60
    EMAIL_BATCH_SIZE: int = 25
    EMAIL_MAX_RETRIES: int = 3
    TEST_EMAIL_RATE_LIMIT_MINUTES: int = 1

    # WhatsApp Business API Configuration
    WHATSAPP_API_TOKEN: Optional[str] = None
    WHATSAPP_PHONE_NUMBER_ID: Optional[str] = None
    WHATSAPP_BUSINESS_ACCOUNT_ID: Optional[str] = None

    model_config = SettingsConfigDict(env_file=".env", case_sensitive=True, extra="ignore")

settings = Settings()
