"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Filter, Search } from "lucide-react";
import { Api, AUTHORITY_LABEL, fmtDate } from "@/lib/api";
import { useAsync } from "@/lib/hooks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AUTH_STYLE, Badge, StatusPill } from "@/components/ui/badge";
import { Empty, ErrorState, Loading, PageHeader } from "@/components/states";
import { cn } from "@/lib/utils";

const PAGE = 20;
const AUTHS = Object.keys(AUTHORITY_LABEL);

export function Highlight({ text, q }: { text: string; q: string }) {
  const plain = text.replace(/<\/?(b|mark|em|strong)>/gi, "").replace(/<[^>]+>/g, "");
  const terms = q.split(/\s+/).filter((t) => t.length > 2).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!terms.length) return <>{plain}</>;
  const parts = plain.split(new RegExp(`(${terms.join("|")})`, "gi"));
  return <>{parts.map((p, i) => (i % 2 ? <mark key={i}>{p}</mark> : <span key={i}>{p}</span>))}</>;
}

export function Library({ title = "Knowledge Library", preset = {} }: { title?: string; preset?: Record<string, string> }) {
  const [q, setQ] = useState(""); const [applied, setApplied] = useState("");
  const [f, setF] = useState<Record<string, string>>({});
  const [page, setPage] = useState(1);
  const [showF, setShowF] = useState(false);
  const params = { ...f, ...preset, q: applied, page, page_size: PAGE };
  const { data, error, loading } = useAsync(() => Api.library(params), [JSON.stringify(params)]);
  useEffect(() => setPage(1), [JSON.stringify(f), applied]);
  const set = (k: string, v: string) => setF((o) => { const n = { ...o }; if (!v || n[k] === v) delete n[k]; else n[k] = v; return n; });
  const fac = data?.facets ?? {};
  const pages = data ? Math.max(1, Math.ceil(data.total / PAGE)) : 1;

  const FacetGroup = ({ k, label }: { k: string; label: string }) => {
    const entries = Object.entries(fac[k] ?? {}); if (!entries.length || preset[k]) return null;
    return (
      <div>
        <h3 className="mb-1 text-xs font-medium uppercase tracking-wide text-muted">{label}</h3>
        <ul>{entries.map(([v, n]) => (
          <li key={v}><button onClick={() => set(k, v)} aria-pressed={f[k] === v} className={cn("flex min-h-[44px] w-full items-center justify-between rounded-lg px-2 text-sm md:min-h-[32px]", f[k] === v ? "bg-mist text-brand font-medium" : "hover:bg-paper")}><span>{v}</span><span className="text-xs text-muted">{n}</span></button></li>
        ))}</ul>
      </div>
    );
  };

  const filters = (
    <div className="space-y-5">
      <FacetGroup k="doc_type" label="Document type" />
      <FacetGroup k="source" label="Source" />
      <FacetGroup k="status" label="Status" />
      {!preset.authority && (
        <div><label htmlFor="auth" className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted">Authority</label>
          <select id="auth" value={f.authority ?? ""} onChange={(e) => set("authority", e.target.value)} className="min-h-[44px] w-full rounded-full border border-line bg-white px-3 text-sm">
            <option value="">Any</option>{AUTHS.map((a) => <option key={a} value={a}>{AUTHORITY_LABEL[a]}</option>)}
          </select></div>
      )}
      <div className="grid grid-cols-2 gap-2">
        <div><label htmlFor="from" className="mb-1 block text-xs text-muted">From</label><Input id="from" type="date" value={f.from ?? ""} onChange={(e) => set("from", e.target.value)} /></div>
        <div><label htmlFor="to" className="mb-1 block text-xs text-muted">To</label><Input id="to" type="date" value={f.to ?? ""} onChange={(e) => set("to", e.target.value)} /></div>
      </div>
      <div><label htmlFor="prov" className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted">Provision</label><Input id="prov" placeholder="ITAA1997 s 8-1" defaultValue={f.provision ?? ""} onBlur={(e) => e.target.value !== (f.provision ?? "") && set("provision", e.target.value)} onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} /></div>
      <div><label htmlFor="topic" className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted">Topic</label><Input id="topic" placeholder="GST" defaultValue={f.topic ?? ""} onBlur={(e) => e.target.value !== (f.topic ?? "") && set("topic", e.target.value)} onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} /></div>
      {Object.keys(f).length > 0 && <Button variant="outline" size="sm" onClick={() => setF({})}>Clear filters</Button>}
    </div>
  );

  return (
    <div className="mx-auto flex max-w-6xl gap-8 px-4 py-8">
      <aside className="hidden w-60 shrink-0 md:block" aria-label="Filters">{filters}</aside>
      <div className="min-w-0 flex-1">
        <PageHeader title={title} sub={data ? `${data.total.toLocaleString()} documents` : undefined} />
        <form onSubmit={(e) => { e.preventDefault(); setApplied(q); }} className="mb-4 flex gap-2" role="search">
          <div className="relative flex-1"><Search className="absolute left-4 top-3.5 h-4 w-4 text-muted" /><Input aria-label="Search the library" className="pl-10" placeholder="Search legislation, rulings and cases" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <Button type="submit">Search</Button>
          <Button type="button" variant="outline" size="icon" className="md:hidden" aria-label="Filters" onClick={() => setShowF(!showF)}><Filter className="h-4 w-4" /></Button>
        </form>
        {showF && <div className="mb-4 rounded-2xl border border-line p-4 md:hidden">{filters}</div>}
        {loading ? <Loading /> : error ? <ErrorState message={error} /> : !data || data.items.length === 0 ? <Empty title="No documents found" hint="Try a broader query or clear the filters." /> : (
          <>
            <ul className="space-y-3">
              {data.items.map((d) => (
                <li key={d.document_id} className="rounded-2xl border border-line p-4 hover:bg-paper">
                  <Link href={`/library/${d.document_id}`} className="font-heading text-base font-medium hover:underline">{d.title}</Link>
                  <p className="mt-0.5 text-xs text-muted">{d.citation}{d.published_at ? ` · ${fmtDate(d.published_at)}` : ""}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5"><Badge>{d.doc_type}</Badge><Badge className={AUTH_STYLE[d.authority_level]}>{AUTHORITY_LABEL[d.authority_level] ?? d.authority_level}</Badge><StatusPill status={d.status} /></div>
                  {d.snippet && <p className="mt-2 line-clamp-3 text-sm text-ink/80"><Highlight text={d.snippet} q={applied} /></p>}
                </li>
              ))}
            </ul>
            <nav className="mt-6 flex items-center justify-between" aria-label="Pagination">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
              <span className="text-sm text-muted">Page {page} of {pages}</span>
              <Button variant="outline" size="sm" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</Button>
            </nav>
          </>
        )}
      </div>
    </div>
  );
}
