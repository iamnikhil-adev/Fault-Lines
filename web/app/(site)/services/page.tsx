import { meta } from "../../seo";
import { services } from "../../services-data";
import { Directory } from "./directory";

export const metadata = meta(
  "Services",
  `All ${services.length} status pages the collector reads, by category, with each one's open incidents right now.`,
  "/services",
);

export default function Services() {
  return <Directory />;
}
