import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import type { ReactNode } from "react";
import { Shell } from "../_kit/Shell";
import "../_kit/dx.css";
import "../_kit/a.css";

const f0 = Instrument_Serif({ weight: "400", style: ["normal", "italic"], subsets: ["latin"], variable: "--f-display", display: "swap" });
const f1 = Geist({ subsets: ["latin"], variable: "--f-body", display: "swap" });
const f2 = Geist_Mono({ subsets: ["latin"], variable: "--f-mono", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Fault Lines, option A (Plate)", template: "%s, Fault Lines A" },
  robots: { index: false, follow: false },
  icons: { icon: "/lab-icons/a.svg", apple: "/lab-icons/a-180.png" },
};

/** Option A, Plate. The script sets the theme before paint: the saved choice, else light. */
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className={`dx ${f0.variable} ${f1.variable} ${f2.variable}`} data-dir="a" data-theme="light" suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: "(function(){var e=document.currentScript.parentElement,t=null;try{t=localStorage.getItem('fl-theme')}catch(_){}e.dataset.theme=t||'light'})()" }} />
      <Shell dir="a">{children}</Shell>
    </div>
  );
}
