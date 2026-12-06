"use client";
import { Fragment, useState } from "react";
import { Api, fmtDate, type Job } from "@/lib/api";
import { useAsync } from "@/lib/hooks";
import { useUser } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Empty, ErrorState, Loading, PageHeader } from "@/components/states";
import { cn } from "@/lib/utils";

const nf = (n?: number | null) => (n == null ? "n/a" : n.toLocaleString());
function Tile({ label, value, warn }: { label: string; value: React.ReactNode; warn?: boolean }) {
  return <div className="rounded-2xl border border-line p-4"><p className="text-xs text-muted">{label}</p><p className={cn("mt-1 font-heading text-2xl font-medium", warn && "text-amber-700")}>{value}</p></div>;
}
function Bars({ title, data }: { title: string; data: Record<string, number> }) {
  const max = Math.max(1, ...Object.values(data));
  return (
    <div className="rounded-2xl border border-line p-4"><h3 className="mb-3 text-sm font-medium">{title}</h3>
      {Object.keys(data).length === 0 ? <p className="text-sm text-muted">No data</p> : <ul className="space-y-2">{Object.entries(data).map(([k, v]) => (
        <li key={k} className="flex items-center gap-3 text-sm"><span className="w-28 shrink-0 truncate">{k}</span><div className="h-2 flex-1 rounded-full bg-paper"><div className="h-2 rounded-full bg-brand" style={{ width: `${(v / max) * 100}%` }} /></div><span className="w-12 text-right text-xs text-muted">{v.toLocaleString()}</span></li>
      ))}</ul>}
    </div>
  );
}
const JOB_STATUS = ["", "queued", "running", "succeeded", "partial", "failed"];
const jobStyle = (s: string) => s === "failed" ? "bg-red-50 text-red-700 border-red-100" : s === "succeeded" ? "bg-emerald-50 text-emerald-800 border-emerald-100" : s === "running" ? "bg-mist text-brand border-transparent" : s === "partial" ? "bg-amber-50 text-amber-800 border-amber-100" : "";

function JobDetail({ id }: { id: string }) {
  const { data, error, loading } = useAsync(() => Api.job(id), [id]);
  if (loading) return <Loading />; if (error || !data) return <ErrorState message={error || "Failed"} />;
  return (
    <div className="space-y-2 text-sm">
      {data.job.error && <p className="text-red-700">{data.job.error}</p>}
      {data.job.stats && <pre className="overflow-x-auto rounded-xl bg-paper p-3 text-xs">{JSON.stringify(data.job.stats, null, 1)}</pre>}
      {data.items.length === 0 ? <p className="text-muted">No items.</p> : (
        <ul className="divide-y divide-line rounded-xl border border-line bg-white">{data.items.slice(0, 50).map((i) => (
          <li key={i.id} className="flex flex-wrap items-start gap-2 px-3 py-2"><Badge className={jobStyle(i.status === "failed" ? "failed" : "")}>{i.status}</Badge><span className="font-mono text-xs">{i.external_id}</span>{i.error && <span className="w-full text-xs text-red-700">{i.error}</span>}</li>
        ))}</ul>)}
    </div>
  );
}

