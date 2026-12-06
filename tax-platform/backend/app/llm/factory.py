"""Provider selection + runtime (admin-editable) LLM settings.

Selection: LLM_PROVIDER (openai|anthropic|none) + key presence. If LLM_PROVIDER is unset/none but exactly
one key is present, that provider is used. Keys are never returned to clients.
Runtime overrides (PUT /api/settings) are stored in data/runtime_settings.json (chmod 600).
"""

from __future__ import annotations

import json
import os
import threading
from pathlib import Path
from typing import Any

from app.core.config import BACKEND_DIR, settings
from app.llm.base import LLMProvider
from app.llm.providers import (
    DEFAULT_ANTHROPIC_MODEL, DEFAULT_OPENAI_MODEL, AnthropicProvider, NoneProvider, OpenAIProvider,
)

RUNTIME_FILE = Path(os.environ.get("RUNTIME_SETTINGS_FILE", BACKEND_DIR / "data" / "runtime_settings.json"))
_lock = threading.Lock()
_cache: dict[str, Any] | None = None
_provider_cache: tuple[tuple, LLMProvider] | None = None

EDITABLE = ("llm_provider", "reasoning_model", "embedding_model", "openai_api_key", "anthropic_api_key")


def _load() -> dict[str, Any]:
    global _cache
    if _cache is None:
        try:
            _cache = json.loads(RUNTIME_FILE.read_text())
        except Exception:
            _cache = {}
    return _cache


def update_runtime(values: dict[str, Any]) -> None:
    global _cache, _provider_cache
    with _lock:
        cur = dict(_load())
        for k, v in values.items():
            if k not in EDITABLE:
                continue
            if v is None or v == "":
                cur.pop(k, None)
            else:
                cur[k] = v
        RUNTIME_FILE.parent.mkdir(parents=True, exist_ok=True)
        tmp = RUNTIME_FILE.with_suffix(".tmp")
        tmp.write_text(json.dumps(cur, indent=2))
        os.chmod(tmp, 0o600)
        tmp.replace(RUNTIME_FILE)
        _cache = cur
        _provider_cache = None


def _keys() -> tuple[str | None, str | None]:
    rt = _load()
    return (rt.get("openai_api_key") or settings.OPENAI_API_KEY or os.environ.get("OPENAI_API_KEY") or None,
            rt.get("anthropic_api_key") or settings.ANTHROPIC_API_KEY or os.environ.get("ANTHROPIC_API_KEY") or None)


def resolved_provider_name() -> str:
    rt = _load()
    want = (rt.get("llm_provider") or settings.LLM_PROVIDER or "none").lower()
    ok, ak = _keys()
    if want == "openai" and ok:
        return "openai"
    if want == "anthropic" and ak:
        return "anthropic"
    if want in ("none", "", "auto"):
        if want == "auto" or not os.environ.get("LLM_PROVIDER"):
            # auto-detect only when the operator has not explicitly said "none"
            if ok and not ak:
                return "openai"
            if ak and not ok:
                return "anthropic"
    return "none"


def _model_compatible(provider: str, model: str) -> bool:
    is_claude = model.lower().startswith("claude")
    return is_claude if provider == "anthropic" else not is_claude


def resolved_model(provider: str | None = None) -> str:
    provider = provider or resolved_provider_name()
    rt = _load()
    candidates = [rt.get("reasoning_model")]
    if "REASONING_MODEL" in settings.model_fields_set or os.environ.get("REASONING_MODEL"):
        candidates.append(settings.REASONING_MODEL)
    for c in candidates:
        if c and _model_compatible(provider, c):
            return c
    return {"openai": DEFAULT_OPENAI_MODEL, "anthropic": DEFAULT_ANTHROPIC_MODEL}.get(provider, "")


def get_provider() -> LLMProvider:
    global _provider_cache
    name = resolved_provider_name()
    model = resolved_model(name)
    ok, ak = _keys()
    key = (name, model, ok if name == "openai" else ak if name == "anthropic" else None)
    if _provider_cache and _provider_cache[0] == key:
        return _provider_cache[1]
    if name == "openai":
        p: LLMProvider = OpenAIProvider(ok, model, base_url=os.environ.get("OPENAI_BASE_URL"))
    elif name == "anthropic":
        p = AnthropicProvider(ak, model)
    else:
        p = NoneProvider()
    _provider_cache = (key, p)
    return p


def public_settings() -> dict[str, Any]:
    name = resolved_provider_name()
    rt = _load()
    ok, ak = _keys()
    return {
        "llm_provider": name,
        "configured_provider": (rt.get("llm_provider") or settings.LLM_PROVIDER or "none"),
        "reasoning_model": resolved_model(name) or None,
        "embedding_model": rt.get("embedding_model") or settings.EMBEDDING_MODEL,
        "has_llm_key": name != "none",
        "has_openai_key": bool(ok),
        "has_anthropic_key": bool(ak),
    }
