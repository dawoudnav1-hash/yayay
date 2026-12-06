"use client";
import { Suspense, use, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { Api, AUTHORITY_LABEL, fmtDate, type Graph, type RelItem } from "@/lib/api";
import { useAsync } from "@/lib/hooks";
import { AUTH_STYLE, Badge, StatusPill } from "@/components/ui/badge";
import { Empty, ErrorState, Loading } from "@/components/states";

function GraphView({ id }: { id: string }) {
  const { data, error, loading } = useAsync<Graph>(() => Api.graph(id), [id]);
  if (loading) return <Loading />; if (error) return <p className="text-xs text-muted">Graph unavailable.</p>;
  if (!data || data.nodes.length < 2) return <p className="text-xs text-muted">No related documents.</p>;
  const W = 320, H = 260, cx = W / 2, cy = H / 2, R = 100;
  const others = data.nodes.filter((n) => n.id !== id);
  const pos = new Map<string, [number, number]>([[id, [cx, cy]]]);
  others.forEach((n, i) => { const a = (2 * Math.PI * i) / others.length - Math.PI / 2; pos.set(n.id, [cx + R * Math.cos(a), cy + R * Math.sin(a) * 0.85]); });
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Relationship graph">
      {data.edges.map((e, i) => { const a = pos.get(e.from), b = pos.get(e.to); if (!a || !b) return null; return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#E5E5E3" strokeWidth={1.5} />; })}
      {data.nodes.map((n) => { const p = pos.get(n.id); if (!p) return null; const c = n.id === id; return (
        <a key={n.id} href={`/library/${n.id}`}><title>{n.title}</title>
          <circle cx={p[0]} cy={p[1]} r={c ? 12 : 8} fill={c ? "#05483F" : "#EAF3F1"} stroke="#05483F" strokeWidth={1} />
          <text x={p[0]} y={p[1] + (c ? 26 : 20)} textAnchor="middle" fontSize={8} fill="#0A0A0A">{(n.citation || n.title).slice(0, 18)}</text></a>
      ); })}
    </svg>
  );
}

function Rels({ title, items }: { title: string; items: RelItem[] }) {
  if (!items.length) return null;
  const g: Record<string, RelItem[]> = {}; items.forEach((r) => (g[r.rel_type] ??= []).push(r));
  return (
    <div><h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-muted">{title}</h3>
      {Object.entries(g).map(([t, rs]) => (
        <div key={t} className="mb-3"><p className="text-xs font-medium text-brand">{t.replace("_", " ")}</p>
          <ul className="mt-1 space-y-1 text-sm">{rs.map((r, i) => <li key={i}>{r.document_id ? <Link className="hover:underline" href={`/library/${r.document_id}`}>{r.citation || r.title}</Link> : <span className="text-muted" title="Unresolved reference">{r.to_ref}</span>}</li>)}</ul></div>
      ))}
    </div>
  );
}

function Viewer({ id }: { id: string }) {
  const sp = useSearchParams(); const anchor = sp.get("anchor");
  const doc = useAsync(() => Api.document(id), [id]);
  const [ver, setVer] = useState<string | undefined>();
  const txt = useAsync(() => Api.documentText(id, ver), [id, ver]);
  useEffect(() => {
    if (!anchor || !txt.data) return;
    const el = Array.from(document.querySelectorAll<HTMLElement>("[data-anchor]")).find((e) => e.dataset.anchor === anchor);
    if (el) { el.scrollIntoView({ block: "center" }); el.classList.add("src-flash"); }
  }, [anchor, txt.data]);
  if (doc.loading) return <div className="p-8"><Loading /></div>;
  if (doc.error || !doc.data) return <div className="p-8"><ErrorState message={doc.error || "Not found"} /></div>;
  const d = doc.data;
  const cur = ver ?? d.current_version_id ?? d.versions[0]?.id;
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <header className="mb-6">
        <div className="flex flex-wrap gap-1.5"><StatusPill status={d.status} /><Badge>{d.doc_type}</Badge><Badge className={AUTH_STYLE[d.authority_level]}>{AUTHORITY_LABEL[d.authority_level] ?? d.authority_level}</Badge></div>
        <h1 className="mt-3 text-2xl font-medium tracking-tight">{d.title}</h1>
        <p className="mt-1 text-sm text-muted">{d.citation}{d.court ? ` · ${d.court}` : ""}</p>
        <dl className="mt-3 flex flex-wrap gap-x-8 gap-y-1 text-sm">
          {([["Published", d.published_at], ["Effective from", d.effective_from], ["Effective to", d.effective_to]] as const).map(([k, v]) => v ? <div key={k}><dt className="inline text-muted">{k}: </dt><dd className="inline">{fmtDate(v)}</dd></div> : null)}
        </dl>
        {d.url && <a href={d.url} target="_blank" rel="noreferrer" className="mt-2 inline-flex min-h-[44px] items-center gap-1 text-sm text-brand underline"><ExternalLink className="h-3.5 w-3.5" />Open source</a>}
      </header>
      <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
        <div className="min-w-0">
          {d.versions.length > 1 && (
            <div className="mb-4"><label htmlFor="ver" className="mr-2 text-sm text-muted">Version</label>
              <select id="ver" value={cur} onChange={(e) => setVer(e.target.value)} className="min-h-[44px] rounded-full border border-line bg-white px-3 text-sm">
                {d.versions.map((v) => <option key={v.id} value={v.id}>{`v${v.version_no}${v.version_label ? ` ${v.version_label}` : ""}${v.valid_from ? ` (from ${fmtDate(v.valid_from)})` : ""}`}</option>)}
              </select></div>
          )}
          {txt.loading ? <Loading /> : txt.error ? <ErrorState message={txt.error} /> : !txt.data?.chunks.length ? <Empty title="No text available" /> : (
            <div className="space-y-4">
              {txt.data.chunks.map((c) => (
                <section key={c.id} data-anchor={c.anchor ?? ""} id={c.anchor ? `a-${c.anchor}` : undefined} className="rounded-xl p-2">
                  {c.anchor && <p className="font-heading text-sm font-medium text-brand">{c.anchor}</p>}
                  {c.heading_path && <p className="text-xs text-muted">{c.heading_path}</p>}
                  <p className="mt-1 whitespace-pre-wrap text-[15px] leading-relaxed">{c.text}</p>
                </section>
              ))}
            </div>
          )}
        </div>
        <aside className="space-y-6" aria-label="Relations">
          <div className="rounded-2xl border border-line p-4"><h2 className="mb-2 text-sm font-medium">Relationships</h2><GraphView id={id} /></div>
          <Rels title="Outgoing" items={d.relations.outgoing} />
          <Rels title="Incoming" items={d.relations.incoming} />
        </aside>
      </div>
    </div>
  );
}
export default function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <Suspense fallback={<div className="p-8"><Loading /></div>}><Viewer key={id} id={id} /></Suspense>;
}
