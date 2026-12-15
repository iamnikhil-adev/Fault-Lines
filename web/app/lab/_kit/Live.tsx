"use client";

import { type CSSProperties, useMemo, useState } from "react";
import { LABEL, ORDER, type Open, type Sev, SevIcon, nameOf, openFor, sevOf, sortOpen, useLive } from "../../live";
import { SAMPLE } from "./data";
import { Reveal } from "./hooks";

/** The live feed; when it cannot be reached a labelled sample keeps the layout reviewable. */
export function useFeed() {
  const live = useLive();
  const sample = live.error !== null && live.open === null;
  const open = useMemo<Open[] | null>(() => {
    if (!sample) return live.open;
    const now = Date.now();
    return SAMPLE.map((s) => ({ ...s, created_at: new Date(now - s.mins * 60_000).toISOString() }));
  }, [sample, live.open]);
  const sorted = sortOpen(open ?? []);
  const counts = ORDER.map((sev) => [sev, sorted.filter((i) => sevOf(i.impact) === sev).length] as const);
  return { ...live, open, sorted, counts, sample };
}

export function Split({ counts }: { counts: readonly (readonly [Sev, number])[] }) {
  return (
    <ul className="dx-split" aria-label="Open incidents by severity">
      {counts
        .filter(([, n]) => n > 0)
        .map(([sev, n]) => (
          <li key={sev} data-sev={sev}>
            <SevIcon sev={sev} />
            <span>
              {n} {LABEL[sev].toLowerCase()}
            </span>
          </li>
        ))}
    </ul>
  );
}

export function Checked({ feed }: { feed: ReturnType<typeof useFeed> }) {
  if (feed.sample)
    return (
      <p className="dx-checked" role="status">
        Live feed unreachable from this preview. Showing a labelled sample.
      </p>
    );
  if (!feed.freshness) return <p className="dx-checked">Reading the station log…</p>;
  return (
    <p className="dx-checked">
      {feed.freshness.stale
        ? `Data may be out of date: last full check ${feed.freshness.ageMinutes ?? "?"} min ago.`
        : `Checked ${feed.freshness.ageMinutes} min ago. Updated hourly.`}
    </p>
  );
}

const FIRST = 8;

export function Ledger({ feed }: { feed: ReturnType<typeof useFeed> }) {
  const [all, setAll] = useState(false);
  if (feed.open === null) return <p className="dx-empty">Reading the station log…</p>;
  if (!feed.sorted.length) return <p className="dx-empty">Nothing is open among the tracked services right now.</p>;
  const shown = all ? feed.sorted : feed.sorted.slice(0, FIRST);
  return (
    <>
    <ul className="dx-rows" id="dx-rows">
      {shown.map((i, k) => {
        const sev = sevOf(i.impact);
        return (
          <Reveal as="li" key={`${i.service}/${i.id}`} className="dx-row" style={{ "--i": k % FIRST } as CSSProperties}>
            <span className="r-k" aria-hidden="true">
              {String(k + 1).padStart(2, "0")}
            </span>
            <p className="r-svc">{nameOf(i.service)}</p>
            <p className="r-ttl">{i.title}</p>
            <p className="r-sev" data-sev={sev}>
              <SevIcon sev={sev} />
              <span>{LABEL[sev]}</span>
            </p>
            <p className="r-age">
              {openFor(i.created_at, feed.now)}
              {feed.sample && <span className="r-sample"> sample</span>}
            </p>
          </Reveal>
        );
      })}
    </ul>
    {feed.sorted.length > FIRST && (
      <button type="button" className="dx-more" aria-expanded={all} aria-controls="dx-rows" onClick={() => setAll((a) => !a)}>
        {all ? "Show fewer" : `Show all ${feed.sorted.length}`}
      </button>
    )}
    </>
  );
}
