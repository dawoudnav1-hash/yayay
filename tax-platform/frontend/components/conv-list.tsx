"use client";
import Link from "next/link";
import { useState } from "react";
import { Check, Pencil, Search, Trash2, X } from "lucide-react";
import { Api, fmtDate } from "@/lib/api";
import { useAsync } from "@/lib/hooks";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Empty, ErrorState, Loading, PageHeader } from "./states";

export function ConvList({ saved }: { saved?: boolean }) {
  const { data, error, loading, reload } = useAsync(() => Api.conversations(saved), [saved]);
  const [q, setQ] = useState(""); const [editing, setEditing] = useState<string | null>(null); const [title, setTitle] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const items = (data ?? []).filter((c) => c.title.toLowerCase().includes(q.toLowerCase()));
  async function rename(id: string) { try { await Api.patchConversation(id, { title }); setEditing(null); reload(); } catch (e: any) { setErr(e.message); } }
  async function del(id: string) { if (!confirm("Delete this research thread?")) return; try { await Api.deleteConversation(id); reload(); } catch (e: any) { setErr(e.message); } }
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <PageHeader title={saved ? "Saved Research" : "Research History"} sub={saved ? "Threads you have saved." : "All of your research threads."} />
      <div className="relative mb-4"><Search className="absolute left-4 top-3.5 h-4 w-4 text-muted" /><Input aria-label="Search" className="pl-10" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      {err && <div className="mb-3"><ErrorState message={err} /></div>}
      {loading ? <Loading /> : error ? <ErrorState message={error} /> : items.length === 0 ? <Empty title={q ? "No matches" : saved ? "Nothing saved yet" : "No research yet"} hint={q ? undefined : "Start a new research thread to see it here."} /> : (
        <ul className="divide-y divide-line rounded-2xl border border-line">
          {items.map((c) => (
            <li key={c.id} className="flex items-center gap-2 px-4 py-2">
              {editing === c.id ? (
                <>
                  <Input aria-label="Title" autoFocus value={title} onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => e.key === "Enter" && rename(c.id)} />
                  <Button size="icon" variant="ghost" aria-label="Save title" onClick={() => rename(c.id)}><Check className="h-4 w-4" /></Button>
                  <Button size="icon" variant="ghost" aria-label="Cancel" onClick={() => setEditing(null)}><X className="h-4 w-4" /></Button>
                </>
              ) : (
                <>
                  <Link href={`/research/${c.id}`} className="flex min-h-[44px] min-w-0 flex-1 flex-col justify-center">
                    <span className="truncate text-sm font-medium">{c.title || "Untitled"}</span><span className="text-xs text-muted">{fmtDate(c.updated_at)}</span>
                  </Link>
                  <Button size="icon" variant="ghost" aria-label={`Rename ${c.title}`} onClick={() => { setEditing(c.id); setTitle(c.title); }}><Pencil className="h-4 w-4" /></Button>
                  <Button size="icon" variant="ghost" aria-label={`Delete ${c.title}`} onClick={() => del(c.id)}><Trash2 className="h-4 w-4" /></Button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
