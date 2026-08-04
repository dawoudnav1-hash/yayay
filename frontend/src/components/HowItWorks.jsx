import { motion } from "framer-motion";
import { Reveal, SectionHeading, EASE } from "./motion";

const STEPS = [
  {
    n: "1",
    title: "Connect your finance systems",
    copy: "ERP, banks, billing, payroll. Read and write access, live in days — not an implementation quarter.",
  },
  {
    n: "2",
    title: "Vert learns your business",
    copy: "Chart of accounts, policies, entities, history. Vert works from context, not prompts.",
  },
  {
    n: "3",
    title: "Ask, automate, or delegate",
    copy: "“Why did opex spike?” gets answered and sourced. “Run the close checklist” gets done.",
  },
  {
    n: "4",
    title: "Review and approve",
    copy: "Every critical action queues for human sign-off. You stay in control of the ledger.",
  },
  {
    n: "5",
    title: "Everything stays documented",
    copy: "Every action, source, and decision lands in the audit trail — automatically.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-cream py-24 md:py-32 scroll-mt-20" data-testid="how-it-works-section">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHeading
          overline="How it works"
          title="Live in days. Trusted from day one."
          copy="Five steps between your current stack and a finance team that runs on Vert."
          testId="how-it-works-heading"
        />
        <div className="mt-16 max-w-3xl">
          {STEPS.map((s, i) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.7, delay: i * 0.04, ease: EASE }}
              className="relative flex gap-6 md:gap-8 pb-12 last:pb-0 group"
              data-testid={`how-step-${s.n}`}
            >
              {i < STEPS.length - 1 && (
                <span className="absolute left-[22px] md:left-[26px] top-14 bottom-0 w-px bg-ink/10" aria-hidden />
              )}
              <span className="relative z-10 grid h-11 w-11 md:h-[52px] md:w-[52px] shrink-0 place-items-center rounded-full border border-ink/15 bg-white font-display font-semibold text-ink transition-colors duration-300 group-hover:bg-brand group-hover:border-brand group-hover:text-white">
                {s.n}
              </span>
              <div className="pt-1.5">
                <h3 className="font-display text-xl md:text-2xl font-medium tracking-tight text-ink">
                  {s.title}
                </h3>
                <p className="mt-2 text-base md:text-lg leading-relaxed text-ink/60 max-w-xl">
                  {s.copy}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
        <Reveal delay={0.1} className="mt-14">
          <p className="text-sm text-ink/45 max-w-lg">
            Most teams run their first close in Vert within one month.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
