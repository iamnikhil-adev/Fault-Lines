import { Fraunces, Hanken_Grotesk, IBM_Plex_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { Shell } from "../lab/_kit/Shell";
import "../lab/_kit/dx.css";
import "../lab/_kit/c.css";
import "../lab/_kit/e.css";

const f0 = Fraunces({ subsets: ["latin"], style: ["normal", "italic"], axes: ["SOFT", "WONK", "opsz"], variable: "--f-display", display: "swap" });
const f1 = Hanken_Grotesk({ subsets: ["latin"], variable: "--f-body", display: "swap" });
const f2 = IBM_Plex_Mono({ subsets: ["latin"], weight: "400", variable: "--f-mono", display: "swap" });

/** The real site in design E. The script sets the theme before paint: the saved choice, else dark. */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`dx site ${f0.variable} ${f1.variable} ${f2.variable}`} data-dir="e" data-theme="dark" suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: "(function(){var e=document.currentScript.parentElement,t=null;try{t=localStorage.getItem('fl-theme')}catch(_){}e.dataset.theme=t||'dark'})()" }} />
      <Shell dir="e" site>
        {children}
      </Shell>
    </div>
  );
}
