"""Auth: argon2 password hashing, signed session cookies, API keys, role checks.

Usage in routes:
    user: User = Depends(current_user)
    admin: User = Depends(require_role("admin"))
"""
from __future__ import annotations

import secrets
import uuid
from datetime import datetime, timezone

from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError, VerifyMismatchError
from fastapi import Depends, HTTPException, Request, Response, status
from itsdangerous import BadSignature, SignatureExpired, URLSafeTimedSerializer
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.db import get_db
from app.models import ApiKey, User

_ph = PasswordHasher()
_serializer = URLSafeTimedSerializer(settings.SECRET_KEY, salt="vert-session")
API_KEY_PREFIX = "vtk_"


def hash_password(pw: str) -> str:
    return _ph.hash(pw)


def verify_password(hashed: str, pw: str) -> bool:
    try:
        return _ph.verify(hashed, pw)
    except (VerifyMismatchError, VerificationError, InvalidHashError):
        return False


def make_session_token(user_id: uuid.UUID) -> str:
    return _serializer.dumps({"uid": str(user_id)})


def read_session_token(token: str) -> uuid.UUID | None:
    try:
        data = _serializer.loads(token, max_age=settings.SESSION_MAX_AGE)
        return uuid.UUID(data["uid"])
    except (BadSignature, SignatureExpired, KeyError, ValueError):
        return None


def set_session_cookie(response: Response, user_id: uuid.UUID) -> None:
    response.set_cookie(
        settings.SESSION_COOKIE, make_session_token(user_id), max_age=settings.SESSION_MAX_AGE,
        httponly=True, samesite="lax", secure=settings.ENV != "dev", path="/",
    )


def clear_session_cookie(response: Response) -> None:
    response.delete_cookie(settings.SESSION_COOKIE, path="/")


def generate_api_key() -> tuple[str, str, str]:
    """Return (full_key, prefix, argon2_hash). Show full_key once; store prefix + hash."""
    full = API_KEY_PREFIX + secrets.token_urlsafe(32)
    prefix = full[: len(API_KEY_PREFIX) + 8]
    return full, prefix, _ph.hash(full)


async def _user_from_api_key(db: AsyncSession, key: str) -> User | None:
    if not key.startswith(API_KEY_PREFIX):
        return None
    prefix = key[: len(API_KEY_PREFIX) + 8]
    rows = (await db.execute(select(ApiKey).where(ApiKey.prefix == prefix, ApiKey.revoked.is_(False)))).scalars().all()
    for row in rows:
        if verify_password(row.key_hash, key):
            row.last_used_at = datetime.now(timezone.utc)
            await db.commit()
            return await db.get(User, row.user_id)
    return None


async def optional_user(request: Request, db: AsyncSession = Depends(get_db)) -> User | None:
    auth = request.headers.get("authorization", "")
    user: User | None = None
    if auth.lower().startswith("bearer "):
        user = await _user_from_api_key(db, auth[7:].strip())
    else:
        token = request.cookies.get(settings.SESSION_COOKIE)
        if token:
            uid = read_session_token(token)
            if uid:
                user = await db.get(User, uid)
    if user is not None and not user.is_active:
        return None
    if user is not None:
        request.state.user = user
    return user


async def current_user(user: User | None = Depends(optional_user)) -> User:
    if user is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Not authenticated")
    return user


ROLE_RANK = {"viewer": 0, "member": 1, "admin": 2}


def require_role(role: str):
    async def dep(user: User = Depends(current_user)) -> User:
        if ROLE_RANK.get(user.role, -1) < ROLE_RANK[role]:
            raise HTTPException(status.HTTP_403_FORBIDDEN, f"Requires role {role}")
        return user
    return dep


def tenant_scope(stmt, model, user: User):
    """Restrict a select() to the user's tenant: `stmt = tenant_scope(select(Conversation), Conversation, user)`."""
    return stmt.where(model.tenant_id == user.tenant_id)
