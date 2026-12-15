import { Home } from "../lab/_kit/Home";
import { SITE, meta } from "../seo";
import { services } from "../services-data";

export const metadata = meta(
  "Fault Lines: which internet services fail together",
  `A live survey of ${services.length} public status pages: what is down now, which outages follow which, and how long an open incident is likely to last.`,
  "/",
);

const LD = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": `${SITE}/#site`, url: SITE, name: "Fault Lines", inLanguage: "en" },
    {
      "@type": "Dataset",
      name: "Fault Lines: disclosed incidents from public status pages",
      description: `Incident histories from the public status pages of ${services.length} internet services, read hourly, with an exploratory map of which outages follow which.`,
      url: `${SITE}/results`,
      creator: { "@type": "Person", name: "Nikhil", url: "https://github.com/iamnikhil-adev" },
      isAccessibleForFree: true,
      keywords: ["outages", "status pages", "incidents", "dependencies", "reliability"],
      sameAs: "https://github.com/iamnikhil-adev/fault-lines",
    },
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(LD) }} />
      <Home dir="e" base="" />
    </>
  );
}
