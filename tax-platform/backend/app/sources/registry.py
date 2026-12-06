"""Source registry. Drop a module into app/sources/connectors/ that defines a Connector subclass
decorated with @register and it is auto-discovered and upserted into the `sources` table."""
from __future__ import annotations

import importlib
import logging
import pkgutil

from sqlalchemy.dialects.postgresql import insert

from app.sources.base import Connector

log = logging.getLogger(__name__)
REGISTRY: dict[str, type[Connector]] = {}
_loaded = False


def register(cls: type[Connector]) -> type[Connector]:
    REGISTRY[cls.id] = cls
    return cls


def load_connectors() -> dict[str, type[Connector]]:
    global _loaded
    if not _loaded:
        from app.sources import connectors
        for m in pkgutil.iter_modules(connectors.__path__):
            importlib.import_module(f"app.sources.connectors.{m.name}")
        _loaded = True
    return REGISTRY


def get_connector(source_id: str, config: dict | None = None) -> Connector:
    load_connectors()
    if source_id not in REGISTRY:
        raise KeyError(f"Unknown source {source_id!r}; known: {sorted(REGISTRY)}")
    return REGISTRY[source_id](config)


def sync_sources_table() -> None:
    """Upsert registry metadata into `sources` (keeps enabled/config/schedule edits made by admins)."""
    from app.core.db import sync_session
    from app.models import Source
    load_connectors()
    with sync_session() as db:
        for cls in REGISTRY.values():
            stmt = insert(Source).values(
                id=cls.id, name=cls.name, org=cls.org, base_url=cls.base_url, kind=cls.kind, licence=cls.licence,
                access_method=cls.access_method, enabled=cls.enabled, schedule_cron=cls.schedule_cron,
                config=dict(cls.default_config),
            ).on_conflict_do_update(
                index_elements=[Source.id],
                set_={"name": cls.name, "org": cls.org, "base_url": cls.base_url, "kind": cls.kind,
                      "licence": cls.licence, "access_method": cls.access_method},
            )
            db.execute(stmt)
    log.info("Synced %d sources", len(REGISTRY))
