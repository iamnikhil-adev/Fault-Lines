import type { Metadata } from "next";
import { Fraunces, Hanken_Grotesk, IBM_Plex_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { Shell } from "../_kit/Shell";
import "../_kit/dx.css";
import "../_kit/c.css";
import "../_kit/e.css";

const f0 = Fraunces({ subsets: ["latin"], style: ["normal", "italic"], axes: ["SOFT", "WONK", "opsz"], variable: "--f-display", display: "swap" });
const f1 = Hanken_Grotesk({ subsets: ["latin"], variable: "--f-body", display: "swap" });
const f2 = IBM_Plex_Mono({ subsets: ["latin"], weight: "400", variable: "--f-mono", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Fault Lines, option E (Seam)", template: "%s, Fault Lines E" },
  robots: { index: false, follow: false },
  manifest: "/lab-icons/e.webmanifest",
  icons: { icon: "/lab-icons/e.svg", apple: "/lab-icons/e-180.png" },
};

/** Option E, Seam: the merge of C and D. The script sets the theme before paint: the saved choice, else dark. */
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className={`dx ${f0.variable} ${f1.variable} ${f2.variable}`} data-dir="e" data-theme="dark" suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: "(function(){var e=document.currentScript.parentElement,t=null;try{t=localStorage.getItem('fl-theme')}catch(_){}e.dataset.theme=t||'dark'})()" }} />
      <Shell dir="e">{children}</Shell>
    </div>
  );
}
