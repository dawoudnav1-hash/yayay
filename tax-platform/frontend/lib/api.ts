export type DocType = string;
export type Authority = "legislation" | "binding_judicial" | "persuasive_judicial" | "ato_public_ruling" | "ato_non_binding" | "private_ruling" | "commentary";
export type DocStatus = "current" | "withdrawn" | "superseded" | "repealed" | "historical" | "unknown";

export interface User { id: string; email: string; role: "admin" | "member" | "viewer"; tenant_id: string }
export interface Source {
  id: string; chunk_id: string; document_id: string; title: string; citation: string; doc_type: DocType;
  authority_level: Authority; status: DocStatus; court?: string | null; published_at?: string | null;
  url?: string | null; anchor?: string | null; passage: string; score?: number;
}
export interface Plan { domain: string; entities: string[]; provisions: string[]; queries: string[] }
export interface Section { key: string; title: string; markdown: string }
export interface Verification { total_claims: number; verified: number; unsupported: { text: string; reason: string }[]; coverage: number }
export interface Answer {
  conversation_id: string; message_id: string; mode: "full" | "evidence_only"; sections: Section[];
  citations_used: string[]; verification: Verification; confidence: "high" | "medium" | "low"; warnings: string[];
}
export interface ConversationSummary { id: string; title: string; saved: boolean; updated_at: string }
export interface Message { id: string; role: "user" | "assistant"; content: string; answer: Answer | null; sources?: Source[] }
export interface Conversation { id: string; title: string; saved: boolean; messages: Message[] }
export interface LibraryItem {
  document_id: string; title: string; citation: string; doc_type: string; authority_level: Authority;
  status: DocStatus; published_at?: string | null; source_id: string; url?: string | null; snippet?: string;
}
export interface LibrarySearch { total: number; items: LibraryItem[]; facets: { doc_type?: Record<string, number>; source?: Record<string, number>; status?: Record<string, number>; [k: string]: Record<string, number> | undefined } }
export interface RelItem { rel_type: string; document_id?: string | null; title?: string | null; citation?: string | null; to_ref?: string | null }
export interface DocumentDetail {
  id: string; title: string; citation: string; doc_type: string; authority_level: Authority; status: DocStatus;
  url?: string | null; source_id: string; court?: string | null; published_at?: string | null; effective_from?: string | null;
  effective_to?: string | null; current_version_id?: string | null; topics?: string[]; legislative_refs?: string[];
  versions: { id: string; version_no: number; version_label?: string | null; valid_from?: string | null; valid_to?: string | null }[];
  relations: { outgoing: RelItem[]; incoming: RelItem[] };
}
export interface Chunk { id: string; anchor?: string | null; heading_path?: string | null; text: string }
export interface Graph { nodes: { id: string; title: string; citation?: string; doc_type?: string }[]; edges: { from: string; to: string; rel_type: string }[] }
export interface Stats {
  documents_total: number; by_source: Record<string, number>; by_doc_type: Record<string, number>; by_status: Record<string, number>;
  pending_items: number; failed_jobs: number; duplicates: number; superseded: number; embeddings: { done: number; pending: number };
  last_updates: Record<string, string>; search_p50_ms: number | null; search_p95_ms: number | null; citation_verification_rate: number | null;
}
export interface SourceRow { id: string; name: string; org?: string; kind?: string; enabled?: boolean; last_run_at?: string | null; last_success_at?: string | null; schedule_cron?: string | null }
export interface Job { id: string; source_id: string; kind: string; status: string; started_at?: string | null; finished_at?: string | null; stats?: Record<string, unknown>; error?: string | null; triggered_by?: string | null }
export interface JobItem { id: string; external_id: string; status: string; error?: string | null; document_id?: string | null }
export interface Settings { llm_provider: string; reasoning_model: string; embedding_model: string; has_llm_key: boolean }

export class ApiError extends Error { constructor(public status: number, message: string) { super(message); } }

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const r = await fetch(`/api${path}`, {
    credentials: "include",
    ...init,
    headers: { ...(init?.body ? { "Content-Type": "application/json" } : {}), ...(init?.headers || {}) },
  });
  if (!r.ok) {
    if (r.status === 401 && typeof window !== "undefined" && !location.pathname.startsWith("/login")) location.href = "/login";
    let msg = r.statusText;
    try { const j = await r.json(); msg = j.detail || j.message || msg; } catch {}
    throw new ApiError(r.status, typeof msg === "string" ? msg : JSON.stringify(msg));
  }
  if (r.status === 204) return undefined as T;
  return r.json();
}
const j = (b: unknown) => JSON.stringify(b);
export const qs = (o: Record<string, string | number | undefined | null>) => {
  const p = new URLSearchParams();
  Object.entries(o).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== "") p.set(k, String(v)); });
  const s = p.toString(); return s ? `?${s}` : "";
};

