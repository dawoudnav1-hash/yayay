import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  Sparkles,
  Inbox,
  Home,
  LayoutGrid,
  MonitorDot,
  Landmark,
  CheckCircle2,
  Plus,
  FileSpreadsheet,
  FileText,
} from "lucide-react";
import { MaskedLine, Reveal, EASE } from "./motion";

const MiniCard = ({ status, title, sub, attention, files }) => (
  <div
    className={`rounded-lg border bg-white p-2.5 text-left shadow-[0_2px_10px_rgb(0,0,0,0.03)] ${
      attention ? "border-red-200" : "border-line"
    }`}
  >
    <div className="flex items-center gap-1.5">
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          attention ? "bg-red-500 pulse-dot" : "bg-brand"
        }`}
      />
      <span className="text-[8px] text-ink/40">{status}</span>
    </div>
    <p className="mt-1 text-[10px] font-semibold leading-snug text-ink">{title}</p>
    <p className="text-[8px] text-ink/45">{sub}</p>
    {files && (
      <div className="mt-1.5 space-y-1">
        {files.map((f) => (
          <div
            key={f.name}
            className="flex items-center gap-1 rounded border border-line px-1.5 py-0.5"
          >
            {f.type === "pdf" ? (
              <FileText className="h-2 w-2 text-red-500" />
            ) : (
              <FileSpreadsheet className="h-2 w-2 text-brand" />
            )}
            <span className="text-[7px] text-ink/55 truncate">{f.name}</span>
          </div>
        ))}
      </div>
    )}
  </div>
);

const ProductMock = () => (
  <div
    className="relative overflow-hidden rounded-2xl border border-line bg-white shadow-[0_30px_80px_rgb(0,0,0,0.10)]"
    data-testid="hero-product-mock"
  >
    <div className="flex">
      <div className="hidden sm:flex w-36 shrink-0 flex-col bg-ink p-3 text-white/70">
        <div className="flex items-center gap-1.5 px-1">
          <span className="h-4 w-4 rounded bg-white/15 grid place-items-center text-[9px] font-bold text-white">
            V
          </span>
          <span className="text-[11px] font-semibold text-white">Vert</span>
        </div>
        <div className="mt-4 space-y-1 text-[9px]">
          {[
            { icon: Home, label: "Command", active: true },
            { icon: LayoutGrid, label: "Spaces" },
            { icon: MonitorDot, label: "Monitor" },
            { icon: Landmark, label: "Financials" },
            { icon: CheckCircle2, label: "Close" },
          ].map((n) => (
            <div
              key={n.label}
              className={`flex items-center gap-1.5 rounded-md px-2 py-1.5 ${
                n.active ? "bg-white/10 text-white" : ""
              }`}
            >
              <n.icon className="h-2.5 w-2.5" />
              {n.label}
            </div>
          ))}
        </div>
        <div className="mt-auto flex items-center gap-1 rounded-md bg-white text-ink px-2 py-1.5 text-[9px] font-medium">
          <Plus className="h-2.5 w-2.5" /> New Chat
        </div>
      </div>
      <div className="flex-1 bg-paper p-3 md:p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="font-display text-sm md:text-base font-semibold text-ink">
            Good morning, Alex.
          </p>
          <div className="flex items-center gap-1.5">
            <span className="flex items-center gap-1 rounded-md border border-line bg-white px-2 py-1 text-[9px] font-medium text-ink/70">
              <Sparkles className="h-2.5 w-2.5" /> Ask Vert
            </span>
            <span className="flex items-center gap-1 rounded-md border border-line bg-white px-2 py-1 text-[9px] font-medium text-ink/70">
              <Inbox className="h-2.5 w-2.5" /> Inbox (4)
            </span>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <div className="space-y-2">
            <p className="text-[9px] font-semibold text-ink/50">
              In Progress <span className="text-ink/30">6</span>
            </p>
            <MiniCard
              status="now"
              title="Prepare 13-Week Cash Flow Projection"
              sub="Brevard Logistics"
            />
            <MiniCard
              status="now"
              title="Book Payroll Journal Entry"
              sub="Sable Creek Properties LLC"
            />
          </div>
          <div className="space-y-2">
            <p className="text-[9px] font-semibold text-red-500">
              Needs Attention <span className="text-ink/30">1</span>
            </p>
            <MiniCard
              attention
              status="30m ago"
              title="Perform Three-Way Match"
              sub="Missing receiving report for PO 44872. Upload or confirm receipt."
            />
            <MiniCard
              status="1h ago"
              title="Reconcile Operating Account"
              sub="214 of 218 transactions matched"
            />
          </div>
          <div className="space-y-2">
            <p className="text-[9px] font-semibold text-brand">
              Ready for Review <span className="text-ink/30">3</span>
            </p>
            <MiniCard
              status="1h ago"
              title="Create Monthly Reporting Pack for Board Review"
              sub="Brevard Logistics"
              files={[
                { name: "Monthly_Reporting_Pack.xlsx" },
                { name: "Board_Memo_Jan2025.pdf", type: "pdf" },
              ]}
            />
            <MiniCard
              status="3h ago"
              title="Perform Audit Disclosure Checklist"
              sub="Pinelith Construction Co."
            />
          </div>
        </div>
      </div>
    </div>
  </div>
);

export default function Hero({ onBookDemo }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const mockY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const bgY = useTransform(scrollYProgress, [0, 1], [0, -60]);

  return (
    <section id="top" ref={ref} className="relative overflow-hidden pt-36 md:pt-44 pb-16 md:pb-24 grain">
      <motion.div
        aria-hidden
        style={{ y: bgY }}
        className="pointer-events-none absolute -top-32 right-[-10%] h-[480px] w-[480px] rounded-full bg-brand-mist blur-3xl opacity-70"
      />
      <div className="relative mx-auto max-w-7xl px-5 md:px-8">
        <Reveal>
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-1.5 text-xs md:text-sm font-medium text-ink/70" data-testid="hero-overline">
            <span className="h-1.5 w-1.5 rounded-full bg-brand" />
            The AI Finance Workspace
          </p>
        </Reveal>
        <h1 className="mt-8 font-display font-medium tracking-tighter text-ink text-5xl sm:text-6xl lg:text-[5.5rem] leading-[0.98] max-w-5xl" data-testid="hero-headline">
          <MaskedLine delay={0.25}>The AI workspace</MaskedLine>
          <MaskedLine delay={0.37}>
            finance <span className="text-brand">runs on.</span>
          </MaskedLine>
        </h1>
        <div className="mt-8 grid lg:grid-cols-2 gap-10 items-end">
          <Reveal delay={0.55}>
            <p className="text-base md:text-lg leading-relaxed text-ink/65 max-w-xl" data-testid="hero-subcopy">
              Vert gives your finance team AI teammates that close the books,
              reconcile accounts, build reports, and answer any finance
              question — inside one workspace, with your approval and a
              complete audit trail.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                onClick={onBookDemo}
                data-testid="hero-book-demo-btn"
                className="group inline-flex items-center gap-2 rounded-full bg-ink text-white font-medium px-7 py-3.5 text-sm md:text-base transition-colors duration-300 hover:bg-brand active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
              >
                Book a demo
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </button>
              <a
                href="#how-it-works"
                data-testid="hero-how-it-works-btn"
                className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white text-ink font-medium px-7 py-3.5 text-sm md:text-base transition-colors duration-300 hover:border-ink/40 active:scale-[0.97]"
              >
                See how it works
              </a>
            </div>
            <p className="mt-6 text-sm text-ink/45" data-testid="hero-trust-statement">
              Built for controllers, FP&amp;A, and CFOs at mid-market
              companies. Human approval on every critical action.
            </p>
          </Reveal>
          <motion.div
            initial={{ opacity: 0, y: 60, rotate: 1 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            transition={{ duration: 1.1, delay: 0.65, ease: EASE }}
            style={{ y: mockY }}
            className="relative"
          >
            <ProductMock />
            <p className="mt-3 text-[11px] text-ink/35 text-right pr-1">
              The Vert command workspace
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
