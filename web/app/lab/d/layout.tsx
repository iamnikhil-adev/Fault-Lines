import type { Metadata } from "next";
import { DM_Mono, Instrument_Sans, Newsreader } from "next/font/google";
import type { ReactNode } from "react";
import { Shell } from "../_kit/Shell";
import "../_kit/dx.css";
import "../_kit/d.css";

const f0 = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--f-display", display: "swap" });
const f1 = Instrument_Sans({ subsets: ["latin"], variable: "--f-body", display: "swap" });
const f2 = DM_Mono({ subsets: ["latin"], weight: "400", variable: "--f-mono", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Fault Lines, option D (Atlas)", template: "%s, Fault Lines D" },
  robots: { index: false, follow: false },
  icons: { icon: "/lab-icons/d.svg", apple: "/lab-icons/d-180.png" },
};

/** Option D, Atlas. The script sets the theme before paint: the saved choice, else light. */
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className={`dx ${f0.variable} ${f1.variable} ${f2.variable}`} data-dir="d" data-theme="light" suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: "(function(){var e=document.currentScript.parentElement,t=null;try{t=localStorage.getItem('fl-theme')}catch(_){}e.dataset.theme=t||'light'})()" }} />
      <Shell dir="d">{children}</Shell>
    </div>
  );
}
