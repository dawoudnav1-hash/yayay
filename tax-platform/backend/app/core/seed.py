"""Startup seeding: default tenant + admin user, and source registry rows."""
from __future__ import annotations

import logging

from sqlalchemy import select

from app.core.config import settings
from app.core.db import AsyncSessionLocal
from app.core.security import hash_password
from app.models import Tenant, User

log = logging.getLogger(__name__)


async def seed_admin() -> None:
    async with AsyncSessionLocal() as db:
        tenant = (await db.execute(select(Tenant).where(Tenant.name == settings.DEFAULT_TENANT))).scalar_one_or_none()
        if tenant is None:
            tenant = Tenant(name=settings.DEFAULT_TENANT)
            db.add(tenant)
            await db.flush()
        email = settings.ADMIN_EMAIL.lower()
        user = (await db.execute(select(User).where(User.email == email))).scalar_one_or_none()
        if user is None:
            db.add(User(tenant_id=tenant.id, email=email, password_hash=hash_password(settings.ADMIN_PASSWORD), role="admin"))
            log.info("Seeded admin user %s", email)
        await db.commit()


def seed_sources() -> None:
    from app.sources.registry import sync_sources_table
    sync_sources_table()
