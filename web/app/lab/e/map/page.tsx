import type { Metadata } from "next";
import { MapE } from "../../_kit/E";

export const metadata: Metadata = { title: "Live map" };

export default function Page() {
  return <MapE />;
}
