"use client";
import { use, useEffect } from "react";
import { Api } from "@/lib/api";
import { useAsync } from "@/lib/hooks";
import { Loading, ErrorState } from "@/components/states";

export default function Print({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data, error } = useAsync(() => Api.conversation(id), [id]);
  useEffect(() => { if (data) setTimeout(() => window.print(), 600); }, [data]);
  if (error) return <div className="p-8"><ErrorState message={error} /></div>;
  if (!data) return <div className="p-8"><Loading /></div>;
  const msgs = data.messages;
  return (
    <main className="mx-auto max-w-3xl p-8 text-[13px] leading-relaxed">
      <p className="text-xs text-muted">Vert Tax Research · {new Date().toLocaleDateString("en-AU")}</p>
      <h1 className="mt-1 text-2xl font-medium">{data.title}</h1>
      {msgs.map((m, i) => {
        if (m.role === "user") return <h2 key={m.id} className="mt-8 border-b border-line pb-1 text-lg font-medium">{m.content}</h2>;
        const a = m.answer; const src = m.sources ?? [];
        if (!a) return <p key={m.id} className="whitespace-pre-wrap">{m.content}</p>;
        const used = src.filter((s) => a.citations_used.includes(s.id));
        return (
          <div key={m.id}>
            <p className="mt-2 text-xs text-muted">{a.verification.verified} of {a.verification.total_claims} claims verified · coverage {Math.round(a.verification.coverage * 100)}% · confidence {a.confidence}</p>
            {a.sections.map((s) => (
              <section key={s.key} className="mt-4 break-inside-avoid-page">
                <h3 className="text-base font-medium">{s.title}</h3>
                <p className="whitespace-pre-wrap">{s.markdown}</p>
              </section>
            ))}
            <h3 className="mt-6 text-base font-medium">Sources and Citations</h3>
            <ol className="mt-1 space-y-1">{used.map((s) => <li key={s.id}><b>{s.id}</b> {s.title}, {s.citation}{s.anchor ? `, ${s.anchor}` : ""}{s.url ? ` (${s.url})` : ""}</li>)}</ol>
            <span className="hidden">{i}</span>
          </div>
        );
      })}
      <button onClick={() => window.print()} className="no-print mt-8 rounded-full bg-brand px-5 py-2.5 text-sm text-white">Print / Save as PDF</button>
    </main>
  );
}
