import type { Metadata } from "next";
import { Results } from "../../_kit/Results";

export const metadata: Metadata = { title: "Results" };

export default function Page() {
  return <Results />;
}
