import type { Metadata } from "next";

export const SITE = "https://fault-lines-eight.vercel.app";
const OG = { url: "/og.png", width: 1200, height: 630, alt: "Fault Lines: which internet services fail together" };

/** Full metadata for one real page: unique title and description, canonical, Open Graph and Twitter card. */
export function meta(title: string, description: string, path: string): Metadata {
  const full = path === "/" ? title : `${title} · Fault Lines`;
  return {
    title: { absolute: full },
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: "Fault Lines", title: full, description, url: path, images: [OG] },
    twitter: { card: "summary_large_image", title: full, description, images: [OG.url] },
  };
}
