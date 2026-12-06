"""FastAPI application entrypoint.

Research builder: add your routers inside `include_routers()` only.
"""
from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.core.config import settings
from app.core.db import AsyncSessionLocal

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
log = logging.getLogger("app")


@asynccontextmanager
async def lifespan(app: FastAPI):
    from app.core.seed import seed_admin, seed_sources
    try:
        await seed_admin()
        seed_sources()
    except Exception:  # pragma: no cover - don't block startup if DB is mid-migration
        log.exception("Startup seeding failed")
    yield


app = FastAPI(title="Vert Tax Research API", version="0.1.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in settings.CORS_ORIGINS.split(",") if o.strip()],
    allow_credentials=True, allow_methods=["*"], allow_headers=["*"],
)


@app.get("/api/health")
async def health():
    db_ok = False
    try:
        async with AsyncSessionLocal() as s:
            await s.execute(text("select 1"))
            db_ok = True
    except Exception:
        pass
    return {"status": "ok" if db_ok else "degraded", "db": db_ok}


def include_routers(app: FastAPI) -> None:
    # --- ingestion builder routers ---
    from app.routes import admin, auth, documents
    app.include_router(auth.router)
    app.include_router(admin.router)
    app.include_router(documents.router)
    # --- research builder routers (add below) ---
    try:
        from app.api import routers as research_routers  # type: ignore
        for r in getattr(research_routers, "ROUTERS", []):
            app.include_router(r)
    except ImportError:
        pass


include_routers(app)
