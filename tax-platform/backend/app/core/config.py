"""Application settings (pydantic-settings). All values can be overridden via env or .env."""
from __future__ import annotations

from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=(".env", "../.env"), extra="ignore")

    ENV: str = "dev"
    DATABASE_URL: str = "postgresql://vert:vert@localhost:5432/vert_tax"

    # Object store: local filesystem by default; S3-compatible settings reserved.
    OBJECT_STORE_DIR: str = str(BACKEND_DIR / "data" / "objects")
    OBJECT_STORE_BACKEND: str = "local"  # local | s3
    S3_BUCKET: str | None = None
    S3_ENDPOINT_URL: str | None = None

    LLM_PROVIDER: str = "none"  # openai | anthropic | none
    OPENAI_API_KEY: str | None = None
    ANTHROPIC_API_KEY: str | None = None
    REASONING_MODEL: str = "claude-sonnet-4-5"
    EMBEDDING_MODEL: str = "BAAI/bge-small-en-v1.5"
    EMBEDDING_DIM: int = 384
    EMBED_BATCH_SIZE: int = 64

    SECRET_KEY: str = "dev-insecure-change-me"
    SESSION_COOKIE: str = "vert_session"
    SESSION_MAX_AGE: int = 60 * 60 * 24 * 7
    ADMIN_EMAIL: str = "admin@vert.local"
    ADMIN_PASSWORD: str = "change-me"
    DEFAULT_TENANT: str = "Vert"
    RATE_LIMIT_PER_MIN: int = 30
    CORS_ORIGINS: str = "http://localhost:3000"

    # Ingestion
    HTTP_USER_AGENT: str = "VertTaxResearchBot/0.1 (+research use; contact via site operator)"
    HTTP_MIN_INTERVAL_S: float = 1.0
    ATO_IMPORT_DIR: str = str(BACKEND_DIR / "data" / "ato_import")
    OALC_DEFAULT_LIMIT: int = 2000
    WORKER_POLL_SECONDS: int = 10

    @property
    def ASYNC_DATABASE_URL(self) -> str:
        url = self.DATABASE_URL
        for p in ("postgresql+psycopg://", "postgresql+asyncpg://", "postgres://", "postgresql://"):
            if url.startswith(p):
                return "postgresql+asyncpg://" + url[len(p):]
        return url

    @property
    def SYNC_DATABASE_URL(self) -> str:
        url = self.DATABASE_URL
        for p in ("postgresql+asyncpg://", "postgresql+psycopg://", "postgres://", "postgresql://"):
            if url.startswith(p):
                return "postgresql+psycopg://" + url[len(p):]
        return url

    @property
    def has_llm_key(self) -> bool:
        return bool(
            (self.LLM_PROVIDER == "openai" and self.OPENAI_API_KEY)
            or (self.LLM_PROVIDER == "anthropic" and self.ANTHROPIC_API_KEY)
        )


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
