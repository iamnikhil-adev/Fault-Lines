// Real figures, copied from docs/results (dependency_map.json, sealed test, g3-full) and the
// results page. The lab pages only restyle them; nothing here is invented.

export type Dir = "a" | "b" | "c" | "d" | "e";

export const DIRS: { id: Dir; name: string; note: string }[] = [
  { id: "a", name: "Plate", note: "Editorial survey plate. Serif, paper, lilac." },
  { id: "b", name: "Signal", note: "Seismograph instrument. Wide mono, lime." },
  { id: "c", name: "Core", note: "Realistic 3D core sample. Soft serif, ember." },
  { id: "d", name: "Atlas", note: "Shader contour atlas. Italic serif, sage and pink." },
  { id: "e", name: "Seam", note: "The chosen design: C's black and glow, ocean blue, strata split by a red crack." },
];

export const HEAD = {
  tested: 6188,
  edges: 65,
  services: 286,
  shiftedPass: 0,
  sealedRecall: 77.1,
  sealedPrecision: 95.5,
  g3p: 0.42,
  g3lift: 1.06,
  durationN: 26877,
};

export const PER_YEAR: [string, number][] = [
  ["2018", 10],
  ["2019", 12],
  ["2020", 28],
  ["2021", 8],
  ["2022", 27],
  ["2023", 39],
  ["2024", 18],
  ["2025", 29],
];

/** Sealed test, 200 updates, 109 naming an outside provider. */
export const METHODS: { name: string; recall: number; precision: number; f1: number }[] = [
  { name: "Local language model (the gate)", recall: 77.1, precision: 95.5, f1: 0.853 },
  { name: "PyTorch classifier", recall: 82.6, precision: 86.5, f1: 0.845 },
  { name: "Keyword regex (baseline)", recall: 80.7, precision: 88.0, f1: 0.842 },
  { name: "Model with gazetteer fallback", recall: 80.7, precision: 87.1, f1: 0.838 },
];

/** Top edges of the exploratory map (60-minute window, 5% FDR), from dependency_map.json. */
export const EDGES: { up: string; down: string; hits: number; lift: number }[] = [
  { up: "Bitbucket", down: "Confluence", hits: 27, lift: 13.4 },
  { up: "Bitbucket", down: "Jira Software", hits: 28, lift: 10.6 },
  { up: "Bitbucket", down: "Jira Service Mgmt", hits: 19, lift: 8.9 },
  { up: "Mailgun", down: "Gorgias", hits: 10, lift: 7.6 },
  { up: "Linode", down: "Cloudways", hits: 14, lift: 6.1 },
  { up: "Snowflake", down: "LaunchDarkly", hits: 13, lift: 5.9 },
  { up: "Linode", down: "Infura", hits: 18, lift: 4.5 },
  { up: "Twilio", down: "Bandwidth", hits: 469, lift: 1.5 },
];

export const GATES = [
  {
    id: "G3",
    q: "Do upstream outages precede downstream outages?",
    result: "p = 0.42",
    detail: "Lift 1.06: 22 hits against 20.7 expected. The line was p < 0.05.",
    after: "The dependency map is exploratory; single edges are leads, not findings.",
  },
  {
    id: "G4",
    q: "Does the local model name the upstream?",
    result: "77.1%",
    detail: "Recall on the sealed test, 84 of 109, at 95.5% precision. The line was 80%.",
    after: "Shipped on a fallback: the gazetteer fills the model's gaps (80.7% recall).",
  },
];

export const DURATION = [
  { name: "Provider median (baseline)", c: 0.61, err: 0.897 },
  { name: "XGBoost AFT", c: 0.635, err: 0.902 },
  { name: "Hazard net", c: 0.647, err: 0.853 },
];

/** Shown only when the live feed cannot be reached, and labelled as a sample on screen. */
export const SAMPLE = [
  { service: "linode", id: "s5", title: "Connectivity issue in Frankfurt", impact: "critical", mins: 9 },
  { service: "cloudflare", id: "s2", title: "Elevated errors in Workers KV", impact: "major", mins: 18 },
  { service: "github", id: "s1", title: "Degraded performance for Actions", impact: "minor", mins: 42 },
  { service: "twilio", id: "s4", title: "SMS delivery delays to some carriers", impact: "minor", mins: 75 },
  { service: "slack", id: "s3", title: "Some users may see delays sending messages", impact: "minor", mins: 133 },
];
