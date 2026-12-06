"use client";
import { Api } from "@/lib/api";
import { useAsync } from "@/lib/hooks";
import { useUser } from "@/components/shell";
import { Badge } from "@/components/ui/badge";
import { ErrorState, Loading, PageHeader } from "@/components/states";

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return <div className="flex items-center justify-between gap-4 py-3"><dt className="text-sm text-muted">{k}</dt><dd className="text-sm">{v}</dd></div>;
}
export default function Settings() {
  const user = useUser();
  const { data, error, loading } = useAsync(() => Api.settings(), []);
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <PageHeader title="Settings" />
      <h2 className="mb-2 text-sm font-medium">Model provider</h2>
      {loading ? <Loading /> : error ? <ErrorState message={error} /> : data && (
        <dl className="divide-y divide-line rounded-2xl border border-line px-4">
          <Row k="LLM provider" v={data.llm_provider} />
          <Row k="Reasoning model" v={data.reasoning_model || "none"} />
          <Row k="Embedding model" v={data.embedding_model} />
          <Row k="API key" v={data.has_llm_key ? <Badge className="border-transparent bg-emerald-50 text-emerald-800">Configured</Badge> : <Badge className="border-transparent bg-amber-50 text-amber-800">Not configured</Badge>} />
        </dl>
      )}
      <p className="mt-3 text-sm text-muted">API keys are set on the server through environment variables and are never entered or shown in the browser. Without a key, research returns an evidence pack of retrieved authorities.</p>
      <h2 className="mb-2 mt-8 text-sm font-medium">Profile</h2>
      <dl className="divide-y divide-line rounded-2xl border border-line px-4"><Row k="Email" v={user?.email ?? ""} /><Row k="Role" v={user?.role ?? ""} /></dl>
    </div>
  );
}
