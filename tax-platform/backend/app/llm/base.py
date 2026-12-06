"""LLM provider abstraction.

Messages use the simple OpenAI-ish shape: [{"role": "system"|"user"|"assistant", "content": str}].
"""

from __future__ import annotations

import json
import re
from abc import ABC, abstractmethod
from collections.abc import AsyncIterator
from typing import Any


class LLMUnavailable(RuntimeError):
    """Raised when no model key is configured (NoneProvider) or the provider call failed hard."""


class LLMProvider(ABC):
    name: str = "base"
    model: str = ""

    @property
    def available(self) -> bool:
        return True

    @abstractmethod
    async def complete(
        self, messages: list[dict[str, str]], json_schema: dict[str, Any] | None = None, *, max_tokens: int = 4000, effort: str | None = None
    ) -> str | dict[str, Any]:
        """Return text, or a parsed dict when json_schema is given."""

    @abstractmethod
    def stream(self, messages: list[dict[str, str]], *, max_tokens: int = 16000) -> AsyncIterator[str]:
        """Yield text deltas."""


def split_system(messages: list[dict[str, str]]) -> tuple[str, list[dict[str, str]]]:
    system = "\n\n".join(m["content"] for m in messages if m["role"] == "system")
    rest = [m for m in messages if m["role"] != "system"]
    return system, rest


_JSON_BLOCK = re.compile(r"\{.*\}", re.S)


def parse_json_loose(text: str) -> dict[str, Any]:
    text = text.strip()
    if text.startswith("```"):
        text = re.sub(r"^```(?:json)?\s*|\s*```$", "", text)
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        m = _JSON_BLOCK.search(text)
        if m:
            return json.loads(m.group(0))
        raise


def strict_schema(schema: dict[str, Any]) -> dict[str, Any]:
    """Make a JSON schema 'strict' (additionalProperties false, every property required), recursively."""
    s = dict(schema)
    if s.get("type") == "object":
        props = {k: strict_schema(v) for k, v in s.get("properties", {}).items()}
        s["properties"] = props
        s["required"] = list(props)
        s["additionalProperties"] = False
    if s.get("type") == "array" and "items" in s:
        s["items"] = strict_schema(s["items"])
    return s
