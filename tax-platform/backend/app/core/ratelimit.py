"""Simple in-memory per-user token bucket. Use as a dependency: Depends(rate_limit)."""
from __future__ import annotations

import time
from threading import Lock

from fastapi import Depends, HTTPException, Request, status

from app.core.config import settings
from app.core.security import optional_user


class TokenBucket:
    def __init__(self, per_min: int):
        self.rate = per_min / 60.0
        self.capacity = float(per_min)
        self._state: dict[str, tuple[float, float]] = {}
        self._lock = Lock()

    def allow(self, key: str, cost: float = 1.0) -> tuple[bool, float]:
        now = time.monotonic()
        with self._lock:
            tokens, last = self._state.get(key, (self.capacity, now))
            tokens = min(self.capacity, tokens + (now - last) * self.rate)
            if tokens >= cost:
                self._state[key] = (tokens - cost, now)
                return True, 0.0
            self._state[key] = (tokens, now)
            return False, (cost - tokens) / self.rate


bucket = TokenBucket(settings.RATE_LIMIT_PER_MIN)


async def rate_limit(request: Request, user=Depends(optional_user)) -> None:
    key = f"u:{user.id}" if user else f"ip:{request.client.host if request.client else 'anon'}"
    ok, retry = bucket.allow(key)
    if not ok:
        raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, "Rate limit exceeded",
                            headers={"Retry-After": str(int(retry) + 1)})
