"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { STAGES } from "./copy";
import { reduced, useProgress } from "./hooks";
import { Checked, Split, type useFeed } from "./Live";

const Scene = dynamic(() => import("./CoreScene"), { ssr: false });

/** Phones, reduced motion and Save-Data get a still drawing first; 3D is one tap away. */
function want3d() {
  const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
  if (nav.connection?.saveData || reduced()) return false;
  return window.matchMedia("(min-width: 768px)").matches;
}

export function HeroC({ feed }: { feed: ReturnType<typeof useFeed> }) {
  const ref = useRef<HTMLElement>(null);
  const prog = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  const [stage, setStage] = useState(0);
  const [on, setOn] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  useProgress(ref, (p) => {
    prog.current = p;
    setStage(p < 0.3 ? 0 : p < 0.62 ? 1 : 2);
  });
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".dx");
    const read = () => setTheme(root?.dataset.theme === "light" ? "light" : "dark");
    read();
    const mo = new MutationObserver(read);
    if (root) mo.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    if (!want3d()) return () => mo.disconnect();
    const idle = (window as Window & { requestIdleCallback?: (f: () => void, o?: object) => number }).requestIdleCallback;
    const id = idle ? idle(() => setOn(true), { timeout: 1200 }) : window.setTimeout(() => setOn(true), 400);
    const move = (e: PointerEvent) => {
      pointer.current = { x: e.clientX / window.innerWidth - 0.5, y: e.clientY / window.innerHeight - 0.5 };
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      mo.disconnect();
      window.removeEventListener("pointermove", move);
      if (!idle) clearTimeout(id);
    };
  }, []);
  const n = feed.open?.length;
  return (
    <section ref={ref} className="hx hero-c" aria-labelledby="top">
      <div className="hc-stick">
        <div className="hc-stage" aria-hidden="true">
          {on ? (
            <Scene theme={theme} prog={prog} pointer={pointer} />
          ) : (
            <div className="hc-poster">
              <i className="pl" />
              <i className="pr" />
            </div>
          )}
        </div>
        <div className="dx-wrap hc-in">
          <div className="hc-copy">
            <p className="kicker rz">Core sample, 2018 to 2025</p>
            <h1 id="top" className="rz">
              Which internet services fail <em>together</em>?
            </h1>
            <p className="sub rz">A survey of 286 public status pages, cut open.</p>
            {!on && (
              <button type="button" className="btn-ghost rz" onClick={() => setOn(true)}>
                View the sample in 3D
              </button>
            )}
          </div>
          <div className="hc-side">
            <div className="rd rz" aria-live="polite">
              <p className="cnt">
                <span className="n">{n ?? "–"}</span>
                <span className="t">open now</span>
              </p>
              <Split counts={feed.counts} />
              <Checked feed={feed} />
            </div>
            <ol className="hc-steps">
              {STAGES.map((s, i) => (
                <li key={s.h} className={i === stage ? "on" : undefined}>
                  <h2>{s.h}</h2>
                  <p>{s.p}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <p className="hc-scroll" aria-hidden="true">
          Scroll to slip the fault
        </p>
      </div>
    </section>
  );
}
