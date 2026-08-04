import { motion } from "framer-motion";

export const EASE = [0.16, 1, 0.3, 1];

export function MaskedLine({ children, delay = 0, className = "" }) {
  return (
    <span className={`block overflow-hidden pb-[0.08em] ${className}`}>
      <motion.span
        className="block will-change-transform"
        initial={{ y: "115%" }}
        animate={{ y: "0%" }}
        transition={{ duration: 0.95, delay, ease: EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
}

export function Reveal({ children, delay = 0, className = "", y = 28 }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-70px" }}
      transition={{ duration: 0.75, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeading({ overline, title, copy, dark = false, testId }) {
  return (
    <div className="max-w-3xl" data-testid={testId}>
      {overline && (
        <Reveal>
          <p
            className={`text-xs md:text-sm uppercase tracking-[0.22em] font-semibold ${
              dark ? "text-brand-mist" : "text-brand"
            }`}
          >
            {overline}
          </p>
        </Reveal>
      )}
      <Reveal delay={0.08}>
        <h2
          className={`mt-5 font-display text-3xl md:text-5xl leading-[1.05] tracking-tight font-medium ${
            dark ? "text-white" : "text-ink"
          }`}
        >
          {title}
        </h2>
      </Reveal>
      {copy && (
        <Reveal delay={0.16}>
          <p
            className={`mt-6 text-base md:text-lg leading-relaxed ${
              dark ? "text-white/70" : "text-ink/65"
            }`}
          >
            {copy}
          </p>
        </Reveal>
      )}
    </div>
  );
}
