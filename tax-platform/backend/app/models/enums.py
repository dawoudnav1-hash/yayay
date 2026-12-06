"""Enum-like value sets (stored as text with CHECK constraints)."""
DOC_TYPES = (
    "act", "instrument", "explanatory_memorandum", "tr", "td", "pcg", "lcr", "pr", "cr", "pbr", "epa", "ta",
    "atoid", "ps_la", "ato_guidance", "case", "tribunal", "commentary",
)
AUTHORITY_LEVELS = (
    "legislation", "binding_judicial", "persuasive_judicial", "ato_public_ruling", "ato_non_binding",
    "private_ruling", "commentary",
)
DOC_STATUSES = ("current", "withdrawn", "superseded", "repealed", "historical", "unknown")
REL_TYPES = (
    "references", "interprets", "considers", "supersedes", "superseded_by", "clarifies", "amends",
    "amended_by", "withdraws",
)
JOB_KINDS = ("full", "incremental", "single")
JOB_STATUSES = ("queued", "running", "succeeded", "failed", "partial")
ITEM_STATUSES = ("pending", "fetched", "parsed", "chunked", "embedded", "failed", "duplicate", "skipped")
USER_ROLES = ("admin", "member", "viewer")
MESSAGE_ROLES = ("user", "assistant")
