import type { Metadata } from "next";
import { Outfit, Manrope } from "next/font/google";
import "./globals.css";
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope" });
export const metadata: Metadata = { title: "Vert Tax Research", description: "Australian tax research with verifiable citations" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en-AU" className={`${outfit.variable} ${manrope.variable}`}><body>{children}</body></html>;
}
