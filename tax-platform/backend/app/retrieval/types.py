from __future__ import annotations

import uuid
from dataclasses import dataclass, field
from datetime import date
from typing import Any


@dataclass
class SearchFilters:
    doc_types: list[str] | None = None
    authority_levels: list[str] | None = None
    statuses: list[str] | None = None
    sources: list[str] | None = None
    date_from: date | None = None
    date_to: date | None = None
    as_at: date | None = None  # pick the version valid at this date
    include_private: bool = True  # private rulings are returned (flagged as non-precedential)


@dataclass
class Candidate:
    chunk_id: uuid.UUID
    document_id: uuid.UUID
    version_id: uuid.UUID
    ord: int
    anchor: str | None
    heading_path: str | None
    text: str
    title: str
    doc_type: str
    citation: str | None
    court: str | None
    authority_level: str
    status: str
    url: str | None
    published_at: date | None
    effective_from: date | None
    effective_to: date | None
    source_id: str
    legislative_refs: list[str] = field(default_factory=list)
    channels: dict[str, int] = field(default_factory=dict)  # channel -> rank (1-based)
    channel_scores: dict[str, float] = field(default_factory=dict)
    rrf: float = 0.0
    rerank: float | None = None
    score: float = 0.0
    flags: list[str] = field(default_factory=list)
    matched_refs: list[str] = field(default_factory=list)
    via: str | None = None  # e.g. "interprets s 8-1" for cross-reference expansion

    @property
    def group(self) -> str:
        return authority_group(self.authority_level, self.doc_type)

    def to_source(self, sid: str) -> dict[str, Any]:
        return {
            "id": sid,
            "chunk_id": str(self.chunk_id),
            "document_id": str(self.document_id),
            "title": self.title,
            "citation": self.citation,
            "doc_type": self.doc_type,
            "authority_level": self.authority_level,
            "status": self.status,
            "court": self.court,
            "published_at": self.published_at.isoformat() if self.published_at else None,
            "url": self.url,
            "anchor": self.anchor,
            "heading_path": self.heading_path,
            "passage": self.text,
            "score": round(float(self.score), 4),
            "flags": list(self.flags),
            "via": self.via,
            "source_id": self.source_id,
            "effective_from": self.effective_from.isoformat() if self.effective_from else None,
            "effective_to": self.effective_to.isoformat() if self.effective_to else None,
        }


def authority_group(authority_level: str, doc_type: str | None = None) -> str:
    """legislation | ato | case | other"""
    if authority_level == "legislation" or doc_type in ("act", "instrument", "explanatory_memorandum"):
        return "legislation"
    if authority_level in ("binding_judicial", "persuasive_judicial") or doc_type in ("case", "tribunal"):
        return "case"
    if authority_level in ("ato_public_ruling", "ato_non_binding", "private_ruling") or doc_type in (
        "tr", "td", "pcg", "lcr", "pr", "cr", "pbr", "epa", "ta", "atoid", "ps_la", "ato_guidance",
    ):
        return "ato"
    return "other"


AUTHORITY_WEIGHT = {
    "legislation": 1.0,
    "binding_judicial": 0.95,
    "ato_public_ruling": 0.8,
    "persuasive_judicial": 0.7,
    "ato_non_binding": 0.55,
    "private_ruling": 0.35,
    "commentary": 0.3,
}
STATUS_PENALTY = {"withdrawn": 0.55, "superseded": 0.6, "repealed": 0.5, "historical": 0.8}
