import type { MetadataRoute } from "next";
import { SITE } from "./seo";
import { services } from "./services-data";

export const dynamic = "force-static";

/** Every real page; the /lab design options are left out and marked noindex. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: [string, number, MetadataRoute.Sitemap[number]["changeFrequency"]][] = [
    ["/", 1, "hourly"],
    ["/map", 0.9, "hourly"],
    ["/results", 0.8, "monthly"],
    ["/services", 0.7, "hourly"],
    ["/assistant", 0.6, "daily"],
    ["/methods", 0.6, "monthly"],
    ["/status", 0.3, "hourly"],
  ];
  return [
    ...pages.map(([path, priority, changeFrequency]) => ({ url: `${SITE}${path}`, priority, changeFrequency })),
    ...services.map((s) => ({ url: `${SITE}/services/${s.slug}`, priority: 0.4, changeFrequency: "hourly" as const })),
  ];
}
