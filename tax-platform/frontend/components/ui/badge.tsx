import { cn } from "@/lib/utils";
export function Badge({ className, ...p }: React.HTMLAttributes<HTMLSpanElement>) {
  return <span className={cn("inline-flex items-center rounded-full border border-line bg-paper px-2.5 py-0.5 text-xs text-ink/80", className)} {...p} />;
}
export const AUTH_STYLE: Record<string, string> = {
  legislation: "bg-mist text-brand border-transparent",
  binding_judicial: "bg-mist text-brand border-transparent",
  persuasive_judicial: "bg-paper text-ink/80",
  ato_public_ruling: "bg-paper text-ink/80",
  ato_non_binding: "bg-amber-50 text-amber-800 border-amber-100",
  private_ruling: "bg-amber-50 text-amber-800 border-amber-100",
  commentary: "bg-paper text-muted",
};
export function StatusPill({ status }: { status: string }) {
  const s = status === "current" ? "bg-emerald-50 text-emerald-800 border-emerald-100"
    : ["withdrawn", "superseded", "repealed"].includes(status) ? "bg-red-50 text-red-700 border-red-100"
    : "bg-neutral-100 text-muted border-transparent";
  return <Badge className={s}>{status}</Badge>;
}
