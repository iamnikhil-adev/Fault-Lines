"use client";

import { type CSSProperties, useState, type ReactNode } from "react";
import { DURATION, EDGES, GATES, HEAD, METHODS, PER_YEAR } from "./data";
import { Count, Reveal } from "./hooks";

const REPO = "https://github.com/iamnikhil-adev/Fault-Lines";
const PREREG = "b4df4fb705ca943a07c3f4c7302c8b37af2ef070";

function Years() {
  const [pick, setPick] = useState<number | null>(null);
  const max = Math.max(...PER_YEAR.map(([, n]) => n));
  const shown = pick === null ? null : PER_YEAR[pick];
  return (
    <figure className="chart years">
      <figcaption>
        <span>Edges found when each year is tested alone</span>
        <span className="readout-sm" aria-live="polite">
          {shown ? `${shown[0]}: ${shown[1]} edges` : "Hover or focus a year"}
        </span>
      </figcaption>
      <div className="bars" role="list">
        {PER_YEAR.map(([y, n], i) => (
          <button
            key={y}
            type="button"
            role="listitem"
            className={pick === i ? "yb on" : "yb"}
            style={{ "--h": n / max, "--i": i } as CSSProperties}
            onPointerEnter={() => setPick(i)}
            onPointerLeave={() => setPick(null)}
            onFocus={() => setPick(i)}
            onBlur={() => setPick(null)}
            aria-label={`${y}: ${n} edges`}
          >
            <i />
            <span className="b-n">{n}</span>
            <span className="b-y">{y}</span>
          </button>
        ))}
      </div>
    </figure>
  );
}

type Metric = "recall" | "precision" | "f1";
function Methods() {
  const [m, setM] = useState<Metric>("recall");
  const scale = (v: number) => (m === "f1" ? v : v / 100);
  const fmt = (v: number) => (m === "f1" ? v.toFixed(3) : `${v.toFixed(1)}%`);
  const best = Math.max(...METHODS.map((x) => x[m]));
  return (
    <figure className="chart methods">
      <figcaption>
        <span>Naming the upstream, sealed test (200 updates, 109 naming a provider)</span>
        <span className="seg" role="radiogroup" aria-label="Metric">
          {(["recall", "precision", "f1"] as Metric[]).map((k) => (
            <button key={k} type="button" role="radio" aria-checked={m === k} onClick={() => setM(k)}>
              {k === "f1" ? "F1" : k[0]!.toUpperCase() + k.slice(1)}
            </button>
          ))}
        </span>
      </figcaption>
      <ul>
        {METHODS.map((x) => (
          <li key={x.name} className={x[m] === best ? "top" : undefined}>
            <span className="m-name">{x.name}</span>
            <span className="m-track">
              <i style={{ "--w": scale(x[m]) } as CSSProperties} />
              {m === "recall" && <b className="m-line" style={{ "--at": 0.8 } as CSSProperties} title="80% gate" />}
            </span>
            <span className="m-v">{fmt(x[m])}</span>
          </li>
        ))}
      </ul>
      <p className="note">
        Weighted back to the real mix of updates, recall falls to 10.7 to 23.9%: most mentions are missed.
      </p>
    </figure>
  );
}

function Duration() {
  const lo = 0.58,
    hi = 0.67;
  return (
    <figure className="chart dots">
      <figcaption>
        <span>Duration of an open incident: C-index on {HEAD.durationN.toLocaleString("en-GB")} test incidents</span>
      </figcaption>
      <div className="dot-axis">
        {DURATION.map((d) => (
          <div key={d.name} className="dot-row">
            <span className="d-name">{d.name}</span>
            <span className="d-track">
              <i style={{ "--x": (d.c - lo) / (hi - lo) } as CSSProperties} />
            </span>
            <span className="d-v">{d.c.toFixed(3)}</span>
          </div>
        ))}
        <div className="dot-row ticks" aria-hidden="true">
          <span />
          <span className="d-track">
            <em style={{ "--x": 0 } as CSSProperties}>{lo}</em>
            <em style={{ "--x": 1 } as CSSProperties}>{hi}</em>
          </span>
          <span />
        </div>
      </div>
      <p className="note">The hazard net ranks best, but the gain over the provider median is small.</p>
    </figure>
  );
}

export function Results({ children }: { children?: ReactNode }) {
  return (
    <main id="main" className="page results">
      <header className="page-head dx-wrap">
        <p className="kicker">Results, pre-registered</p>
        <h1>
          What held, and what <em>did not</em>.
        </h1>
        <p className="lead">
          Thresholds were committed before any analysis (commit{" "}
          <a href={`${REPO}/commit/${PREREG}`}>{PREREG.slice(0, 10)}</a>). Two pre-registered gates failed, so they
          come first.
        </p>
      </header>

      <section className="dx-wrap gates" aria-labelledby="gates-h">
        <h2 id="gates-h">Gates that failed</h2>
        <div className="gate-grid">
          {GATES.map((g) => (
            <Reveal key={g.id} className="gate">
              <p className="g-id">{g.id}</p>
              <h3>{g.q}</h3>
              <p className="g-res">{g.result}</p>
              <p className="g-detail">{g.detail}</p>
              <p className="g-after">{g.after}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="dx-wrap stats" aria-label="Headline numbers">
        <Reveal className="stat">
          <p className="s-n">
            <Count to={HEAD.tested} />
          </p>
          <p>pairs tested, 270 services</p>
        </Reveal>
        <Reveal className="stat">
          <p className="s-n">
            <Count to={HEAD.edges} />
          </p>
          <p>pass a 5% false discovery rate</p>
        </Reveal>
        <Reveal className="stat">
          <p className="s-n">
            <Count to={0} />
          </p>
          <p>pass on week-shifted series</p>
        </Reveal>
        <Reveal className="stat">
          <p className="s-n">
            <Count to={44} />
          </p>
          <p>of 65 hold again in 2024 to 2026</p>
        </Reveal>
      </section>

      <section className="dx-wrap charts" aria-labelledby="charts-h">
        <h2 id="charts-h">The evidence</h2>
        <Reveal>
          <Years />
        </Reveal>
        <Reveal>
          <Methods />
        </Reveal>
        <Reveal>
          <Duration />
        </Reveal>
      </section>

      <section className="dx-wrap edges" aria-labelledby="edges-h">
        <h2 id="edges-h">Top edges of the exploratory map</h2>
        <div className="tbl" tabIndex={0} role="region" aria-label="Top edges">
          <table>
            <thead>
              <tr>
                <th scope="col">First to fail</th>
                <th scope="col">Then</th>
                <th scope="col">Shared</th>
                <th scope="col">Lift</th>
              </tr>
            </thead>
            <tbody>
              {EDGES.map((e) => (
                <tr key={e.up + e.down}>
                  <th scope="row">{e.up}</th>
                  <td>{e.down}</td>
                  <td>{e.hits}</td>
                  <td>
                    <span className="lift" style={{ "--l": Math.min(1, e.lift / 14) } as CSSProperties}>
                      {e.lift.toFixed(1)}×
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="note">
          Several of the strongest edges join products of one company: shared ownership, not provider dependence.
          The pooled test did not support a general upstream link, so treat single edges as leads.
        </p>
      </section>
      {children}
    </main>
  );
}
