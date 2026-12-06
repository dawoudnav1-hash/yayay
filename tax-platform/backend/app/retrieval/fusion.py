"""Reciprocal Rank Fusion."""

from __future__ import annotations

from collections.abc import Hashable, Iterable, Sequence


def rrf(rankings: Iterable[Sequence[Hashable]], k: int = 60, weights: Sequence[float] | None = None) -> list[tuple[Hashable, float]]:
    """Fuse ranked lists of ids. score(d) = sum_i w_i / (k + rank_i(d)), rank starting at 1.

    Returns [(id, score)] sorted by score desc; ties keep first-seen order (stable)."""
    scores: dict[Hashable, float] = {}
    order: dict[Hashable, int] = {}
    for i, ranking in enumerate(rankings):
        w = weights[i] if weights is not None and i < len(weights) else 1.0
        seen: set[Hashable] = set()
        for rank, item in enumerate(ranking, start=1):
            if item in seen:
                continue
            seen.add(item)
            scores[item] = scores.get(item, 0.0) + w / (k + rank)
            order.setdefault(item, len(order))
    return sorted(scores.items(), key=lambda kv: (-kv[1], order[kv[0]]))
