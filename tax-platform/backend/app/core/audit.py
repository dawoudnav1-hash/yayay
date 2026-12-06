"""Audit logging helpers (async for API, sync for workers)."""
from __future__ import annotations

import uuid
from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import Session

from app.models import AuditLog


async def audit(db: AsyncSession, action: str, *, user=None, tenant_id: uuid.UUID | None = None,
                target: str | None = None, meta: dict[str, Any] | None = None, commit: bool = True) -> None:
    db.add(AuditLog(
        tenant_id=tenant_id or (user.tenant_id if user is not None else None),
        user_id=user.id if user is not None else None, action=action, target=target, meta=meta or {},
    ))
    if commit:
        await db.commit()


def audit_sync(db: Session, action: str, *, target: str | None = None, meta: dict[str, Any] | None = None) -> None:
    db.add(AuditLog(action=action, target=target, meta=meta or {}))
