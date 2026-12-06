from __future__ import annotations

import uuid
from datetime import datetime
from typing import Any

from sqlalchemy import DateTime, ForeignKey, Index, String, Text
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base, created_at_col, enum_check, uuid_pk
from app.models.enums import ITEM_STATUSES, JOB_KINDS, JOB_STATUSES


class IngestJob(Base):
    __tablename__ = "ingest_jobs"
    __table_args__ = (
        enum_check("kind", JOB_KINDS),
        enum_check("status", JOB_STATUSES),
        Index("ix_ingest_jobs_status", "status"),
        Index("ix_ingest_jobs_source", "source_id"),
    )

    id: Mapped[uuid.UUID] = uuid_pk()
    source_id: Mapped[str] = mapped_column(String(64), ForeignKey("sources.id"), nullable=False)
    kind: Mapped[str] = mapped_column(String(16), nullable=False, default="incremental")
    status: Mapped[str] = mapped_column(String(16), nullable=False, default="queued")
    params: Mapped[dict[str, Any]] = mapped_column(JSONB, default=dict, server_default="{}", nullable=False)
    created_at: Mapped[datetime] = created_at_col()
    started_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    finished_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    stats: Mapped[dict[str, Any]] = mapped_column(JSONB, default=dict, server_default="{}", nullable=False)
    error: Mapped[str | None] = mapped_column(Text)
    triggered_by: Mapped[str | None] = mapped_column(Text)


class IngestItem(Base):
    __tablename__ = "ingest_items"
    __table_args__ = (
        enum_check("status", ITEM_STATUSES),
        Index("ix_ingest_items_job", "job_id"),
        Index("ix_ingest_items_status", "status"),
    )

    id: Mapped[uuid.UUID] = uuid_pk()
    job_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("ingest_jobs.id", ondelete="CASCADE"), nullable=False)
    external_id: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[str] = mapped_column(String(16), nullable=False, default="pending")
    error: Mapped[str | None] = mapped_column(Text)
    document_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), ForeignKey("documents.id", ondelete="SET NULL"))
    created_at: Mapped[datetime] = created_at_col()
