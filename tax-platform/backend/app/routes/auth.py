from __future__ import annotations

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.audit import audit
from app.core.db import get_db
from app.core.ratelimit import bucket
from app.core.security import (
    clear_session_cookie, current_user, generate_api_key, set_session_cookie, verify_password,
)
from app.models import ApiKey, User

router = APIRouter(prefix="/api/auth", tags=["auth"])


class LoginIn(BaseModel):
    email: str
    password: str


def user_out(u: User) -> dict:
    return {"id": str(u.id), "email": u.email, "role": u.role, "tenant_id": str(u.tenant_id)}


@router.post("/login")
async def login(body: LoginIn, request: Request, response: Response, db: AsyncSession = Depends(get_db)):
    ip = request.client.host if request.client else "anon"
    ok, _ = bucket.allow(f"login:{ip}")
    if not ok:
        raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, "Too many login attempts")
    user = (await db.execute(select(User).where(User.email == body.email.strip().lower()))).scalar_one_or_none()
    if user is None or not user.is_active or not verify_password(user.password_hash, body.password):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid email or password")
    user.last_login_at = datetime.now(timezone.utc)
    await audit(db, "auth.login", user=user, meta={"ip": ip})
    set_session_cookie(response, user.id)
    return {"user": user_out(user)}


@router.post("/logout")
async def logout(response: Response):
    clear_session_cookie(response)
    return {"ok": True}


@router.get("/me")
async def me(user: User = Depends(current_user)):
    return user_out(user)


class ApiKeyIn(BaseModel):
    name: str | None = None


@router.post("/api-keys")
async def create_api_key(body: ApiKeyIn, user: User = Depends(current_user), db: AsyncSession = Depends(get_db)):
    full, prefix, h = generate_api_key()
    row = ApiKey(tenant_id=user.tenant_id, user_id=user.id, name=body.name, prefix=prefix, key_hash=h)
    db.add(row)
    await audit(db, "auth.api_key.create", user=user, target=prefix)
    return {"id": str(row.id), "key": full, "prefix": prefix, "name": body.name}
