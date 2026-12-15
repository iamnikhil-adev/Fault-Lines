"use client";

import Link from "next/link";
import { type CSSProperties, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { LABEL, ORDER, type Sev, SevIcon, sevOf } from "../../live";
import { services } from "../../services-data";
import EDGE_LIST from "./edges.json";
import { Checked, Split, useFeed } from "./Live";

/** The new arrow: on hover one arrow leaves along its own direction while a twin slides in behind it. */
export function Arrow({ dir = "ne" }: { dir?: "ne" | "e" }) {
  const d = dir === "ne" ? "M5 15 15 5M7 5h8v8" : "M3 10h13M11 5l5 5-5 5";
  return (
    <span className={`e-arw ${dir}`} aria-hidden="true">
      <svg viewBox="0 0 20 20" className="a1">
        <path d={d} />
      </svg>
      <svg viewBox="0 0 20 20" className="a2">
        <path d={d} />
      </svg>
    </span>
  );
}

/** Odometer digits: each column spins a strip of 0–9 twice over and lands on its digit. */
function Roll({ n }: { n: number | undefined }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (n === undefined) return;
    const r = requestAnimationFrame(() => setOn(true));
    return () => cancelAnimationFrame(r);
  }, [n]);
  if (n === undefined) return <span className="n">–</span>;
  return (
    <span className="n roll">
      <span className="sr">{n}</span>
      {String(n)
        .split("")
        .map((d, i) => (
          <span key={i} className="roll-col" aria-hidden="true">
            <span className="roll-strip" style={{ "--d": on ? 10 + Number(d) : 0, "--k": i } as CSSProperties}>
              {"01234567890123456789".split("").map((c, j) => (
                <span key={j}>{c}</span>
              ))}
            </span>
          </span>
        ))}
    </span>
  );
}

export function HeroE({ feed, base = "/lab/e" }: { feed: ReturnType<typeof useFeed>; base?: string }) {
  const n = feed.open?.length;
  const card = useRef<HTMLDivElement>(null);
  // each severity label starts at the card's centre and focuses into its own place, one after another
  useLayoutEffect(() => {
    const box = card.current;
    if (!box) return;
    const c = box.getBoundingClientRect();
    box.querySelectorAll<HTMLElement>(".dx-split li").forEach((li, k) => {
      const r = li.getBoundingClientRect();
      li.style.setProperty("--fx", `${c.left + c.width / 2 - (r.left + r.width / 2)}px`);
      li.style.setProperty("--fy", `${c.top + c.height / 2 - (r.top + r.height / 2)}px`);
      li.style.setProperty("--k", String(k));
    });
  }, [feed.counts]);
  return (
    <section className="hx hero-e" aria-labelledby="top">
      <div className="dx-wrap he-in">
        <div className="he-copy">
          <p className="kicker rz">
            <span className="e-pop">Live</span> 286 public status pages, read every hour
          </p>
          <h1 id="top" className="rz">
            Which internet services fail <em>together</em>?
          </h1>
          <p className="sub rz">
            Seven years of disclosed incidents, cut along the seams where one outage follows another.
          </p>
          <div className="he-cta rz">
            <Link href={`${base}/map`} prefetch={false} className="e-btn e-go">
              <span>Open the map</span>
              <Arrow dir="e" />
            </Link>
            <Link href={`${base}/results`} prefetch={false} className="e-link e-go">
              <span>Read the results</span>
              <Arrow />
            </Link>
          </div>
        </div>
        <div ref={card} className="rd he-rd rz" aria-live="polite">
          <p className="cnt">
            <Roll n={n} />
            <span className="t">open now</span>
          </p>
          <Split counts={feed.counts} />
          <Checked feed={feed} />
        </div>
      </div>
    </section>
  );
}

/* ---------------- map ---------------- */

type Edge = { up: string; down: string; hits: number; lift: number; stated: boolean };
const SLUGS = new Set(services.map((s) => s.slug));
const EDGES = (EDGE_LIST as Edge[]).filter((e) => SLUGS.has(e.up) && SLUGS.has(e.down));

