import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: { ink: "#0A0A0A", paper: "#F9F9F8", brand: "#05483F", mist: "#EAF3F1", line: "#E5E5E3", muted: "#737373" },
      fontFamily: { heading: ["var(--font-outfit)", "sans-serif"], sans: ["var(--font-manrope)", "system-ui", "sans-serif"] },
      borderRadius: { "2xl": "1rem" },
    },
  },
  plugins: [],
};
export default config;
