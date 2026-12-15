import { meta } from "../../seo";
import { Panel } from "./panel";

export const metadata = meta(
  "Site status",
  "How fresh this site's data is, when the hourly collector last ran, and which feed the live pages are reading.",
  "/status",
);

export default function Status() {
  return (
    <main id="main" className="wrap read">
      <h1>This site&apos;s status</h1>
      <div className="prose">
        <Panel />
      </div>
    </main>
  );
}
