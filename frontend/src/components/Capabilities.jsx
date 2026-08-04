import {
  MessageSquare,
  Bot,
  CalendarCheck2,
  GitCompareArrows,
  FileBarChart2,
  BookOpenText,
  FolderCheck,
  ShieldCheck,
  Brain,
  LayoutDashboard,
  MonitorDot,
  ArrowUpRight,
} from "lucide-react";
import { Reveal, SectionHeading } from "./motion";

const BIG = [
  {
    icon: MessageSquare,
    title: "AI Financial Analyst",
    copy: "Ask any finance question — variance, margins, runway, accruals — and get an answer grounded in your actuals, with every source cited. Not a chatbot guessing. An analyst that knows your business.",
    tag: "Context, not prompts",
  },
  {
    icon: Bot,
    title: "Accounting Agents",
    copy: "Delegate close tasks, reconciliations, and journal entries to agents that execute the work — then queue it for your review. Execution, not suggestions.",
    tag: "Execution, not suggestions",
  },
];

const SMALL = [
  { icon: CalendarCheck2, title: "Month-End Close", copy: "Checklists that run themselves. Tasks assigned, executed, and tracked in one place." },
  { icon: GitCompareArrows, title: "Reconciliations", copy: "Continuous matching across banks, cards, and ledgers. Exceptions surfaced, not buried." },
  { icon: FileBarChart2, title: "Reporting", copy: "Board packs, variance analysis, and management reports generated from live data." },
  { icon: BookOpenText, title: "Journal Entries", copy: "Drafted with context and supporting evidence. Posted only after approval." },
  { icon: FolderCheck, title: "Workpapers", copy: "Prepared automatically, linked to sources, review-ready." },
  { icon: ShieldCheck, title: "Approvals", copy: "Human sign-off before anything critical touches the ledger." },
  { icon: Brain, title: "Knowledge", copy: "A shared memory of policies, decisions, and processes the whole team can query." },
  { icon: LayoutDashboard, title: "Dashboards", copy: "Live views of close progress, cash, and KPIs — no BI project required." },
  { icon: MonitorDot, title: "Monitoring", copy: "Agents watch for anomalies, missed tasks, and drift — and flag them early." },
];

export default function Capabilities() {
  return (
    <section id="capabilities" className="py-24 md:py-32 scroll-mt-20" data-testid="capabilities-section">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHeading
          overline="Capabilities"
          title="Everything finance does. In one place."
          copy="Eleven workflows, one workspace, one shared memory. Stop stitching the stack together."
          testId="capabilities-heading"
        />
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5">
          {BIG.map((c, i) => (
            <Reveal key={c.title} delay={i * 0.06} className={i === 0 ? "md:col-span-2" : ""}>
              <div
                className="group relative h-full rounded-2xl border border-line bg-white p-8 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)]"
                data-testid={`capability-card-${c.title.toLowerCase().replace(/\s+/g, "-")}`}
              >
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-mist text-brand transition-colors duration-300 group-hover:bg-brand group-hover:text-white">
                  <c.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-6 font-display text-xl md:text-2xl font-medium tracking-tight text-ink">
                  {c.title}
                </h3>
                <p className="mt-3 text-sm md:text-base leading-relaxed text-ink/55">
                  {c.copy}
                </p>
                <span className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-brand/20 bg-brand-mist px-3 py-1 text-xs font-medium text-brand">
                  {c.tag}
                  <ArrowUpRight className="h-3 w-3" />
                </span>
              </div>
            </Reveal>
          ))}
          {SMALL.map((c, i) => (
            <Reveal key={c.title} delay={(i % 3) * 0.06}>
              <div
                className="group h-full rounded-2xl border border-line bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)]"
                data-testid={`capability-card-${c.title.toLowerCase().replace(/\s+/g, "-")}`}
              >
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-mist text-brand transition-colors duration-300 group-hover:bg-brand group-hover:text-white">
                  <c.icon className="h-4.5 w-4.5" />
                </span>
                <h3 className="mt-5 font-display text-lg font-medium tracking-tight text-ink">
                  {c.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/55">{c.copy}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
