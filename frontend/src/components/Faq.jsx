import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./ui/accordion";
import { Reveal, SectionHeading } from "./motion";

const FAQS = [
  {
    q: "How is Vert different from our accounting software?",
    a: "Your accounting software records what happened. Vert is the workspace on top of it where work actually gets done — close tasks, reconciliations, analysis, documentation. Vert reads and writes to your ERP, so you keep your system of record and lose the busywork around it.",
  },
  {
    q: "How accurate is it?",
    a: "Every answer Vert gives is grounded in your actual data and cites its sources. Every action queues for human approval before anything critical posts. If Vert can't verify something, it flags it instead of guessing.",
  },
  {
    q: "Will Vert replace our finance team?",
    a: "No. Vert removes the repetitive work — matching, chasing, documenting, copying numbers between systems — so your team spends its time on judgment. Controllers still control. Vert does the legwork and shows its work.",
  },
  {
    q: "What does implementation look like?",
    a: "Connect your ERP, banks, billing, and payroll in days. Vert learns your chart of accounts, policies, and history as it works. Most teams run their first month-end close in Vert within one month.",
  },
  {
    q: "Which systems does Vert integrate with?",
    a: "Major ERPs and accounting platforms, bank feeds, billing, and payroll systems — plus custom connectors for the rest. If a system holds finance data, Vert can work with it.",
  },
  {
    q: "How is our data protected?",
    a: "Encryption in transit and at rest, least-privilege access, granular permissions, and a complete audit trail of every read and write. Your data is never used to train shared models.",
  },
  {
    q: "How is Vert priced?",
    a: "A flat per-workspace price based on team size and entities — predictable, and typically lower than the combined cost of the point tools, spreadsheets, and hours it replaces. Book a demo and we'll map it to your team.",
  },
];

export default function Faq() {
  return (
    <section id="faq" className="bg-cream py-24 md:py-32 scroll-mt-20" data-testid="faq-section">
      <div className="mx-auto max-w-7xl px-5 md:px-8 grid gap-14 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <SectionHeading
            overline="FAQ"
            title="Questions, answered."
            copy="The things controllers and CFOs ask us first."
            testId="faq-heading"
          />
        </div>
        <Reveal className="lg:col-span-3">
          <Accordion type="single" collapsible className="w-full" data-testid="faq-accordion">
            {FAQS.map((f, i) => (
              <AccordionItem key={i} value={`item-${i}`} className="border-ink/10">
                <AccordionTrigger
                  className="font-display text-base md:text-lg font-medium tracking-tight text-ink hover:no-underline py-6"
                  data-testid={`faq-trigger-${i + 1}`}
                >
                  {f.q}
                </AccordionTrigger>
                <AccordionContent className="text-sm md:text-base leading-relaxed text-ink/60 pr-8">
                  {f.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </div>
    </section>
  );
}
