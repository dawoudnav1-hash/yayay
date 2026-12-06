import { AlertCircle, Loader2 } from "lucide-react";
export function Loading({ label = "Loading" }: { label?: string }) {
  return <div role="status" className="flex items-center gap-2 text-sm text-muted py-8"><Loader2 className="h-4 w-4 animate-spin" />{label}</div>;
}
export function ErrorState({ message }: { message: string }) {
  return <div role="alert" className="flex items-center gap-2 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700"><AlertCircle className="h-4 w-4 shrink-0" />{message}</div>;
}
export function Empty({ title, hint }: { title: string; hint?: string }) {
  return <div className="rounded-2xl border border-dashed border-line py-12 text-center"><p className="font-heading text-base">{title}</p>{hint && <p className="mt-1 text-sm text-muted">{hint}</p>}</div>;
}
export function PageHeader({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div><h1 className="text-2xl font-medium tracking-tight">{title}</h1>{sub && <p className="mt-1 text-sm text-muted">{sub}</p>}</div>
      {children}
    </div>
  );
}
