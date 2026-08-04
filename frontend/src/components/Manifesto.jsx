import { Reveal } from "./motion";

const CHAPTERS = [
  {
    n: "01",
    title: "Fragmentation",
    copy: "Close tasks live in one tool. Reconciliations in another. Documentation in a third. The answers live in someone's head.",
  },
  {
    n: "02",
    title: "Manual work",
    copy: "Your best people spend their days copying numbers between systems, ticking checklists, and chasing supporting evidence.",
  },
  {
    n: "03",
    title: "Context switching",
    copy: "Every question means five tabs, two spreadsheets, and a Slack thread from March. Nothing carries context.",
  },
  {
    n: "04",
    title: "Lost knowledge",
    copy: "Why a decision was made. What a number means. How a process runs. It walks out the door with every departure.",
  },
];

export default function Manifesto() {
  return (
    <section className="bg-cream py-24 md:py-32" data-testid="problem-section">
      <div className="mx-auto max-w-7xl px-5 md:px-8 grid gap-16 lg:grid-cols-2">
        <div className="lg:sticky lg:top-28 self-start">
          <Reveal>
            <p className="text-xs md:text-sm uppercase tracking-[0.22em] font-semibold text-brand">
              The problem
            </p>
          </Reveal>
          <Reveal delay={0.08}>
            <h2 className="mt-5 font-display text-3xl md:text-5xl leading-[1.05] tracking-tight font-medium text-ink">
              Finance work is broken. Not because of the people — because of
              the tools.
            </h2>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="mt-6 text-base md:text-lg leading-relaxed text-ink/60 max-w-md">
              The modern finance stack is a dozen disconnected products held
              together by spreadsheets and memory. The cost shows up every
              month-end.
            </p>
          </Reveal>
        </div>
        <div className="space-y-14">
          {CHAPTERS.map((c, i) => (
            <Reveal key={c.n} delay={i * 0.05}>
              <div className="group border-t border-ink/10 pt-8" data-testid={`manifesto-chapter-${c.n}`}>
                <span className="font-display text-sm font-semibold text-brand">
                  {c.n}
                </span>
                <h3 className="mt-3 font-display text-2xl md:text-3xl tracking-tight text-ink transition-colors duration-300 group-hover:text-brand">
                  {c.title}
                </h3>
                <p className="mt-3 text-base md:text-lg leading-relaxed text-ink/60 max-w-lg">
                  {c.copy}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
