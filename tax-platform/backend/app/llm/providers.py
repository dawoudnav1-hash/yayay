"""Concrete providers: OpenAI, Anthropic, None."""

from __future__ import annotations

import json
import logging
from collections.abc import AsyncIterator
from typing import Any

from app.llm.base import LLMProvider, LLMUnavailable, parse_json_loose, split_system, strict_schema

log = logging.getLogger(__name__)

DEFAULT_OPENAI_MODEL = "gpt-5.1"
DEFAULT_ANTHROPIC_MODEL = "claude-sonnet-5-5"


class NoneProvider(LLMProvider):
    """No API key configured. Signals evidence-only mode."""

    name = "none"
    model = ""

    @property
    def available(self) -> bool:
        return False

    async def complete(self, messages, json_schema=None, *, max_tokens=4000, effort=None):
        raise LLMUnavailable("No LLM API key configured")

    async def stream(self, messages, *, max_tokens=16000) -> AsyncIterator[str]:
        raise LLMUnavailable("No LLM API key configured")
        yield ""  # pragma: no cover


class OpenAIProvider(LLMProvider):
    name = "openai"

    def __init__(self, api_key: str, model: str | None = None, base_url: str | None = None):
        from openai import AsyncOpenAI

        self.client = AsyncOpenAI(api_key=api_key, base_url=base_url, max_retries=2, timeout=180)
        self.model = model or DEFAULT_OPENAI_MODEL

    async def complete(self, messages, json_schema=None, *, max_tokens=4000, effort=None):
        kwargs: dict[str, Any] = {"model": self.model, "messages": messages, "max_completion_tokens": max_tokens}
        if effort and self.model.startswith(("gpt-5", "o")):
            kwargs["reasoning_effort"] = {"xhigh": "high", "max": "high"}.get(effort, effort)
        if json_schema:
            kwargs["response_format"] = {
                "type": "json_schema",
                "json_schema": {"name": "result", "schema": strict_schema(json_schema), "strict": True},
            }
        resp = await self.client.chat.completions.create(**kwargs)
        text = resp.choices[0].message.content or ""
        return parse_json_loose(text) if json_schema else text

    async def stream(self, messages, *, max_tokens=16000) -> AsyncIterator[str]:
        s = await self.client.chat.completions.create(
            model=self.model, messages=messages, max_completion_tokens=max_tokens, stream=True
        )
        async for chunk in s:
            if chunk.choices and chunk.choices[0].delta and chunk.choices[0].delta.content:
                yield chunk.choices[0].delta.content


class AnthropicProvider(LLMProvider):
    name = "anthropic"

    def __init__(self, api_key: str, model: str | None = None):
        from anthropic import AsyncAnthropic

        self.client = AsyncAnthropic(api_key=api_key, max_retries=2, timeout=300)
        self.model = model or DEFAULT_ANTHROPIC_MODEL

    def _common(self, messages, max_tokens, effort):
        system, rest = split_system(messages)
        kw: dict[str, Any] = {"model": self.model, "max_tokens": max_tokens, "messages": rest}
        if system:
            kw["system"] = system
        if effort:
            kw.setdefault("output_config", {})["effort"] = effort
        return kw

    async def complete(self, messages, json_schema=None, *, max_tokens=4000, effort=None):
        kw = self._common(messages, max_tokens, effort)
        if json_schema:
            kw.setdefault("output_config", {})["format"] = {"type": "json_schema", "schema": strict_schema(json_schema)}
        async with self.client.messages.stream(**kw) as stream:
            msg = await stream.get_final_message()
        if msg.stop_reason == "refusal":
            raise LLMUnavailable("The model declined this request")
        text = "".join(b.text for b in msg.content if getattr(b, "type", "") == "text")
        return parse_json_loose(text) if json_schema else text

    async def stream(self, messages, *, max_tokens=16000) -> AsyncIterator[str]:
        kw = self._common(messages, max_tokens, None)
        async with self.client.messages.stream(**kw) as stream:
            async for text in stream.text_stream:
                yield text
            msg = await stream.get_final_message()
            if msg.stop_reason == "refusal":
                raise LLMUnavailable("The model declined this request")


def _dumps(o: Any) -> str:
    return json.dumps(o, ensure_ascii=False)
