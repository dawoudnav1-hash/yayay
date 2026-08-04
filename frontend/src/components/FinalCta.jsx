import { ArrowRight } from "lucide-react";
import { Reveal } from "./motion";

export default function FinalCta({ onBookDemo }) {
  return (
    <section className="bg-brand py-24 md:py-32 grain relative" data-testid="final-cta-section">
      <div className="relative mx-auto max-w-7xl px-5 md:px-8">
        <Reveal>
          <p className="text-xs md:text-sm uppercase tracking-[0.22em] font-semibold text-white/60">
            Get started
          </p>
        </Reveal>
        <Reveal delay={0.08}>
          <h2 className="mt-5 font-display text-4xl md:text-6xl leading-[1.02] tracking-tighter font-medium text-white max-w-3xl" data-testid="final-cta-headline">
            Stop stitching finance together.
          </h2>
        </Reveal>
        <Reveal delay={0.16}>
          <p className="mt-6 text-base md:text-lg leading-relaxed text-white/70 max-w-xl">
            Give your team one workspace — and a set of teammates that never
            drop a task, never lose context, and never skip the audit trail.
          </p>
        </Reveal>
        <Reveal delay={0.24}>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <button
              onClick={onBookDemo}
              data-testid="final-cta-book-demo-btn"
              className="group inline-flex items-center gap-2 rounded-full bg-white text-ink font-medium px-8 py-4 text-sm md:text-base transition-colors duration-300 hover:bg-ink hover:text-white active:scale-[0.97]"
            >
              Book a demo
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
            <a
              href="#how-it-works"
              data-testid="final-cta-how-it-works-btn"
              className="inline-flex items-center gap-2 rounded-full border border-white/30 text-white font-medium px-8 py-4 text-sm md:text-base transition-colors duration-300 hover:border-white active:scale-[0.97]"
            >
              See how it works
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
