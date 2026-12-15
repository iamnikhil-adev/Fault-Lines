import { Assistant } from "../../lab/_kit/Assistant";
import { meta } from "../../seo";

export const metadata = meta(
  "Assistant",
  "Is it upstream right now? Search six months of disclosed incidents and read hand-checked answers with their sources.",
  "/assistant",
);

export default function AssistantPage() {
  return <Assistant />;
}
