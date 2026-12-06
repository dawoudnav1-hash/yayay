"""Embeddings: local fastembed BAAI/bge-small-en-v1.5 (384-d, default) or OpenAI text-embedding-3-small (dimensions=384).

The query embedder must match the model used for chunk embeddings (chunks.embedding_model)."""

from __future__ import annotations

import asyncio
import logging
import threading
from functools import lru_cache

import numpy as np

from app.core.config import settings

log = logging.getLogger(__name__)

OPENAI_EMBED_MODEL = "text-embedding-3-small"


class Embedder:
    def __init__(self, model_name: str | None = None, dim: int | None = None):
        self.model_name = model_name or settings.EMBEDDING_MODEL
        self.dim = dim or settings.EMBEDDING_DIM
        self._model = None
        self._lock = threading.Lock()
        self.is_openai = self.model_name.startswith("text-embedding")

    def _load(self):
        if self._model is None:
            with self._lock:
                if self._model is None:
                    if self.is_openai:
                        from openai import OpenAI

                        from app.llm.factory import _keys

                        self._model = OpenAI(api_key=_keys()[0])
                    else:
                        from fastembed import TextEmbedding

                        self._model = TextEmbedding(model_name=self.model_name)
        return self._model

    def embed_sync(self, texts: list[str], query: bool = False) -> list[list[float]]:
        m = self._load()
        if self.is_openai:
            resp = m.embeddings.create(model=self.model_name, input=texts, dimensions=self.dim)
            return [d.embedding for d in resp.data]
        gen = m.query_embed(texts) if query else m.embed(texts)
        return [np.asarray(v, dtype=np.float32).tolist() for v in gen]

    async def embed(self, texts: list[str], query: bool = False) -> list[list[float]]:
        return await asyncio.to_thread(self.embed_sync, texts, query)

    async def embed_query(self, text: str) -> list[float]:
        return (await self.embed([text], query=True))[0]


@lru_cache(maxsize=4)
def get_embedder(model_name: str | None = None) -> Embedder:
    return Embedder(model_name)


def cosine(a, b) -> float:
    a = np.asarray(a, dtype=np.float32)
    b = np.asarray(b, dtype=np.float32)
    na, nb = np.linalg.norm(a), np.linalg.norm(b)
    if na == 0 or nb == 0:
        return 0.0
    return float(a @ b / (na * nb))
