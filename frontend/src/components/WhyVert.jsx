import { Check, Minus } from "lucide-react";
import { Reveal, SectionHeading } from "./motion";

const COLUMNS = ["Accounting software", "Generic AI chat", "Spreadsheets & BI", "Point automation"];

const ROWS = [
  { label: "Understands your business context", vals: [false, false, false, false] },
  { label: "Executes work end-to-end", vals: [false, false, false, true] },
  { label: "Answers grounded in your data", vals: [false, false, true, false] },
  { label: "Human approval built in", vals: [true, false, false, false] },
  { label: "Complete audit trail", vals: [true, false, false, false] },
  { label: "One workspace for everything", vals: [false, false, false, false] },
];

export default function WhyVert() {
  return (
    <section id="why-vert" className="bg-cream py-24 md:py-32 scroll-mt-20" data-testid="why-vert-section">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHeading
          overline="Why Vert"
          title="Not another tool. A different category."
          copy="Accounting software records the past. Generic AI guesses. Vert is the workspace where finance work actually gets done — with context, execution, and oversight."
          testId="why-vert-heading"
        />
        <Reveal delay={0.1} className="mt-16">
          <div className="overflow-x-auto rounded-2xl border border-line bg-white" data-testid="comparison-table">
            <table className="w-full min-w-[760px] text-left">
              <thead>
                <tr className="border-b border-line">
                  <th className="p-5 text-sm font-medium text-ink/45 w-[28%]">Capability</th>
                  <th className="p-5 w-[16%]">
                    <span className="inline-flex items-center gap-2 rounded-full bg-ink px-3.5 py-1.5 text-sm font-semibold text-white">
                      Vert
                    </span>
                  </th>
                  {COLUMNS.map((c) => (
                    <th key={c} className="p-5 text-sm font-medium text-ink/55">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ROWS.map((r) => (
                  <tr
                    key={r.label}
                    className="border-b border-line/70 last:border-0 transition-colors duration-200 hover:bg-brand-mist/40"
                  >
                    <td className="p-5 text-sm md:text-base font-medium text-ink">
                      {r.label}
                    </td>
                    <td className="p-5">
                      <span className="grid h-7 w-7 place-items-center rounded-full bg-brand text-white">
                        <Check className="h-4 w-4" />
                      </span>
                    </td>
                    {r.vals.map((v, i) => (
                      <td key={i} className="p-5">
                        {v ? (
                          <Check className="h-4 w-4 text-ink/40" />
                        ) : (
                          <Minus className="h-4 w-4 text-ink/25" />
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>
        <Reveal delay={0.15} className="mt-8">
          <p className="text-sm text-ink/45 max-w-xl">
            Vert doesn't replace your ERP. It's the workspace on top of it —
            where the work happens.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
