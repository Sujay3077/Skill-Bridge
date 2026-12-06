import { Suspense } from "react";
import type { Metadata } from "next";
import {
  Bebas_Neue,
  Cormorant_Garamond,
  Manrope,
  Oswald,
} from "next/font/google";
import "./globals.css";
import { Footer, Header } from "@/components/ui";

const bebasNeue = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-bebas",
});

const oswald = Oswald({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-oswald",
});

const manrope = Manrope({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-manrope",
});

const cormorant = Cormorant_Garamond({
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-cormorant",
});

export const metadata: Metadata = {
  title: {
    default: "SkillBridge — AI Career & Skill Development Platform",
    template: "%s · SkillBridge",
  },
  description:
    "Transparent, evidence-led career direction, skill gap analysis, and time-bound weekly roadmaps.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${bebasNeue.variable} ${oswald.variable} ${manrope.variable} ${cormorant.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-void text-linen antialiased overflow-x-hidden">
        <div className="ambient-top" aria-hidden="true" />
        <div className="ambient-bottom" aria-hidden="true" />

        <Suspense
          fallback={
            <div className="w-full max-w-[1180px] mx-auto px-3 sm:px-6 h-[70px] sm:h-[84px] border-b border-line-dark" />
          }
        >
          <Header />
        </Suspense>

        <main
          id="main-content"
          tabIndex={-1}
          className="relative z-20 flex-1 w-full outline-none"
        >
          {children}
        </main>

        <Footer />
      </body>
    </html>
  );
}
