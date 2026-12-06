"use client";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Logo } from "@/components/logo";

function Form() {
  const router = useRouter(); const sp = useSearchParams();
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr(null);
    try { await Api.login(email, password); router.replace(sp.get("next") || "/research"); router.refresh(); }
    catch (x: any) { setErr(x.message || "Sign in failed"); setBusy(false); }
  }
  return (
    <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-2xl border border-line bg-white p-8">
      <Logo />
      <h1 className="pt-4 text-2xl font-medium tracking-tight">Sign in</h1>
      <div className="space-y-1.5"><label htmlFor="email" className="text-sm text-muted">Email</label>
        <Input id="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
      <div className="space-y-1.5"><label htmlFor="pw" className="text-sm text-muted">Password</label>
        <Input id="pw" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></div>
      {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
      <Button type="submit" className="w-full" disabled={busy}>{busy ? "Signing in" : "Sign in"}</Button>
    </form>
  );
}
export default function Login() {
  return <main className="flex min-h-screen items-center justify-center bg-paper p-4"><Suspense><Form /></Suspense></main>;
}