export const Api = {
  login: (email: string, password: string) => api<{ user: User }>("/auth/login", { method: "POST", body: j({ email, password }) }),
  logout: () => api<void>("/auth/logout", { method: "POST" }),
  me: () => api<User>("/auth/me"),
  conversations: (saved?: boolean) => api<ConversationSummary[]>(`/conversations${qs({ saved: saved ? "true" : undefined })}`),
  conversation: (id: string) => api<Conversation>(`/conversations/${id}`),
  patchConversation: (id: string, b: { title?: string; saved?: boolean }) => api<unknown>(`/conversations/${id}`, { method: "PATCH", body: j(b) }),
  deleteConversation: (id: string) => api<void>(`/conversations/${id}`, { method: "DELETE" }),
  library: (p: Record<string, string | number | undefined>) => api<LibrarySearch>(`/library/search${qs(p)}`),
  document: (id: string) => api<DocumentDetail>(`/documents/${id}`),
  documentText: (id: string, version_id?: string) => api<{ chunks: Chunk[] }>(`/documents/${id}/text${qs({ version_id })}`),
  graph: (id: string) => api<Graph>(`/graph/${id}?depth=1`),
  stats: () => api<Stats>("/admin/stats"),
  adminSources: () => api<SourceRow[]>("/admin/sources"),
  ingest: (id: string, kind = "incremental") => api<{ job_id: string }>(`/admin/sources/${id}/ingest`, { method: "POST", body: j({ kind }) }),
  jobs: (status?: string) => api<Job[]>(`/admin/jobs${qs({ status })}`),
  job: (id: string) => api<{ job: Job; items: JobItem[] }>(`/admin/jobs/${id}`),
  settings: () => api<Settings>("/settings"),
};

export type StreamHandlers = {
  status?: (d: { stage: string; message?: string }) => void;
  plan?: (d: Plan) => void;
  sources?: (d: Source[]) => void;
  delta?: (t: string) => void;
  answer?: (a: Answer) => void;
  error?: (m: string) => void;
};

export async function streamResearch(question: string, conversation_id: string | undefined, h: StreamHandlers, signal?: AbortSignal) {
  const r = await fetch("/api/research", {
    method: "POST", credentials: "include", signal,
    headers: { "Content-Type": "application/json", Accept: "text/event-stream" },
    body: j({ question, conversation_id }),
  });
  if (!r.ok || !r.body) {
    if (r.status === 401) location.href = "/login";
    h.error?.(`Request failed (${r.status})`); return;
  }
  const reader = r.body.getReader();
  const dec = new TextDecoder();
  let buf = "";
  const dispatch = (block: string) => {
    let ev = "message"; const data: string[] = [];
    for (const line of block.split(/\r?\n/)) {
      if (line.startsWith("event:")) ev = line.slice(6).trim();
      else if (line.startsWith("data:")) data.push(line.slice(5).replace(/^ /, ""));
    }
    if (!data.length) return;
    let d: any; try { d = JSON.parse(data.join("\n")); } catch { return; }
    if (ev === "status") h.status?.(d);
    else if (ev === "plan") h.plan?.(d);
    else if (ev === "sources") h.sources?.(d.sources ?? d);
    else if (ev === "delta") h.delta?.(d.text ?? "");
    else if (ev === "answer") h.answer?.(d);
    else if (ev === "error") h.error?.(d.message ?? "Error");
  };
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    const parts = buf.split(/\r?\n\r?\n/);
    buf = parts.pop() ?? "";
    parts.forEach(dispatch);
  }
  if (buf.trim()) dispatch(buf);
}

export const AUTHORITY_LABEL: Record<string, string> = {
  legislation: "Legislation", binding_judicial: "Binding judicial", persuasive_judicial: "Persuasive",
  ato_public_ruling: "ATO public ruling", ato_non_binding: "Non-binding", private_ruling: "Private ruling", commentary: "Commentary",
};
export const fmtDate = (d?: string | null) => (d ? new Date(d).toLocaleDateString("en-AU", { year: "numeric", month: "short", day: "numeric" }) : "");
