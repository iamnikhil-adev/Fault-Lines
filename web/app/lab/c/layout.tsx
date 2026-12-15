import type { Metadata } from "next";
import { Fraunces, Hanken_Grotesk, IBM_Plex_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { Shell } from "../_kit/Shell";
import "../_kit/dx.css";
import "../_kit/c.css";

const f0 = Fraunces({ subsets: ["latin"], style: ["normal", "italic"], axes: ["SOFT", "WONK", "opsz"], variable: "--f-display", display: "swap" });
const f1 = Hanken_Grotesk({ subsets: ["latin"], variable: "--f-body", display: "swap" });
const f2 = IBM_Plex_Mono({ subsets: ["latin"], weight: "400", variable: "--f-mono", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Fault Lines, option C (Core)", template: "%s, Fault Lines C" },
  robots: { index: false, follow: false },
  icons: { icon: "/lab-icons/c.svg", apple: "/lab-icons/c-180.png" },
};

/** Option C, Core. The script sets the theme before paint: the saved choice, else dark. */
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className={`dx ${f0.variable} ${f1.variable} ${f2.variable}`} data-dir="c" data-theme="dark" suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: "(function(){var e=document.currentScript.parentElement,t=null;try{t=localStorage.getItem('fl-theme')}catch(_){}e.dataset.theme=t||'dark'})()" }} />
      <Shell dir="c">{children}</Shell>
    </div>
  );
}