const C = 400;
const R = 300;
/** Services on a ring, grouped by category with a gap between groups; biggest group first. */
function layout() {
  const groups = new Map<string, typeof services>();
  for (const s of services) groups.set(s.category, [...(groups.get(s.category) ?? []), s]);
  const sorted = [...groups.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
  const gap = 1.2; // in service slots
  const slots = services.length + gap * sorted.length;
  const pos = new Map<string, number>();
  const arcs: { cat: string; a0: number; a1: number; n: number }[] = [];
  let k = 0;
  for (const [cat, list] of sorted) {
    const a0 = (k / slots) * Math.PI * 2;
    for (const s of [...list].sort((x, y) => x.name.localeCompare(y.name))) {
      pos.set(s.slug, (k / slots) * Math.PI * 2);
      k += 1;
    }
    arcs.push({ cat, a0, a1: ((k - 1) / slots) * Math.PI * 2, n: list.length });
    k += gap;
  }
  return { pos, arcs };
}
const { pos: POS, arcs: ARCS } = layout();
const pt = (a: number, r: number) => [C + r * Math.sin(a), C - r * Math.cos(a)] as const;
const NAME = Object.fromEntries(services.map((s) => [s.slug, s]));

function worst(open: { service: string; impact: string }[]) {
  const by = new Map<string, { sev: Sev; n: number }>();
  for (const i of open) {
    const sev = sevOf(i.impact);
    const cur = by.get(i.service);
    by.set(i.service, {
      sev: !cur || ORDER.indexOf(sev) < ORDER.indexOf(cur.sev) ? sev : cur.sev,
      n: (cur?.n ?? 0) + 1,
    });
  }
  return by;
}

function Marker({ sev, x, y }: { sev: Sev; x: number; y: number }) {
  const s = 7;
  return (
    <g className="mk" data-sev={sev} transform={`translate(${x} ${y})`}>
      {sev === "critical" ? (
        <path d={`M0 ${-s}L${s} 0 0 ${s}${-s} 0Z`} />
      ) : sev === "major" ? (
        <path d={`M0 ${-s}L${s} ${s * 0.8}H${-s}Z`} />
      ) : (
        <circle r={s * 0.75} />
      )}
    </g>
  );
}

export function MapE() {
  const feed = useFeed();
  const status = useMemo(() => worst(feed.open ?? []), [feed.open]);
  const [pick, setPick] = useState<string | null>("bitbucket");
  const [hover, setHover] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const focus = hover ?? pick;
  const ties = useMemo(() => EDGES.filter((e) => e.up === focus || e.down === focus), [focus]);
  const near = new Set(ties.flatMap((e) => [e.up, e.down]));
  const affected = useMemo(
    () =>
      [...status.entries()]
        .filter(([slug]) => SLUGS.has(slug))
        .sort((a, b) => ORDER.indexOf(a[1].sev) - ORDER.indexOf(b[1].sev) || b[1].n - a[1].n),
    [status],
  );
  const choose = (v: string) => {
    setQ(v);
    const hit = services.find((s) => s.name.toLowerCase() === v.trim().toLowerCase());
    if (hit) setPick(hit.slug);
  };
  const sel = focus ? NAME[focus] : null;
  const st = focus ? status.get(focus) : undefined;

  return (
    <main id="main" className="map-e">
      <header className="dx-wrap page-head">
        <p className="kicker">Live map</p>
        <h1>
          The <em>seams</em>, live.
        </h1>
        <p className="lead">
          Every tracked service sits on the ring, grouped by kind. Blue lines are the 60 strongest pairs that fail
          together within an hour. Marks on the rim are open incidents now; shape and word give the severity.
        </p>
      </header>

      <section className="dx-wrap me-grid" aria-label="Map">
        <div className="me-ring">
          <svg viewBox="0 0 800 800" role="img" aria-labelledby="ring-t">
            <title id="ring-t">{`Ring of ${services.length} services and ${EDGES.length} linked pairs, with open incidents marked on the rim. The same facts are listed beside and below the drawing.`}</title>
            <circle className="me-orbit" cx={C} cy={C} r={R + 22} />
            {ARCS.filter((a) => a.n >= 8).map((a) => {
              const [x0, y0] = pt(a.a0, R + 46);
              const [x1, y1] = pt(a.a1, R + 46);
              const mid = (a.a0 + a.a1) / 2;
              const [lx, ly] = pt(mid, R + 64);
              const big = a.a1 - a.a0 > Math.PI ? 1 : 0;
              const flip = mid > Math.PI / 2 && mid < (Math.PI * 3) / 2;
              const rot = ((mid * 180) / Math.PI + (flip ? 180 : 0)) % 360;
              return (
                <g key={a.cat} className="me-cat">
                  <path d={`M${x0} ${y0}A${R + 46} ${R + 46} 0 ${big} 1 ${x1} ${y1}`} />
                  <text x={lx} y={ly} transform={`rotate(${rot} ${lx} ${ly})`}>
                    {a.cat}
                  </text>
                </g>
              );
            })}
            <g className="me-edges">
              {EDGES.map((e) => {
                const [x0, y0] = pt(POS.get(e.up) ?? 0, R - 8);
                const [x1, y1] = pt(POS.get(e.down) ?? 0, R - 8);
                const on = focus && (e.up === focus || e.down === focus);
                return (
                  <path
                    key={e.up + e.down}
                    className={on ? "on" : focus ? "off" : undefined}
                    d={`M${x0} ${y0}Q${C} ${C} ${x1} ${y1}`}
                    style={{ "--w": Math.max(1, Math.log2(e.lift) * 1.4) } as CSSProperties}
                  />
                );
              })}
            </g>
            <g className="me-ticks">
              {services.map((s) => {
                const a = POS.get(s.slug) ?? 0;
                const [x0, y0] = pt(a, R);
                const [x1, y1] = pt(a, R + 14);
                const cls = s.slug === focus ? "me-t sel" : near.has(s.slug) ? "me-t near" : "me-t";
                return (
                  <line
                    key={s.slug}
                    className={cls}
                    x1={x0}
                    y1={y0}
                    x2={x1}
                    y2={y1}
                    onPointerEnter={() => setHover(s.slug)}
                    onPointerLeave={() => setHover(null)}
                    onClick={() => setPick(s.slug)}
                  />
                );
              })}
            </g>
            <g className="me-marks">
              {affected.map(([slug, v]) => {
                const [x, y] = pt(POS.get(slug) ?? 0, R + 30);
                return <Marker key={slug} sev={v.sev} x={x} y={y} />;
              })}
            </g>
            <g className="me-core">
              <circle cx={C} cy={C} r={74} />
              <text x={C} y={C - 6} className="me-n">
                {feed.open?.length ?? "–"}
              </text>
              <text x={C} y={C + 22} className="me-l">
                open now
              </text>
            </g>
          </svg>
        </div>

        <aside className="me-side" aria-live="polite">
          <label className="me-find">
            <span>Find a service</span>
            <input
              list="me-names"
              value={q}
              placeholder="Bitbucket, Twilio, Linode…"
              onChange={(e) => choose(e.target.value)}
            />
            <datalist id="me-names">
              {services.map((s) => (
                <option key={s.slug} value={s.name} />
              ))}
            </datalist>
          </label>
          {sel ? (
            <div className="me-card">
              <p className="kicker">{sel.category}</p>
              <h2>{sel.name}</h2>
              <p className="me-state" data-sev={st?.sev ?? "none"}>
                {st ? (
                  <>
                    <SevIcon sev={st.sev} /> {LABEL[st.sev]}
                    {st.n > 1 ? `, ${st.n} open` : ""}
                  </>
                ) : feed.open === null ? (
                  "Reading the station log…"
                ) : (
                  "No open incident"
                )}
              </p>
              {ties.length ? (
                <ol className="me-ties">
                  {[...ties]
                    .sort((a, b) => b.lift - a.lift)
                    .map((e) => {
                      const other = e.up === sel.slug ? e.down : e.up;
                      return (
                        <li key={e.up + e.down}>
                          <button type="button" onClick={() => setPick(other)}>
                            <span>
                              {e.up === sel.slug ? "then " : "after "}
                              {NAME[other]?.name}
                            </span>
                            <span className="me-lift">{e.lift.toFixed(1)}×</span>
                          </button>
                        </li>
                      );
                    })}
                </ol>
              ) : (
                <p className="me-none">Not in the 60 strongest pairs.</p>
              )}
              <a className="e-link e-go" href={`/services/${sel.slug}`}>
                <span>Service page</span>
                <Arrow />
              </a>
            </div>
          ) : null}
          <div className="me-sum">
            <Split counts={feed.counts} />
            <Checked feed={feed} />
          </div>
        </aside>
      </section>

      <section className="dx-wrap me-list" aria-labelledby="aff-h">
        <h2 id="aff-h">Affected now</h2>
        {feed.open === null ? (
          <p className="dx-empty">Reading the station log…</p>
        ) : affected.length === 0 ? (
          <p className="dx-empty">No tracked service has an open incident.</p>
        ) : (
          <ul>
            {affected.map(([slug, v]) => (
              <li key={slug} data-sev={v.sev}>
                <button type="button" onClick={() => setPick(slug)} aria-pressed={pick === slug}>
                  <span className="ml-name">{NAME[slug]?.name ?? slug}</span>
                  <span className="ml-sev">
                    <SevIcon sev={v.sev} /> {LABEL[v.sev]}
                    {v.n > 1 ? `, ${v.n} open` : ""}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <details className="me-all">
          <summary>All {services.length} services by category</summary>
          {ARCS.map((a) => (
            <section key={a.cat}>
              <h3>{a.cat}</h3>
              <p>
                {services
                  .filter((s) => s.category === a.cat)
                  .map((s) => s.name)
                  .sort()
                  .join(", ")}
              </p>
            </section>
          ))}
        </details>
      </section>
    </main>
  );
}