export default function Admin() {
  const user = useUser();
  const stats = useAsync(() => Api.stats(), []);
  const srcs = useAsync(() => Api.adminSources(), []);
  const [status, setStatus] = useState("");
  const jobs = useAsync(() => Api.jobs(status || undefined), [status]);
  const [open, setOpen] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null); const [msg, setMsg] = useState<string | null>(null);
  if (user && user.role !== "admin") return <div className="p-8"><ErrorState message="Admin access required." /></div>;
  const s = stats.data;
  async function run(id: string) {
    setBusy(id); setMsg(null);
    try { const r = await Api.ingest(id); setMsg(`Ingestion queued for ${id} (job ${r.job_id.slice(0, 8)})`); jobs.reload(); } catch (e: any) { setMsg(e.message); }
    setBusy(null);
  }
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8">
      <PageHeader title="Admin" sub="Corpus health, ingestion and search performance." />
      {stats.loading ? <Loading /> : stats.error || !s ? <ErrorState message={stats.error || "Failed"} /> : (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Tile label="Documents" value={nf(s.documents_total)} />
            <Tile label="Pending items" value={nf(s.pending_items)} />
            <Tile label="Failed jobs" value={nf(s.failed_jobs)} warn={s.failed_jobs > 0} />
            <Tile label="Duplicates" value={nf(s.duplicates)} />
            <Tile label="Superseded" value={nf(s.superseded)} />
            <Tile label="Embeddings" value={`${nf(s.embeddings?.done)} / ${nf(s.embeddings?.pending)} pending`} />
            <Tile label="Search p50 / p95" value={`${s.search_p50_ms != null ? Math.round(s.search_p50_ms) : "n/a"} / ${s.search_p95_ms != null ? Math.round(s.search_p95_ms) : "n/a"} ms`} />
            <Tile label="Citation verification" value={s.citation_verification_rate != null ? `${Math.round(s.citation_verification_rate * 100)}%` : "n/a"} />
          </div>
          <div className="grid gap-3 md:grid-cols-2"><Bars title="Documents by source" data={s.by_source} /><Bars title="Documents by type" data={s.by_doc_type} /></div>
        </>
      )}
      <section>
        <h2 className="mb-3 text-lg font-medium">Sources</h2>
        {msg && <p role="status" className="mb-2 text-sm text-brand">{msg}</p>}
        {srcs.loading ? <Loading /> : srcs.error ? <ErrorState message={srcs.error} /> : (
          <div className="overflow-x-auto rounded-2xl border border-line"><table className="w-full text-sm">
            <thead className="bg-paper text-left text-xs text-muted"><tr><th className="p-3">Source</th><th className="p-3">Last update</th><th className="p-3">Last success</th><th className="p-3">Enabled</th><th className="p-3" /></tr></thead>
            <tbody>{(srcs.data ?? []).map((r) => (
              <tr key={r.id} className="border-t border-line"><td className="p-3"><span className="font-medium">{r.name || r.id}</span><span className="ml-2 text-xs text-muted">{r.id}</span></td>
                <td className="p-3">{fmtDate(s?.last_updates?.[r.id] ?? r.last_run_at) || "never"}</td><td className="p-3">{fmtDate(r.last_success_at) || "never"}</td><td className="p-3">{r.enabled === false ? "No" : "Yes"}</td>
                <td className="p-3 text-right"><Button size="sm" variant="outline" disabled={busy === r.id} onClick={() => run(r.id)}>{busy === r.id ? "Queuing" : "Run ingestion"}</Button></td></tr>
            ))}</tbody></table></div>
        )}
      </section>
      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-medium">Jobs</h2>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter jobs by status">{JOB_STATUS.map((st) => (
            <button key={st} onClick={() => setStatus(st)} aria-pressed={status === st} className={cn("min-h-[44px] rounded-full border px-3 text-xs md:min-h-[32px]", status === st ? "border-brand bg-mist text-brand" : "border-line hover:bg-paper")}>{st || "all"}</button>))}</div></div>
        {jobs.loading ? <Loading /> : jobs.error ? <ErrorState message={jobs.error} /> : !(jobs.data ?? []).length ? <Empty title="No jobs" /> : (
          <div className="overflow-x-auto rounded-2xl border border-line"><table className="w-full text-sm">
            <thead className="bg-paper text-left text-xs text-muted"><tr><th className="p-3">Source</th><th className="p-3">Kind</th><th className="p-3">Status</th><th className="p-3">Started</th><th className="p-3" /></tr></thead>
            <tbody>{(jobs.data as Job[]).map((j) => (
              <Fragment key={j.id}><tr className="border-t border-line"><td className="p-3">{j.source_id}</td><td className="p-3">{j.kind}</td><td className="p-3"><Badge className={jobStyle(j.status)}>{j.status}</Badge></td><td className="p-3">{fmtDate(j.started_at)}</td>
                <td className="p-3 text-right"><Button size="sm" variant="ghost" onClick={() => setOpen(open === j.id ? null : j.id)}>{open === j.id ? "Hide" : "Details"}</Button></td></tr>
                {open === j.id && <tr className="border-t border-line bg-paper/50"><td colSpan={5} className="p-3"><JobDetail id={j.id} /></td></tr>}</Fragment>
            ))}</tbody></table></div>
        )}
      </section>
    </div>
  );
}
