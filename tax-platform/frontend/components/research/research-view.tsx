"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowUp, Bookmark, BookmarkCheck, Copy, FileDown, Info, PanelRightClose, PanelRightOpen, Check } from "lucide-react";
import { Api, streamResearch, type Answer, type Plan, type Source } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Loading, ErrorState } from "@/components/states";
import { Md } from "./markdown";
import { SourceList } from "./source-panel";
import { Stages, PlanChips } from "./stages";
import { cn } from "@/lib/utils";

const SUGGESTED = [
  "GST credits on overseas software subscriptions",
  "CGT implications of transferring shares into a family trust",
  "How Division 7A applies to loans between related entities",
  "Tax implications of an Australian company operating in Singapore",
  "Deductions for employee relocation expenses",
];
const SECTION_ORDER = ["executive_summary", "legislation", "ato_guidance", "case_law", "analysis", "practical", "risks"];

interface Turn {
  id: string; question: string; stage: string; plan?: Plan; sources: Source[]; text: string;
  answer?: Answer; error?: string; streaming: boolean;
}

function useDesktop() {
  const [d, setD] = useState(true);
  useEffect(() => { const m = window.matchMedia("(min-width: 1024px)"); const f = () => setD(m.matches); f(); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, []);
  return d;
}

export function answerToMarkdown(question: string, a: Answer, sources: Source[]) {
  const secs = [...a.sections].sort((x, y) => SECTION_ORDER.indexOf(x.key) - SECTION_ORDER.indexOf(y.key));
  const used = sources.filter((s) => a.citations_used.includes(s.id));
  const n = (id: string) => used.findIndex((s) => s.id === id) + 1;
  const body = secs.map((s) => `## ${s.title}\n\n${s.markdown.replace(/\[(S\d+)\]/g, (_m, id) => `[${n(id) || id}]`)}`).join("\n\n");
  const list = used.map((s, i) => `${i + 1}. ${s.title} (${s.citation})${s.anchor ? `, ${s.anchor}` : ""}${s.url ? ` ${s.url}` : ""}`).join("\n");
  return `# ${question}\n\n${body}\n\n## Sources and Citations\n\n${list}\n`;
}

export function ResearchView({ conversationId }: { conversationId?: string }) {
  const router = useRouter();
  const desktop = useDesktop();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [cid, setCid] = useState<string | undefined>(conversationId);
  const [saved, setSaved] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(!!conversationId);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(true);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [hl, setHl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const ta = useRef<HTMLTextAreaElement>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const abort = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!conversationId) return;
    Api.conversation(conversationId).then((c) => {
      setSaved(c.saved);
      const ts: Turn[] = [];
      c.messages.forEach((m, i) => {
        if (m.role === "user") ts.push({ id: m.id, question: m.content, stage: "done", sources: [], text: "", streaming: false });
        else if (ts.length) { const t = ts[ts.length - 1]; t.answer = m.answer ?? undefined; t.sources = m.sources ?? []; t.text = m.answer ? "" : m.content; void i; }
      });
      setTurns(ts); setActive(Math.max(0, ts.length - 1));
    }).catch((e) => setLoadErr(e.message)).finally(() => setLoading(false));
  }, [conversationId]);

  useEffect(() => { const el = ta.current; if (el) { el.style.height = "auto"; el.style.height = Math.min(el.scrollHeight, 200) + "px"; } }, [input]);

  const patch = (id: string, f: (t: Turn) => Turn) => setTurns((ts) => ts.map((t) => (t.id === id ? f(t) : t)));

  const send = useCallback(async (q: string) => {
    q = q.trim(); if (!q || turns.some((t) => t.streaming)) return;
    const id = `t${Date.now()}`;
    setInput(""); setTurns((ts) => { setActive(ts.length); return [...ts, { id, question: q, stage: "classify", sources: [], text: "", streaming: true }]; });
    setTimeout(() => bottom.current?.scrollIntoView({ behavior: "smooth" }), 50);
    abort.current = new AbortController();
    let newCid = cid;
    try {
      await streamResearch(q, cid, {
        status: (d) => patch(id, (t) => ({ ...t, stage: d.stage })),
        plan: (p) => patch(id, (t) => ({ ...t, plan: p })),
        sources: (s) => patch(id, (t) => ({ ...t, sources: s })),
        delta: (x) => patch(id, (t) => ({ ...t, text: t.text + x })),
        answer: (a) => { newCid = a.conversation_id; setCid(a.conversation_id); patch(id, (t) => ({ ...t, answer: a, stage: "done", streaming: false })); },
        error: (m) => patch(id, (t) => ({ ...t, error: m, streaming: false })),
      }, abort.current.signal);
    } catch (e: any) {
      if (e.name !== "AbortError") patch(id, (t) => ({ ...t, error: e.message || "Connection lost" }));
    }
    patch(id, (t) => ({ ...t, streaming: false }));
    if (newCid && !conversationId) window.history.replaceState(null, "", `/research/${newCid}`);
  }, [cid, turns, conversationId]);

  const onKey = (e: React.KeyboardEvent) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(input); } };

  const cite = (turnIdx: number) => (id: string) => {
    setActive(turnIdx); setHl(id);
    if (desktop) setPanelOpen(true); else setSheetOpen(true);
    setTimeout(() => { document.getElementById(`src-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" }); }, 150);
    setTimeout(() => setHl(null), 2000);
  };

  async function toggleSave() {
    if (!cid) return; const v = !saved; setSaved(v);
    try { await Api.patchConversation(cid, { saved: v }); } catch { setSaved(!v); }
  }
  async function copy(t: Turn) {
    if (!t.answer) return;
    await navigator.clipboard.writeText(answerToMarkdown(t.question, t.answer, t.sources));
    setCopied(true); setTimeout(() => setCopied(false), 1500);
  }

  const activeTurn = turns[active];
  const sources = activeTurn?.sources ?? [];
  const busy = turns.some((t) => t.streaming);

  const input_ = (
    <div className="mx-auto w-full max-w-3xl px-4 pb-4">
      <div className="flex items-end gap-2 rounded-2xl border border-line bg-white p-2 shadow-sm focus-within:ring-2 focus-within:ring-brand">
        <textarea ref={ta} rows={1} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={onKey}
          aria-label="Research question" placeholder="Ask an Australian tax question"
          className="max-h-[200px] min-h-[44px] flex-1 resize-none bg-transparent px-3 py-3 text-[15px] outline-none placeholder:text-muted focus-visible:ring-0 focus-visible:ring-offset-0" />
        <Button size="icon" onClick={() => send(input)} disabled={busy || !input.trim()} aria-label="Send question" className="h-11 shrink-0"><ArrowUp className="h-4 w-4" /></Button>
      </div>
      <p className="mt-2 text-center text-xs text-muted">Enter to send, Shift+Enter for a new line. Not tax advice; verify against the cited sources.</p>
    </div>
  );

  if (loading) return <div className="p-8"><Loading /></div>;
  if (loadErr) return <div className="p-8"><ErrorState message={loadErr} /></div>;

  return (
    <div className="flex h-full">
      <section className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-end gap-2 border-b border-line px-4 py-2 no-print">
          {cid && turns.some((t) => t.answer) && (
            <Button variant="outline" size="sm" onClick={toggleSave}>{saved ? <BookmarkCheck className="h-4 w-4 text-brand" /> : <Bookmark className="h-4 w-4" />}{saved ? "Saved" : "Save"}</Button>
          )}
          <Button variant="outline" size="sm" onClick={() => (desktop ? setPanelOpen(!panelOpen) : setSheetOpen(true))}>
            {desktop && panelOpen ? <PanelRightClose className="h-4 w-4" /> : <PanelRightOpen className="h-4 w-4" />}Sources{sources.length ? ` (${sources.length})` : ""}
          </Button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          {turns.length === 0 ? (
            <div className="mx-auto flex min-h-full max-w-3xl flex-col justify-center px-4 py-10">
              <h1 className="text-3xl font-medium tracking-tight sm:text-4xl">What would you like to research?</h1>
              <p className="mt-2 text-muted">Answers are grounded in legislation, ATO guidance and case law, with every claim traced to a source.</p>
              <ul className="mt-8 space-y-2">
                {SUGGESTED.map((q) => (
                  <li key={q}><button onClick={() => send(q)} className="min-h-[44px] w-full rounded-2xl border border-line px-4 py-3 text-left text-sm hover:bg-paper">{q}</button></li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="mx-auto max-w-3xl space-y-10 px-4 py-8">
              {turns.map((t, i) => (
                <TurnView key={t.id} t={t} onCite={cite(i)} onCopy={() => copy(t)} copied={copied} />
              ))}
              <div ref={bottom} />
            </div>
          )}
        </div>
        {input_}
      </section>

      {desktop && panelOpen && (
        <aside className="hidden w-[380px] shrink-0 overflow-y-auto border-l border-line bg-paper p-4 lg:block no-print" aria-label="Sources">
          <h2 className="mb-3 text-sm font-medium">Sources{sources.length ? ` (${sources.length})` : ""}</h2>
          <SourceList sources={sources} highlight={hl} />
        </aside>
      )}
      {!desktop && (
        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetContent side="bottom" title="Sources" className="bg-paper p-4">
            <h2 className="mb-3 text-sm font-medium">Sources{sources.length ? ` (${sources.length})` : ""}</h2>
            <SourceList sources={sources} highlight={hl} />
          </SheetContent>
        </Sheet>
      )}
    </div>
  );
}

function TurnView({ t, onCite, onCopy, copied }: { t: Turn; onCite: (id: string) => void; onCopy: () => void; copied: boolean }) {
  const a = t.answer;
  const secs = a ? [...a.sections].sort((x, y) => SECTION_ORDER.indexOf(x.key) - SECTION_ORDER.indexOf(y.key)) : [];
  const used = a ? t.sources.filter((s) => a.citations_used.includes(s.id)) : [];
  return (
    <article>
      <h2 className="font-heading text-xl font-medium leading-snug">{t.question}</h2>
      {t.streaming && (
        <div className="mt-4 space-y-3 rounded-2xl border border-line bg-paper p-4">
          <Stages stage={t.stage} />
          {t.plan && <PlanChips plan={t.plan} />}
        </div>
      )}
      {t.error && <div className="mt-4"><ErrorState message={t.error} /></div>}
      {!a && t.text && <div className="mt-4"><Md text={t.text} sources={t.sources} onCite={onCite} /></div>}
      {a && (
        <div className="mt-4 space-y-5">
          {a.mode === "evidence_only" && (
            <div role="note" className="flex gap-3 rounded-2xl bg-mist px-4 py-3 text-sm text-brand">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              <p>Evidence pack: no model key configured, so the retrieved authorities are shown without written analysis. Add a key in Settings.</p>
            </div>
          )}
          {t.plan && <PlanChips plan={t.plan} />}
          <VerificationBar a={a} />
          {secs.map((s) => (
            <section key={s.key} className="rounded-2xl border border-line p-5">
              <h3 className="mb-1 text-base font-medium">{s.title}</h3>
              <Md text={s.markdown} sources={t.sources} onCite={onCite} unsupported={a.verification.unsupported} />
            </section>
          ))}
          <section className="rounded-2xl border border-line p-5">
            <h3 className="mb-2 text-base font-medium">Sources and Citations</h3>
            {used.length === 0 ? <p className="text-sm text-muted">No sources were cited.</p> : (
              <ol className="space-y-1.5 text-sm">
                {used.map((s) => (
                  <li key={s.id} className="flex gap-2"><button onClick={() => onCite(s.id)} className="shrink-0 rounded-full bg-mist px-2 text-xs font-semibold text-brand">{s.id}</button><span>{s.title}<span className="text-muted"> · {s.citation}{s.anchor ? `, ${s.anchor}` : ""}</span></span></li>
                ))}
              </ol>
            )}
          </section>
          <div className="flex flex-wrap gap-2 no-print">
            <Button variant="outline" size="sm" onClick={onCopy}>{copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}{copied ? "Copied" : "Copy answer"}</Button>
            <Button variant="outline" size="sm" onClick={() => window.open(`/research/${a.conversation_id}/print`, "_blank")}><FileDown className="h-4 w-4" />Export to PDF</Button>
          </div>
        </div>
      )}
    </article>
  );
}

function VerificationBar({ a }: { a: Answer }) {
  const v = a.verification;
  const conf = { high: "text-emerald-800 bg-emerald-50", medium: "text-amber-800 bg-amber-50", low: "text-red-700 bg-red-50" }[a.confidence];
  return (
    <div className="rounded-2xl border border-line p-4 text-sm">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span>{v.verified} of {v.total_claims} claims verified</span><span className="text-muted">·</span>
        <span>coverage {Math.round(v.coverage * 100)}%</span><span className="text-muted">·</span>
        <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", conf)}>confidence {a.confidence}</span>
      </div>
      {a.warnings.length > 0 && (
        <ul className="mt-2 space-y-1">{a.warnings.map((w, i) => <li key={i} className="flex gap-2 text-amber-800"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />{w}</li>)}</ul>
      )}
      {v.unsupported.length > 0 && (
        <details className="mt-2"><summary className="cursor-pointer text-amber-800">{v.unsupported.length} unsupported claim{v.unsupported.length > 1 ? "s" : ""}</summary>
          <ul className="mt-1 space-y-1 text-xs">{v.unsupported.map((u, i) => <li key={i}><span className="rounded bg-amber-100 px-1 text-amber-900">{u.text}</span> <span className="text-muted">{u.reason}</span></li>)}</ul>
        </details>
      )}
    </div>
  );
}
