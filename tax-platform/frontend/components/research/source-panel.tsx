"use client";
import { useState } from "react";
import Link from "next/link";
import { ExternalLink, Library } from "lucide-react";
import { AUTHORITY_LABEL, fmtDate, type Source } from "@/lib/api";
import { AUTH_STYLE, Badge, StatusPill } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Empty } from "@/components/states";

function Card({ s, highlight }: { s: Source; highlight: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <li id={`src-${s.id}`} className={cn("rounded-2xl border border-line bg-white p-4", highlight && "src-flash border-brand")}>
      <div className="flex items-start gap-2">
        <span className="mt-0.5 rounded-full bg-mist px-2 py-0.5 text-xs font-semibold text-brand">{s.id}</span>
        <div className="min-w-0">
          <p className="font-heading text-sm font-medium leading-snug">{s.title}</p>
          <p className="mt-0.5 text-xs text-muted">{s.citation}</p>
        </div>
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        <Badge>{s.doc_type}</Badge>
        <Badge className={AUTH_STYLE[s.authority_level]}>{AUTHORITY_LABEL[s.authority_level] ?? s.authority_level}</Badge>
        <StatusPill status={s.status} />
      </div>
      <p className="mt-2 text-xs text-muted">{[s.court, s.published_at && fmtDate(s.published_at), s.anchor].filter(Boolean).join(" · ")}</p>
      {open && <blockquote className="mt-2 max-h-64 overflow-y-auto whitespace-pre-wrap rounded-xl bg-paper p-3 text-xs leading-relaxed">{s.passage}</blockquote>}
      <div className="mt-2 flex flex-wrap gap-x-4 text-xs">
        <button onClick={() => setOpen(!open)} aria-expanded={open} className="min-h-[44px] text-brand underline md:min-h-[28px]">{open ? "Hide passage" : "Show passage"}</button>
        {s.url && <a href={s.url} target="_blank" rel="noreferrer" className="inline-flex min-h-[44px] items-center gap-1 text-brand underline md:min-h-[28px]"><ExternalLink className="h-3 w-3" />Open source</a>}
        <Link href={`/library/${s.document_id}${s.anchor ? `?anchor=${encodeURIComponent(s.anchor)}` : ""}`} className="inline-flex min-h-[44px] items-center gap-1 text-brand underline md:min-h-[28px]"><Library className="h-3 w-3" />View in library</Link>
      </div>
    </li>
  );
}

export function SourceList({ sources, highlight }: { sources: Source[]; highlight?: string | null }) {
  if (!sources.length) return <Empty title="No sources yet" hint="Retrieved authorities appear here." />;
  return <ul className="space-y-3">{sources.map((s) => <Card key={s.id} s={s} highlight={highlight === s.id} />)}</ul>;
}
