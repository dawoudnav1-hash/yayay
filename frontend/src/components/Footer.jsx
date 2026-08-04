const COLS = [
  {
    title: "Product",
    links: ["Workspace", "How it works", "Capabilities", "Security"],
    hrefs: ["#workspace", "#how-it-works", "#capabilities", "#security"],
  },
  {
    title: "Company",
    links: ["Why Vert", "FAQ", "Book a demo"],
    hrefs: ["#why-vert", "#faq", "#top"],
  },
];

export default function Footer() {
  return (
    <footer className="bg-ink text-white py-16 md:py-20" data-testid="site-footer">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="grid gap-12 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <span className="h-7 w-7 rounded-lg bg-white text-ink grid place-items-center font-display font-bold text-sm">
                V
              </span>
              <span className="font-display font-semibold text-lg tracking-tight">Vert</span>
            </div>
            <p className="mt-4 text-sm text-white/50 max-w-xs leading-relaxed">
              The AI Finance Workspace. One place where finance teams and AI
              teammates close the books, answer questions, and document
              everything.
            </p>
          </div>
          {COLS.map((col) => (
            <div key={col.title}>
              <p className="text-xs uppercase tracking-[0.2em] font-semibold text-white/40">
                {col.title}
              </p>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((l, i) => (
                  <li key={l}>
                    <a
                      href={col.hrefs[i]}
                      data-testid={`footer-link-${l.toLowerCase().replace(/\s+/g, "-")}`}
                      className="text-sm text-white/60 transition-colors duration-200 hover:text-white"
                    >
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-14 pt-8 border-t border-white/10 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <p className="text-xs text-white/35">© 2026 Vert. All rights reserved.</p>
          <p className="text-xs text-white/35">Built for finance teams.</p>
        </div>
      </div>
    </footer>
  );
}
