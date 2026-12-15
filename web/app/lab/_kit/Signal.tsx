"use client";

import { useEffect, useRef } from "react";
import { EDGES } from "./data";
import { reduced, useProgress, useThemeVars } from "./hooks";
import { Checked, Split, type useFeed } from "./Live";

const VARS = ["--ink", "--ink3", "--line", "--acc-line", "--f-mono"] as const;

/** Three seismograph channels. Amplitude follows the live open-incident count; the pointer adds a tremor. */
function Seismo({ energy }: { energy: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const vars = useThemeVars(VARS);
  const e = useRef(energy);
  e.current = energy;
  useEffect(() => {
    const cv = ref.current;
    if (!cv || !vars) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let w = 0,
      h = 0;
    const size = () => {
      w = cv.clientWidth;
      h = cv.clientHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    const N = 3;
    const len = 520;
    const ch = Array.from({ length: N }, () => new Float32Array(len));
    let burst = [0, 0, 0];
    let tremor = 0;
    let head = 0;
    let t = 0;
    const sample = (c: number) => {
      const base = 0.05 + Math.min(1, e.current / 30) * 0.18;
      if (Math.random() < 0.004 + e.current * 0.0004) burst[c] = 0.6 + Math.random() * 0.4;
      burst[c]! *= 0.965;
      const n = (Math.random() - 0.5) * 2;
      return n * (base + burst[c]! + tremor) * (0.6 + 0.4 * Math.sin(t * 0.07 + c * 2));
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const lane = h / N;
      ctx.lineWidth = 1;
      ctx.strokeStyle = vars["--line"];
      ctx.beginPath();
      for (let x = 0; x < w; x += 64) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, h);
      }
      ctx.stroke();
      for (let c = 0; c < N; c++) {
        const mid = lane * c + lane / 2;
        ctx.strokeStyle = c === 0 ? vars["--acc-line"] : vars["--ink"];
        ctx.lineWidth = c === 0 ? 1.6 : 1.1;
        ctx.beginPath();
        for (let i = 0; i < len; i++) {
          const v = ch[c]![(head + i) % len]!;
          const x = (i / (len - 1)) * w;
          const y = mid + v * lane * 0.46;
          if (i) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        }
        ctx.stroke();
        ctx.fillStyle = vars["--ink3"];
        ctx.font = `11px ${vars["--f-mono"] || "monospace"}`;
        ctx.fillText(["CH Z", "CH N", "CH E"][c]!, 8, lane * c + 16);
      }
    };
    const step = () => {
      t++;
      tremor *= 0.94;
      for (let c = 0; c < N; c++) ch[c]![head] = sample(c);
      head = (head + 1) % len;
    };
    for (let i = 0; i < len; i++) step();
    draw();
    if (reduced()) return;
    let raf = 0;
    let on = true;
    const loop = () => {
      step();
      step();
      draw();
      raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([en]) => {
      on = !!en?.isIntersecting;
      cancelAnimationFrame(raf);
      if (on) raf = requestAnimationFrame(loop);
    });
    io.observe(cv);
    const move = (ev: PointerEvent) => {
      tremor = Math.min(0.5, tremor + Math.hypot(ev.movementX, ev.movementY) * 0.004);
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("resize", size);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("resize", size);
    };
  }, [vars]);
  return <canvas ref={ref} className="seismo" aria-hidden="true" />;
}

export function HeroB({ feed }: { feed: ReturnType<typeof useFeed> }) {
  const n = feed.open?.length ?? 0;
  return (
    <section className="hx hero-b" aria-labelledby="top">
      <div className="dx-wrap hx-in">
        <div className="hb-top rz">
          <p className="tag">Station FL-01 / 286 channels / hourly</p>
          <p className="tag">{new Date().toISOString().slice(0, 10)}</p>
        </div>
        <h1 id="top" className="rz">
          Which internet services <span className="hl">fail together</span>?
        </h1>
        <div className="hb-grid rz">
          <div className="hb-read" aria-live="polite">
            <p className="cnt">
              <span className="n">{feed.open === null ? "--" : String(n).padStart(2, "0")}</span>
              <span className="t">incidents open now</span>
            </p>
            <Split counts={feed.counts} />
            <Checked feed={feed} />
          </div>
          <div className="hb-trace">
            <Seismo energy={n} />
          </div>
        </div>
      </div>
    </section>
  );
}

/** Horizontal track pinned to the viewport: vertical scroll drives it sideways through the edges. */
export function CascadeB() {
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  useProgress(ref, (p) => {
    const el = track.current;
    if (!el) return;
    const travel = el.scrollWidth - window.innerWidth;
    el.style.transform = `translate3d(${-p * Math.max(0, travel)}px,0,0)`;
  });
  return (
    <section ref={ref} className="pin pin-b" aria-labelledby="casc-h">
      <div className="pin-in">
        <div className="dx-wrap cb-head">
          <h2 id="casc-h">Strongest pairs, 2018 to 2025</h2>
          <p>Lift is how many times more often the second fails within an hour of the first than chance would give.</p>
        </div>
        <div ref={track} className="cb-track">
          {EDGES.map((e, i) => (
            <article key={e.up + e.down} className="cb-card">
              <p className="cb-i">{String(i + 1).padStart(2, "0")}</p>
              <p className="cb-lift">
                {e.lift.toFixed(1)}
                <small>x</small>
              </p>
              <h3>
                {e.up} <span aria-hidden="true">→</span>
                <span className="sr"> then </span> {e.down}
              </h3>
              <p className="cb-hits">{e.hits} shared outages</p>
            </article>
          ))}
          <article className="cb-card cb-end">
            <p>
              Three of the top four join products of one company. Shared ownership, not a provider
              link. Treat single edges as leads.
            </p>
          </article>
        </div>
        <div className="cb-bar" aria-hidden="true">
          <i />
        </div>
      </div>
    </section>
  );
}
