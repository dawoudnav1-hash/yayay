"""Connector interface and data classes shared by all source connectors."""
from __future__ import annotations

import hashlib
import logging
import threading
import time
import urllib.robotparser
from dataclasses import dataclass, field
from datetime import date, datetime, timezone
from typing import Any, ClassVar, Iterable
from urllib.parse import urlparse

import httpx

from app.core.config import settings

log = logging.getLogger(__name__)


class SourceBlocked(Exception):
    """The source refuses automated access (HTTP 403/401, robots.txt disallow, unreachable).
    The pipeline marks the job `failed` with this message."""


@dataclass
class ItemRef:
    external_id: str
    url: str | None = None
    meta: dict[str, Any] = field(default_factory=dict)


@dataclass
class RawDoc:
    content: bytes
    mime: str
    url: str | None
    fetched_at: datetime
    meta: dict[str, Any] = field(default_factory=dict)

    @property
    def sha256(self) -> str:
        return hashlib.sha256(self.content).hexdigest()


@dataclass
class Section:
    anchor: str | None
    heading_path: str | None
    text: str


@dataclass
class RelationRef:
    rel_type: str
    to_ref: str
    confidence: float = 0.6


@dataclass
class ParsedDoc:
    title: str
    doc_type: str
    authority_level: str
    citation: str | None = None
    status: str = "unknown"
    court: str | None = None
    url: str | None = None
    published_at: date | None = None
    updated_at_source: date | None = None
    effective_from: date | None = None
    effective_to: date | None = None
    topics: list[str] = field(default_factory=list)
    legislative_refs: list[str] = field(default_factory=list)
    sections: list[Section] = field(default_factory=list)
    relations: list[RelationRef] = field(default_factory=list)
    # versioning: one ParsedDoc may represent one version of a document
    version_label: str | None = None
    valid_from: date | None = None
    valid_to: date | None = None
    external_id: str | None = None  # override document identity (e.g. FRL title id for a compilation)

    @property
    def full_text(self) -> str:
        return "\n\n".join(s.text for s in self.sections if s.text)


class PoliteClient:
    """httpx wrapper: generic UA, per-host throttle, robots.txt check, 403 -> SourceBlocked."""

    _locks: ClassVar[dict[str, threading.Lock]] = {}
    _last: ClassVar[dict[str, float]] = {}
    _robots: ClassVar[dict[str, urllib.robotparser.RobotFileParser | None]] = {}

    def __init__(self, min_interval: float | None = None, timeout: float = 60.0, check_robots: bool = True):
        self.min_interval = settings.HTTP_MIN_INTERVAL_S if min_interval is None else min_interval
        self.check_robots = check_robots
        self.client = httpx.Client(
            headers={"User-Agent": settings.HTTP_USER_AGENT}, timeout=timeout, follow_redirects=True,
        )

    def _throttle(self, host: str) -> None:
        lock = self._locks.setdefault(host, threading.Lock())
        with lock:
            wait = self._last.get(host, 0) + self.min_interval - time.monotonic()
            if wait > 0:
                time.sleep(wait)
            self._last[host] = time.monotonic()

    def robots_allowed(self, url: str) -> bool:
        p = urlparse(url)
        base = f"{p.scheme}://{p.netloc}"
        if base not in self._robots:
            rp = urllib.robotparser.RobotFileParser()
            try:
                r = self.client.get(base + "/robots.txt", timeout=20)
                if r.status_code == 200:
                    rp.parse(r.text.splitlines())
                    self._robots[base] = rp
                else:
                    self._robots[base] = None  # no robots / blocked -> decide on actual request
            except httpx.HTTPError:
                self._robots[base] = None
        rp = self._robots[base]
        return True if rp is None else rp.can_fetch(settings.HTTP_USER_AGENT, url)

    def get(self, url: str, **kw) -> httpx.Response:
        host = urlparse(url).netloc
        if self.check_robots and not self.robots_allowed(url):
            raise SourceBlocked(f"robots.txt disallows {url}")
        last_exc: Exception | None = None
        for attempt in range(4):
            self._throttle(host)
            try:
                r = self.client.get(url, **kw)
            except (httpx.ConnectTimeout, httpx.ConnectError) as e:
                last_exc = e
                if attempt >= 1:
                    raise SourceBlocked(f"{host} unreachable from this network ({type(e).__name__})") from e
                continue
            except httpx.HTTPError as e:
                last_exc = e
                time.sleep(2 ** attempt)
                continue
            if r.status_code in (401, 403):
                raise SourceBlocked(f"{host} returned HTTP {r.status_code} for {url}")
            if r.status_code == 429 or r.status_code >= 500:
                time.sleep(min(30, 2 ** (attempt + 1)))
                last_exc = httpx.HTTPStatusError(f"HTTP {r.status_code}", request=r.request, response=r)
                continue
            r.raise_for_status()
            return r
        raise last_exc or RuntimeError("request failed")

    def close(self) -> None:
        self.client.close()


class Connector:
    """Base class. Subclass, set class attributes, implement discover/fetch/parse, decorate with @register."""

    id: ClassVar[str]
    name: ClassVar[str]
    org: ClassVar[str] = ""
    base_url: ClassVar[str] = ""
    kind: ClassVar[str] = "legislation"
    licence: ClassVar[str] = ""
    access_method: ClassVar[str] = ""
    schedule_cron: ClassVar[str | None] = None
    enabled: ClassVar[bool] = True
    default_config: ClassVar[dict[str, Any]] = {}

    def __init__(self, config: dict[str, Any] | None = None):
        self.config = {**self.default_config, **(config or {})}
        self._http: PoliteClient | None = None

    @property
    def http(self) -> PoliteClient:
        if self._http is None:
            self._http = PoliteClient()
        return self._http

    def preflight(self) -> None:
        """Raise SourceBlocked if the source cannot be reached. Default: no-op."""

    def discover(self, since: datetime | None = None, limit: int | None = None) -> Iterable[ItemRef]:
        raise NotImplementedError

    def fetch(self, ref: ItemRef) -> RawDoc:
        raise NotImplementedError

    def parse(self, raw: RawDoc, ref: ItemRef) -> ParsedDoc | list[ParsedDoc] | None:
        """Return a ParsedDoc, or a list (e.g. several versions of one doc, oldest first), or None to skip."""
        raise NotImplementedError

    def close(self) -> None:
        if self._http:
            self._http.close()


def now_utc() -> datetime:
    return datetime.now(timezone.utc)
