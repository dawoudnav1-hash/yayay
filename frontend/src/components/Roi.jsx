import { Reveal, SectionHeading } from "./motion";

const STATS = [
  { value: "3×", label: "faster month-end close", note: "From nine days to three." },
  { value: "80%", label: "of reconciliation work automated", note: "Humans handle the exceptions." },
  { value: "12+", label: "hours back per analyst, weekly", note: "Judgment work, not copy-paste." },
  { value: "0", label: "undocumented actions", note: "Every step in the audit trail." },
];

export default function Roi() {
  return (
    <section className="bg-ink py-24 md:py-32 grain relative" data-testid="roi-section">
      <div className="relative mx-auto max-w-7xl px-5 md:px-8">
        <SectionHeading
          dark
          overline="The return"
          title="The math is simple."
          copy="Faster closes. Fewer errors. Full visibility. A team that spends its time on judgment instead of janitorial work — at a lower operational cost than the patchwork it replaces."
          testId="roi-heading"
        />
        <div className="mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-white/10 rounded-2xl overflow-hidden border border-white/10">
          {STATS.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.07} className="bg-ink">
              <div className="p-8 h-full transition-colors duration-300 hover:bg-white/5" data-testid={`roi-stat-${i + 1}`}>
                <p className="font-display text-5xl md:text-6xl font-medium tracking-tighter text-white">
                  {s.value}
                </p>
                <p className="mt-4 text-sm md:text-base font-medium text-white/85">
                  {s.label}
                </p>
                <p className="mt-1 text-sm text-white/45">{s.note}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
