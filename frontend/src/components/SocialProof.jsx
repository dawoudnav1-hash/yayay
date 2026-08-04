import { Quote } from "lucide-react";
import { Reveal } from "./motion";

const LOGOS = [
  "NORTHLOOP",
  "Caldera",
  "HALCYON",
  "Meridian & Co",
  "OSTARA",
  "Vantage",
  "Brightline",
  "Solstice Group",
];

const METRICS = [
  { value: "68%", label: "faster month-end close" },
  { value: "12 hrs", label: "saved per analyst, every week" },
  { value: "100%", label: "of actions captured in the audit trail" },
];

export default function SocialProof() {
  return (
    <section className="border-y border-line bg-white py-16 md:py-20" data-testid="social-proof-section">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <Reveal>
          <p className="text-sm text-ink/45" data-testid="social-proof-label">
            Finance teams moving their close into Vert
          </p>
        </Reveal>
      </div>
      <div className="relative mt-8 overflow-hidden" data-testid="logo-marquee">
        <div className="marquee-track flex w-max items-center gap-16 pr-16">
          {[...LOGOS, ...LOGOS].map((logo, i) => (
            <span
              key={`${logo}-${i}`}
              className="whitespace-nowrap font-display text-xl md:text-2xl font-semibold tracking-tight text-ink/35 grayscale transition-all duration-300 hover:text-ink/80 hover:grayscale-0"
              aria-hidden={i >= LOGOS.length}
            >
              {logo}
            </span>
          ))}
        </div>
        <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-white to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-white to-transparent" />
      </div>
      <div className="mx-auto mt-14 max-w-7xl px-5 md:px-8 grid gap-10 lg:grid-cols-5 items-start">
        <Reveal className="lg:col-span-3">
          <figure data-testid="customer-quote">
            <Quote className="h-6 w-6 text-brand" />
            <blockquote className="mt-4 font-display text-2xl md:text-3xl leading-snug tracking-tight text-ink">
              “Our close went from nine days to three. Vert didn’t just
              automate tasks — it gave the team their month back.”
            </blockquote>
            <figcaption className="mt-4 text-sm text-ink/50">
              Corporate Controller, mid-market logistics group
            </figcaption>
          </figure>
        </Reveal>
        <div className="lg:col-span-2 grid gap-6" data-testid="metrics-placeholders">
          {METRICS.map((m, i) => (
            <Reveal key={m.label} delay={i * 0.08}>
              <div className="flex items-baseline gap-4 border-l-2 border-brand/20 pl-5">
                <span className="font-display text-3xl md:text-4xl font-medium tracking-tight text-ink">
                  {m.value}
                </span>
                <span className="text-sm text-ink/50">{m.label}</span>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
