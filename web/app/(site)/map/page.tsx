import { MapE } from "../../lab/_kit/E";
import { meta } from "../../seo";

export const metadata = meta(
  "Live map",
  "Every tracked service on one ring, grouped by kind, with the 60 strongest pairs that fail together and today's open incidents marked by severity.",
  "/map",
);

export default function MapPage() {
  return <MapE />;
}
