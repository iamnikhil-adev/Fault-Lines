"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { services } from "../../services-data";
import { HeroD, RevealD } from "./Atlas";
import { HeroC } from "./Core";
import { Arrow, HeroE } from "./E";
import { type Dir, EDGES, HEAD } from "./data";
import { Count, Reveal } from "./hooks";
import { Ledger, useFeed } from "./Live";
import { HeroA, SlipA } from "./Plate";
import { CascadeB, HeroB } from "./Signal";

function Marquee() {
  const names = services.map((s) => s.name);
  const half = Math.ceil(names.length / 2);
  const row = (list: string[], rev: boolean) => (
    <div className={rev ? "mq-row rev" : "mq-row"}>
      <ul>
        {list.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>
      <ul aria-hidden="true">
        {list.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>
    </div>
  );
  return (
    <section className="marquee" aria-label="Tracked services, a sample">
      {row(names.slice(0, half), false)}
      {row(names.slice(half), true)}
    </section>
  );
}

/** Sticky cards that stack as the page scrolls; plain list without CSS. */
function StackC() {
  return (
    <section className="stack-c dx-wrap" aria-labelledby="stack-h">
      <h2 id="stack-h">The strongest pairs</h2>
      <p className="lead">Lift: how many times more often the second fails within an hour of the first than chance gives.</p>
      <ol>
        {EDGES.slice(0, 5).map((e, i) => (
          <li key={e.up + e.down} style={{ "--i": i } as CSSProperties}>
            <span className="sc-lift">{e.lift.toFixed(1)}×</span>
            <span className="sc-pair">
              {e.up} <span aria-hidden="true">→</span>
              <span className="sr"> then </span> {e.down}
            </span>
            <span className="sc-hits">{e.hits} shared outages</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Home({ dir, base = `/lab/${dir}` }: { dir: Dir; base?: string }) {
  const feed = useFeed();
  return (
    <main id="main" className="home">
      {dir === "a" && <HeroA feed={feed} />}
      {dir === "b" && <HeroB feed={feed} />}
      {dir === "c" && <HeroC feed={feed} />}
      {dir === "d" && <HeroD feed={feed} />}
      {dir === "e" && <HeroE feed={feed} base={base} />}

      <Marquee />

      {dir === "a" && <SlipA />}
      {dir === "b" && <CascadeB />}
      {(dir === "c" || dir === "e") && <StackC />}
      {dir === "d" && <RevealD />}

      <section className="ldg dx-wrap" id="open" aria-labelledby="open-h">
        <div className="sec-head">
          <h2 id="open-h">Open now</h2>
          <p className="lead">Declared and not yet resolved, refreshed every hour. Scheduled maintenance is left out.</p>
        </div>
        <Ledger feed={feed} />
      </section>

      <section className="facts dx-wrap" aria-labelledby="facts-h">
        <h2 id="facts-h" className="sr">
          Findings in three numbers
        </h2>
        <Reveal className="fact">
          <p className="f-n">
            <Count to={HEAD.edges} />
            <span className="f-of"> / {HEAD.tested.toLocaleString("en-GB")}</span>
          </p>
          <p>pairs of services fail together within an hour more often than chance, at a 5% false discovery rate.</p>
        </Reveal>
        <Reveal className="fact">
          <p className="f-n">
            <Count to={HEAD.shiftedPass} />
          </p>
          <p>pairs pass when the same series are shifted by whole weeks. The test does not invent links.</p>
        </Reveal>
        <Reveal className="fact">
          <p className="f-n">
            <Count to={HEAD.sealedRecall} decimals={1} suffix="%" />
          </p>
          <p>of upstream providers named correctly on a sealed test. Below the 80% line, and reported first.</p>
        </Reveal>
      </section>

      <section className="next dx-wrap" aria-label="Go further">
        <Link href={`${base}/results`} prefetch={false} className="next-card e-go">
          <span className="nc-k">Results</span>
          <span className="nc-t">Every number, with its baseline and the gates that failed.</span>
          {dir === "e" ? (
            <Arrow />
          ) : (
            <span className="nc-arrow" aria-hidden="true">
              ↗
            </span>
          )}
        </Link>
        <Link href={`${base}/assistant`} prefetch={false} className="next-card e-go">
          <span className="nc-k">Assistant</span>
          <span className="nc-t">Is it upstream right now? Search six months of incidents.</span>
          {dir === "e" ? (
            <Arrow />
          ) : (
            <span className="nc-arrow" aria-hidden="true">
              ↗
            </span>
          )}
        </Link>
      </section>
    </main>
  );
}
