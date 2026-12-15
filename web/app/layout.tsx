import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { SITE } from "./seo";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  applicationName: "Fault Lines",
  authors: [{ name: "Nikhil", url: "https://github.com/iamnikhil-adev" }],
  icons: { icon: [{ url: "/icon.svg", type: "image/svg+xml" }], apple: "/icons/apple-180.png" },
  manifest: "/site.webmanifest",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f1113",
};

/** Bare document; the site's pages get their header and footer from (site)/layout, the lab options from theirs. */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
