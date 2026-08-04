import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

const NAV = [
  { label: "Workspace", href: "#workspace" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Capabilities", href: "#capabilities" },
  { label: "Why Vert", href: "#why-vert" },
  { label: "FAQ", href: "#faq" },
];

export default function Header({ onBookDemo }) {
  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
      className="fixed top-0 inset-x-0 z-50 backdrop-blur-xl bg-white/75 border-b border-line/80"
      data-testid="site-header"
    >
      <div className="mx-auto max-w-7xl px-5 md:px-8 h-16 flex items-center justify-between">
        <a
          href="#top"
          className="flex items-center gap-2.5 group"
          data-testid="header-logo-link"
          aria-label="Vert home"
        >
          <span className="h-7 w-7 rounded-lg bg-ink text-white grid place-items-center font-display font-bold text-sm transition-colors duration-300 group-hover:bg-brand">
            V
          </span>
          <span className="font-display font-semibold text-lg tracking-tight text-ink">
            Vert
          </span>
        </a>
        <nav className="hidden lg:flex items-center gap-8" aria-label="Primary">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              data-testid={`nav-link-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
              className="text-sm font-medium text-ink/60 transition-colors duration-200 hover:text-ink"
            >
              {item.label}
            </a>
          ))}
        </nav>
        <button
          onClick={onBookDemo}
          data-testid="header-book-demo-btn"
          className="group inline-flex items-center gap-2 rounded-full bg-ink text-white text-sm font-medium pl-5 pr-4 py-2.5 transition-colors duration-300 hover:bg-brand active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
        >
          Book a demo
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
        </button>
      </div>
    </motion.header>
  );
}
