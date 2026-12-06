import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Plan } from "@/lib/api";
const STAGES = [["classify", "Classifying"], ["plan", "Planning"], ["retrieve", "Retrieving"], ["rerank", "Reranking"], ["generate", "Generating"], ["verify", "Verifying"]] as const;
export function Stages({ stage }: { stage: string }) {
  const idx = STAGES.findIndex(([k]) => k === stage);
  return (
    <ol className="flex flex-wrap gap-x-4 gap-y-1 text-xs" aria-label="Research progress" aria-live="polite">
      {STAGES.map(([k, label], i) => {
        const done = idx > i || stage === "done"; const cur = idx === i;
        return (
          <li key={k} className={cn("flex items-center gap-1.5", done ? "text-brand" : cur ? "font-medium text-ink" : "text-muted")}>
            {done ? <Check className="h-3 w-3" /> : <span className={cn("h-2 w-2 rounded-full", cur ? "animate-pulse bg-brand" : "bg-line")} />}{label}
          </li>
        );
      })}
    </ol>
  );
}
export function PlanChips({ plan }: { plan: Plan }) {
  const chips = [plan.domain, ...(plan.provisions || [])].filter(Boolean);
  return <div className="flex flex-wrap gap-1.5">{chips.map((c, i) => <span key={i} className={cn("rounded-full border px-2.5 py-0.5 text-xs", i === 0 ? "border-transparent bg-mist text-brand" : "border-line bg-paper")}>{c}</span>)}</div>;
}
