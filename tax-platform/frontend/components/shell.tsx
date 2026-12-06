"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import { BookOpen, Bookmark, FileText, Gavel, History, LogOut, Menu, Plus, Scale, Settings, Shield } from "lucide-react";
import { Api, type User } from "@/lib/api";
import { Logo } from "./logo";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { cn } from "@/lib/utils";

const UserCtx = createContext<User | null>(null);
export const useUser = () => useContext(UserCtx);

const NAV = [
  { href: "/research", label: "New Research", icon: Plus },
  { href: "/history", label: "Research History", icon: History },
  { href: "/saved", label: "Saved Research", icon: Bookmark },
  { href: "/library", label: "Knowledge Library", icon: BookOpen },
  { href: "/legislation", label: "Legislation", icon: Scale },
  { href: "/rulings", label: "ATO Rulings", icon: FileText },
  { href: "/cases", label: "Case Law", icon: Gavel },
];

function Item({ href, label, icon: Icon, active, onClick }: { href: string; label: string; icon: any; active: boolean; onClick?: () => void }) {
  return (
    <Link href={href} onClick={onClick} aria-current={active ? "page" : undefined}
      className={cn("flex min-h-[44px] items-center gap-3 rounded-xl px-3 text-sm transition-colors", active ? "bg-white text-ink font-medium border border-line" : "text-ink/70 hover:bg-white border border-transparent")}>
      <Icon className="h-4 w-4" />{label}
    </Link>
  );
}

function SidebarBody({ user, onNav }: { user: User | null; onNav?: () => void }) {
  const path = usePathname(); const router = useRouter();
  const active = (h: string) => (h === "/research" ? path === "/research" || path.startsWith("/research/") : path.startsWith(h));
  return (
    <div className="flex h-full flex-col bg-paper p-3">
      <div className="px-2 py-3"><Logo /></div>
      <nav className="mt-3 flex flex-1 flex-col gap-1" aria-label="Primary">
        {NAV.map((n) => <Item key={n.href} {...n} active={active(n.href)} onClick={onNav} />)}
      </nav>
      <div className="flex flex-col gap-1 border-t border-line pt-3">
        {user?.role === "admin" && <Item href="/admin" label="Admin" icon={Shield} active={active("/admin")} onClick={onNav} />}
        <Item href="/settings" label="Settings" icon={Settings} active={active("/settings")} onClick={onNav} />
        <Popover>
          <PopoverTrigger className="mt-1 flex min-h-[44px] items-center gap-3 rounded-xl px-3 text-left hover:bg-white">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-mist text-xs font-medium text-brand">{(user?.email || "?")[0].toUpperCase()}</span>
            <span className="min-w-0 flex-1 truncate text-sm">{user?.email}</span>
          </PopoverTrigger>
          <PopoverContent side="top" align="start" className="w-56 p-2">
            <p className="px-2 py-1 text-xs text-muted">Signed in as {user?.role}</p>
            <button className="flex min-h-[44px] w-full items-center gap-2 rounded-lg px-2 text-sm hover:bg-paper"
              onClick={async () => { await Api.logout().catch(() => {}); router.replace("/login"); router.refresh(); }}>
              <LogOut className="h-4 w-4" />Sign out
            </button>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => { Api.me().then(setUser).catch(() => {}); }, []);
  return (
    <UserCtx.Provider value={user}>
      <div className="flex h-screen overflow-hidden">
        <aside className="hidden w-64 shrink-0 border-r border-line md:block no-print"><SidebarBody user={user} /></aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center gap-2 border-b border-line px-3 py-2 md:hidden no-print">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger aria-label="Open menu" className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-paper"><Menu className="h-5 w-5" /></SheetTrigger>
              <SheetContent side="left" title="Navigation"><SidebarBody user={user} onNav={() => setOpen(false)} /></SheetContent>
            </Sheet>
            <Logo />
          </header>
          <main className="min-h-0 flex-1 overflow-y-auto">{children}</main>
        </div>
      </div>
    </UserCtx.Provider>
  );
}
