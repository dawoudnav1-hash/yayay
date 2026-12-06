"use client";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Source } from "@/lib/api";
import { CiteChip } from "./cite-chip";

export function prepare(md: string, unsupported: string[] = []) {
  let out = md.replace(/\[(S\d+(?:\s*[,;]\s*S\d+)*)\]/g, (_m, g: string) =>
    g.split(/\s*[,;]\s*/).map((id) => `[${id}](#cite-${id})`).join(" "));
  for (const u of unsupported) {
    const t = u.trim();
    if (t.length > 8 && out.includes(t) && !t.includes("](")) out = out.replace(t, `[${t}](#unsup)`);
  }
  return out;
}

export function Md({ text, sources, onCite, unsupported }: { text: string; sources: Source[]; onCite: (id: string) => void; unsupported?: { text: string; reason: string }[] }) {
  const reasons = new Map((unsupported || []).map((u) => [u.text.trim(), u.reason]));
  return (
    <div className="prose-vert text-[15px]">
      <ReactMarkdown remarkPlugins={[remarkGfm]} urlTransform={(u) => u}
        components={{
          a: ({ href, children }) => {
            if (href?.startsWith("#cite-")) {
              const id = href.slice(6);
              return <CiteChip id={id} source={sources.find((s) => s.id === id)} onClick={() => onCite(id)} />;
            }
            if (href === "#unsup") {
              const t = String(Array.isArray(children) ? children.join("") : children);
              return <span className="rounded bg-amber-100 px-0.5 text-amber-900 underline decoration-amber-400 decoration-dotted" title={reasons.get(t) || "Not supported by the retrieved sources"}>{children}</span>;
            }
            return <a href={href} target="_blank" rel="noreferrer" className="text-brand underline">{children}</a>;
          },
        }}>
        {prepare(text, (unsupported || []).map((u) => u.text))}
      </ReactMarkdown>
    </div>
  );
}
