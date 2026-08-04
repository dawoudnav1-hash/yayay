import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { MessageSquare, ListChecks, ShieldCheck, FileCheck2, Sparkles } from "lucide-react";
import { Reveal, SectionHeading } from "./motion";

const POINTS = [
  {
    icon: MessageSquare,
    title: "Ask anything",
    copy: "Every answer grounded in your actuals, with sources cited.",
  },
  {
    icon: ListChecks,
    title: "Delegate the busywork",
    copy: "Agents execute reconciliations, entries, and close tasks end-to-end.",
  },
  {
    icon: ShieldCheck,
    title: "Approve before it posts",
    copy: "Nothing critical touches the ledger without a human sign-off.",
  },
  {
    icon: FileCheck2,
    title: "Everything stays documented",
    copy: "Workpapers, evidence, and decisions — captured as work happens.",
  },
];

export default function Solution() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const imgY = useTransform(scrollYProgress, [0, 1], [40, -40]);

  return (
    <section id="workspace" ref={ref} className="py-24 md:py-32 scroll-mt-20" data-testid="solution-section">
      <div className="mx-auto max-w-7xl px-5 md:px-8 grid gap-16 lg:grid-cols-2 items-center">
        <div>
          <SectionHeading
            overline="The fix"
            title="One workspace. Teammates, not tools."
            copy="Vert connects to your finance systems, learns how your business works, and works alongside your team — executing the repetitive work, answering the hard questions, and documenting everything as it goes."
            testId="solution-heading"
          />
          <div className="mt-12 space-y-8">
            {POINTS.map((p, i) => (
              <Reveal key={p.title} delay={i * 0.07}>
                <div className="flex gap-5 group" data-testid={`solution-point-${i + 1}`}>
                  <span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-mist text-brand transition-colors duration-300 group-hover:bg-brand group-hover:text-white">
                    <p.icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="font-display text-lg md:text-xl font-medium tracking-tight text-ink">
                      {p.title}
                    </h3>
                    <p className="mt-1 text-sm md:text-base text-ink/55 leading-relaxed">
                      {p.copy}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
        <motion.div style={{ y: imgY }} className="relative">
          <Reveal>
            <div className="relative overflow-hidden rounded-2xl border border-line shadow-[0_30px_80px_rgb(0,0,0,0.10)]">
              <img
                src="https://images.pexels.com/photos/7698707/pexels-photo-7698707.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
                alt="Finance team reviewing analysis in a modern office"
                className="h-[420px] md:h-[520px] w-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/30 via-transparent to-transparent" />
            </div>
          </Reveal>
          <Reveal delay={0.2} className="absolute -bottom-8 -left-4 md:-left-10 max-w-xs">
            <div className="rounded-2xl border border-line bg-white/90 backdrop-blur-xl p-5 shadow-[0_20px_40px_rgb(0,0,0,0.10)]" data-testid="solution-answer-card">
              <div className="flex items-center gap-2 text-xs font-semibold text-brand">
                <Sparkles className="h-3.5 w-3.5" /> Vert answered
              </div>
              <p className="mt-2 text-sm font-medium text-ink">
                Why did gross margin move in June?
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-ink/55">
                Down 210bps, driven by freight costs in GL 6420 and a one-time
                rebate in Q2. Sources attached.
              </p>
            </div>
          </Reveal>
        </motion.div>
      </div>
    </section>
  );
}
