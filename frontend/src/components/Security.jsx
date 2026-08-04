import { ScrollText, KeyRound, ShieldCheck, Lock, Target } from "lucide-react";
import { Reveal, SectionHeading } from "./motion";

const ITEMS = [
  {
    icon: ScrollText,
    title: "Complete audit trails",
    copy: "Every action — by human or agent — is logged with sources, timestamps, and reasoning.",
  },
  {
    icon: KeyRound,
    title: "Granular permissions",
    copy: "Role-based access down to the entity, account, and workflow level.",
  },
  {
    icon: ShieldCheck,
    title: "Human approvals",
    copy: "Critical actions queue for sign-off. The ledger never moves without a person saying so.",
  },
  {
    icon: Lock,
    title: "Data privacy",
    copy: "Encrypted in transit and at rest. Your data never trains shared models.",
  },
  {
    icon: Target,
    title: "Reliable outputs",
    copy: "Every answer cites its source. If Vert can't verify it, Vert says so.",
  },
];

export default function Security() {
  return (
    <section id="security" className="py-24 md:py-32 scroll-mt-20" data-testid="security-section">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHeading
          overline="Security & trust"
          title="Trust isn't a promise. It's a feature."
          copy="Finance runs on evidence. Vert is built so you can verify everything it does."
          testId="security-heading"
        />
        <div className="mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 md:gap-5">
          {ITEMS.map((item, i) => (
            <Reveal key={item.title} delay={i * 0.06}>
              <div
                className="group h-full rounded-2xl border border-line bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)]"
                data-testid={`security-item-${i + 1}`}
              >
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-mist text-brand transition-colors duration-300 group-hover:bg-brand group-hover:text-white">
                  <item.icon className="h-4.5 w-4.5" />
                </span>
                <h3 className="mt-5 font-display text-base md:text-lg font-medium tracking-tight text-ink">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/55">{item.copy}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
