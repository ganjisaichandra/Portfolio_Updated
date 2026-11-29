import type { Metadata, Viewport } from "next";
import { Playfair_Display, Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";
import TransitionLayer from "@/components/TransitionLayer";

// One family for the whole site: Plus Jakarta Sans (variable weight 200–800, with italics)
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", style: ["normal", "italic"], display: "swap" });
// the site typeface: a geometric grotesk (closest free match to the reference design)
const grotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-grotesk", display: "swap" });
// only for the CardLink case study's type specimen (the app's heading font)
const playfair = Playfair_Display({ subsets: ["latin"], weight: ["600"], variable: "--font-playfair", display: "swap" });

export const metadata: Metadata = {
  title: "G. S. V. Sai Chandra — AI Graphic & UI Designer",
  description:
    "Portfolio of G. S. V. Sai Chandra — AI Graphic & UI Designer crafting product experiences, design systems and AI-driven motion.",
  openGraph: {
    title: "G. S. V. Sai Chandra — AI Graphic & UI Designer",
    description: "Product design, design systems and AI-driven motion.",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#07060B" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${jakarta.variable} ${grotesk.variable} ${playfair.variable}`} suppressHydrationWarning>
      <body suppressHydrationWarning>
        {children}
        <TransitionLayer />
      </body>
    </html>
  );
}
