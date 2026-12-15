"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { STAGES } from "./copy";
import { reduced, useProgress } from "./hooks";
import { Checked, Split, type useFeed } from "./Live";

/** Survey-plate contours, cut by a fault; the right block's slip is the CSS var --slip. */
export function Contours({ lines = 26, labels = true }: { lines?: number; labels?: boolean }) {
  const paths = useMemo(() => {
    const out: { d: string; index: boolean; y: number }[] = [];
    for (let i = 0; i < lines; i++) {
      let d = "";
      for (let x = -40; x <= 1240; x += 20) {
        const y =
          30 +
          i * 27 +
          18 * Math.sin(x * 0.0042 + i * 0.42) +
          9 * Math.sin(x * 0.0113 + i * 1.31) +
          4 * Math.sin(x * 0.027 + i * 0.77);
        d += `${x === -40 ? "M" : "L"}${x},${y.toFixed(1)}`;
      }
      out.push({ d, index: i % 5 === 0, y: 30 + i * 27 });
    }
    return out;
  }, [lines]);
  const draw = (clip: string) => (
    <g clipPath={`url(#${clip})`}>
      {paths.map((p, i) => (
        <path key={i} d={p.d} className={p.index ? "ct ct-i" : "ct"} />
      ))}
    </g>
  );
  return (
    <svg className="contours" viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id="pl-l">
          <polygon points="-50,-200 760,-200 610,920 -50,920" />
        </clipPath>
        <clipPath id="pl-r">
          <polygon points="760,-200 1300,-200 1300,920 610,920" />
        </clipPath>
      </defs>
      {draw("pl-l")}
      <g className="slp">
        {draw("pl-r")}
        {labels &&
          paths
            .filter((p) => p.index)
            .map((p, i) => (
              <text key={i} x="1080" y={p.y + 14} className="ct-label">
                {(i + 1) * 100}
              </text>
            ))}
      </g>
      <line x1="760" y1="-200" x2="610" y2="920" className="fault" />
    </svg>
  );
}

export function HeroA({ feed }: { feed: ReturnType<typeof useFeed> }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced()) return;
    let raf = 0;
    let px = 0;
    const set = () => {
      raf = 0;
      el.style.setProperty("--slip", String(22 + px * 14 + Math.min(window.scrollY, 900) * 0.09));
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(set);
    };
    const move = (e: PointerEvent) => {
      px = e.clientX / window.innerWidth - 0.5;
      on();
    };
    window.addEventListener("scroll", on, { passive: true });
    el.addEventListener("pointermove", move);
    set();
    return () => {
      window.removeEventListener("scroll", on);
      el.removeEventListener("pointermove", move);
    };
  }, []);
  const n = feed.open?.length;
  return (
    <section ref={ref} className="hx hero-a" aria-labelledby="top">
      <div className="hero-art">
        <Contours />
      </div>
      <div className="dx-wrap hx-in">
        <p className="kicker rz">Plate 01. Public status pages, read every hour.</p>
        <h1 id="top" className="rz">
          Which internet services fail <em>together</em>?
        </h1>
        <div className="hero-foot rz">
          <p className="sub">
            A survey of 286 status pages, and a careful test of which outages follow which.
          </p>
          <div className="rd" aria-live="polite">
            <p className="cnt">
              <span className="n">{n ?? "–"}</span>
              <span className="t">open now</span>
            </p>
            <Split counts={feed.counts} />
            <Checked feed={feed} />
          </div>
        </div>
      </div>
    </section>
  );
}

/** A pinned plate: scrolling slips the right block and steps through three captions. */
export function SlipA() {
  const ref = useRef<HTMLElement>(null);
  const [stage, setStage] = useState(0);
  useProgress(ref, (p) => setStage(Math.min(2, Math.floor(p * 3.2))));
  return (
    <section ref={ref} className="pin pin-a" aria-label="How the survey works">
      <div className="pin-in">
        <div className="dx-wrap pin-grid">
          <ol className="stages">
            {STAGES.map((s, i) => (
              <li key={s.h} className={i === stage ? "on" : undefined} aria-current={i === stage ? "step" : undefined}>
                <span className="st-n">{["i", "ii", "iii"][i]}</span>
                <h2>{s.h}</h2>
                <p>{s.p}</p>
              </li>
            ))}
          </ol>
          <figure className="plate">
            <Contours lines={22} labels={false} />
            <figcaption>
              <span>Fig. 2</span> Displacement along the fault, as the page scrolls.
              <span className="gauge" aria-hidden="true">
                <i />
              </span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
