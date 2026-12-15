import type { Metadata } from "next";
import { Inter_Tight, Martian_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { Shell } from "../_kit/Shell";
import "../_kit/dx.css";
import "../_kit/b.css";

const f0 = Martian_Mono({ subsets: ["latin"], variable: "--f-display", display: "swap" });
const f1 = Inter_Tight({ subsets: ["latin"], variable: "--f-body", display: "swap" });
const f2 = Martian_Mono({ subsets: ["latin"], variable: "--f-mono", display: "swap", weight: "400" });

export const metadata: Metadata = {
  title: { default: "Fault Lines, option B (Signal)", template: "%s, Fault Lines B" },
  robots: { index: false, follow: false },
  icons: { icon: "/lab-icons/b.svg", apple: "/lab-icons/b-180.png" },
};

/** Option B, Signal. The script sets the theme before paint: the saved choice, else dark. */
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className={`dx ${f0.variable} ${f1.variable} ${f2.variable}`} data-dir="b" data-theme="dark" suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: "(function(){var e=document.currentScript.parentElement,t=null;try{t=localStorage.getItem('fl-theme')}catch(_){}e.dataset.theme=t||'dark'})()" }} />
      <Shell dir="b">{children}</Shell>
    </div>
  );
}
