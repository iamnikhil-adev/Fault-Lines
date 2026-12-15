import type { Metadata } from "next";

import { meta } from "../../../seo";
import { bySlug, services } from "../../../services-data";
import { ServiceView } from "./view";

export const dynamicParams = false;

export function generateStaticParams(): { slug: string }[] {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const s = bySlug[slug];
  const name = s?.name ?? slug;
  return meta(
    `${name} outages and status`,
    `Open incidents for ${name} right now, a link to its official status page, and its role (${s?.role ?? "service"}, ${s?.category ?? "uncategorised"}) in the Fault Lines dependency tests.`,
    `/services/${slug}`,
  );
}

export default async function Service({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ServiceView slug={slug} />;
}
