# Vert Tax Research Platform — shared contract (source of truth for all builders)

Layout (monorepo dir `tax-platform/`):
- `backend/` Python 3.13, FastAPI, SQLAlchemy 2 (async, asyncpg), Alembic, pgvector. Packages:
  - `app/core` (config via pydantic-settings, db session, security/auth, rate limit, audit)
  - `app/models` (SQLAlchemy models — OWNED BY INGESTION BUILDER; research builder imports only)
  - `app/sources` (source registry + connectors) and `app/ingest` (pipeline, workers) — INGESTION BUILDER
  - `app/retrieval`, `app/reasoning`, `app/api` — RESEARCH BUILDER
  - `app/llm` provider abstraction (openai | anthropic | none) + embeddings (local `fastembed` BAAI/bge-small-en-v1.5, 384-dim, default; openai text-embedding-3-small optional, stored per-model) — RESEARCH BUILDER
- `frontend/` Next.js 15 App Router, TypeScript, Tailwind, shadcn/ui — FRONTEND BUILDER
- `docker-compose.yml` (postgres pgvector/pgvector:pg16, api, worker, frontend), `.env.example`

## Database (PostgreSQL 16 + pgvector). Never overwrite history: versions are append-only.
- `sources` (id text pk e.g. 'frl', 'ato', 'oalc', 'fca'; name, org, base_url, kind, licence, access_method, enabled, schedule_cron, config jsonb, last_run_at, last_success_at)
- `documents` (id uuid pk, source_id fk, external_id text, title, doc_type enum-text [act, instrument, explanatory_memorandum, tr, td, pcg, lcr, pr, cr, pbr, epa, ta, atoid, ps_la, ato_guidance, case, tribunal, commentary], citation text (e.g. 'TR 2024/3', '[2010] HCA 40', 'ITAA 1997'), court text null, authority_level enum-text [legislation, binding_judicial, persuasive_judicial, ato_public_ruling, ato_non_binding, private_ruling, commentary], status enum-text [current, withdrawn, superseded, repealed, historical, unknown], url, published_at date, updated_at_source date, effective_from date, effective_to date, topics text[], legislative_refs text[] (normalised e.g. 'ITAA1997 s 8-1'), current_version_id uuid, content_hash, created_at, updated_at; unique(source_id, external_id))
- `document_versions` (id uuid pk, document_id fk, version_no int, version_label, valid_from date, valid_to date, content_hash, raw_object_key text (object storage path), mime, text, fetched_at; unique(document_id, version_no))
- `chunks` (id uuid pk, document_id, version_id, ord int, anchor text (e.g. 's 8-1(1)', 'para 42'), heading_path text, text, tokens int, tsv tsvector GENERATED from text (english), embedding vector(384) null, embedding_model text)
  indexes: GIN(tsv), HNSW(embedding vector_cosine_ops), btree(document_id, ord)
- `relations` (id, from_document_id, to_document_id null, to_ref text (unresolved ref), rel_type enum-text [references, interprets, considers, supersedes, superseded_by, clarifies, amends, amended_by, withdraws], evidence_chunk_id null, confidence real)
- `ingest_jobs` (id, source_id, kind [full, incremental, single], status [queued, running, succeeded, failed, partial], started_at, finished_at, stats jsonb, error text, triggered_by)
- `ingest_items` (id, job_id, external_id, status [pending, fetched, parsed, chunked, embedded, failed, duplicate, skipped], error, document_id null)
- `tenants`, `users` (id, tenant_id, email, password_hash argon2, role [admin, member, viewer]), `api_keys` (hashed), `audit_log` (tenant_id, user_id, action, target, meta jsonb, at)
- `conversations` (id, tenant_id, user_id, title, saved bool, created_at, updated_at), `messages` (id, conversation_id, role [user, assistant], content text, answer jsonb null, created_at)
- `citation_checks` (message_id, total, verified, unsupported, coverage real)

## API (prefix /api, JSON, auth: httpOnly cookie session OR `Authorization: Bearer <api key>`)
- POST /api/auth/login {email,password} -> {user}; POST /api/auth/logout; GET /api/auth/me -> {id,email,role,tenant_id}
- POST /api/research  {question, conversation_id?} -> text/event-stream. Events (each `event: <name>\ndata: <json>`):
  - `status` {stage: classify|plan|retrieve|rerank|verify|generate|done, message}
  - `plan` {domain, entities[], provisions[], queries[]}
  - `sources` {sources: Source[]}  (all candidate evidence, numbered S1..Sn)
  - `delta` {text}  (markdown stream of the answer body)
  - `answer` Answer  (final structured object, after verification)
  - `error` {message}
- Source = {id:"S1", chunk_id, document_id, title, citation, doc_type, authority_level, status, court, published_at, url, anchor, passage (exact chunk text), score}
- Answer = {conversation_id, message_id, mode: "full"|"evidence_only", sections: [{key: executive_summary|legislation|ato_guidance|case_law|analysis|practical|risks, title, markdown}], citations_used:["S1",...], verification:{total_claims, verified, unsupported:[{text, reason}], coverage}, confidence: "high"|"medium"|"low", warnings:[string]}
  Markdown cites sources inline as [S1]. mode evidence_only = no LLM key: sections hold grouped retrieved authorities, no generated analysis.
- GET /api/conversations?saved= -> [{id,title,saved,updated_at}]; GET /api/conversations/{id} -> {id,title,saved,messages:[{id,role,content,answer,sources}]}; PATCH /api/conversations/{id} {title?,saved?}; DELETE
- GET /api/library/search?q=&doc_type=&source=&status=&authority=&from=&to=&provision=&topic=&page=&page_size= -> {total, items:[{document_id,title,citation,doc_type,authority_level,status,published_at,source_id,url,snippet}], facets:{doc_type:{k:n},source:{},status:{}}}
- GET /api/documents/{id} -> {document fields, versions:[{id,version_no,version_label,valid_from,valid_to}], relations:{outgoing:[{rel_type,document_id,title,citation,to_ref}],incoming:[...]}}
- GET /api/documents/{id}/text?version_id=&anchor= -> {chunks:[{id,anchor,heading_path,text}]}
- GET /api/chunks/{id} -> {chunk, document}
- GET /api/graph/{document_id}?depth=1 -> {nodes:[{id,title,citation,doc_type}], edges:[{from,to,rel_type}]}
- GET /api/admin/stats -> {documents_total, by_source:{}, by_doc_type:{}, by_status:{}, pending_items, failed_jobs, duplicates, superseded, embeddings:{done,pending}, last_updates:{source_id:ts}, search_p50_ms, search_p95_ms, citation_verification_rate}
- GET /api/admin/sources -> Source registry rows; POST /api/admin/sources/{id}/ingest {kind, limit?} -> {job_id}
- GET /api/admin/jobs?status= ; GET /api/admin/jobs/{id} -> {job, items(failed first)}
- GET /api/settings -> {llm_provider, reasoning_model, embedding_model, has_llm_key}; PUT /api/settings (admin) 
- GET /api/health

Seed admin: from env ADMIN_EMAIL / ADMIN_PASSWORD on first start (default admin@vert.local / change-me in dev only).
Backend runs on :8000; frontend :3000 proxies /api -> backend via next.config rewrites (env API_URL).
Brand: Vert — ink #0A0A0A, paper #F9F9F8 / white, brand green #05483F (sparingly), mist #EAF3F1, line #E5E5E3, muted #737373; Outfit headings, Manrope body; pill buttons; rounded-2xl cards.
