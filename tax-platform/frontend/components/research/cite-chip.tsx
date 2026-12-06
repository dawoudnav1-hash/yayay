"use client";
import { useRef, useState } from "react";
import type { Source } from "@/lib/api";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover";

export function CiteChip({ id, source, onClick }: { id: string; source?: Source; onClick: () => void }) {
  const [open, setOpen] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  const show = () => { clearTimeout(t.current); setOpen(true); };
  const hide = () => { t.current = setTimeout(() => setOpen(false), 120); };
  return (
    <Popover open={open && !!source} onOpenChange={setOpen}>
      <PopoverAnchor asChild>
        <button type="button" onClick={onClick} onMouseEnter={show} onMouseLeave={hide} onFocus={show} onBlur={hide}
          className="mx-0.5 inline-flex min-h-[22px] min-w-[28px] items-center justify-center rounded-full bg-mist px-1.5 align-baseline text-[11px] font-semibold text-brand hover:bg-brand hover:text-white">
          {id}
        </button>
      </PopoverAnchor>
      {source && (
        <PopoverContent onMouseEnter={show} onMouseLeave={hide} onOpenAutoFocus={(e) => e.preventDefault()}>
          <p className="font-heading text-sm font-medium leading-snug">{source.title}</p>
          <p className="mt-0.5 text-xs text-muted">{source.citation}{source.anchor ? ` · ${source.anchor}` : ""}</p>
          <p className="mt-2 text-xs leading-relaxed text-ink/80">{source.passage.slice(0, 300)}{source.passage.length > 300 ? "…" : ""}</p>
        </PopoverContent>
      )}
    </Popover>
  );
}
