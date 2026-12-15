"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type MouseEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { DIRS, type Dir } from "./data";
import { reduced } from "./hooks";

const REPO = "https://github.com/iamnikhil-adev/fault-lines";

/** The mark: two blocks of a cut, the right one slipped down along the fault. */
export function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="dx-mark">
      <path className="m-l" d="M4 5h11.5l-3 22H4z" />
      <path className="m-r" d="M17.5 9H28v22H14.5z" />
    </svg>
  );
}

function ThemeSwitch() {
  const [theme, setTheme] = useState<"light" | "dark" | null>(null);
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".dx");
    if (!root) return;
    // the inline script does not run after a client-side move between options, so sync here too
    try {
      const saved = localStorage.getItem("fl-theme");
      if (saved === "light" || saved === "dark") root.dataset.theme = saved;
    } catch {}
    setTheme(root.dataset.theme === "light" ? "light" : "dark");
  }, []);
  const flip = (e: MouseEvent<HTMLButtonElement>) => {
    const root = document.querySelector<HTMLElement>(".dx");
    if (!root) return;
    // the wipe grows from the switch itself, wherever the header puts it
    const r = e.currentTarget.getBoundingClientRect();
    document.documentElement.style.setProperty("--wx", `${r.left + r.width / 2}px`);
    document.documentElement.style.setProperty("--wy", `${r.top + r.height / 2}px`);
    const next = theme === "dark" ? "light" : "dark";
    const apply = () => {
      root.dataset.theme = next;
      setTheme(next);
    };
    try {
      localStorage.setItem("fl-theme", next);
    } catch {}
    // a circular wipe from the switch where the browser supports view transitions
    const doc = document as Document & { startViewTransition?: (f: () => void) => unknown };
    if (doc.startViewTransition && !reduced()) doc.startViewTransition(apply);
    else apply();
  };
  return (
    <button
      type="button"
      className="dx-theme"
      role="switch"
      aria-checked={theme === "dark"}
      aria-label="Dark theme"
      onClick={flip}
      data-cursor="hover"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <mask id="dx-moon">
          <rect width="24" height="24" fill="#fff" />
          <circle className="bite" cx="17" cy="8" r="6" fill="#000" />
        </mask>
        <circle className="orb" cx="12" cy="12" r="5.5" mask="url(#dx-moon)" />
        <g className="rays">
          {Array.from({ length: 8 }, (_, i) => (
            <line key={i} x1="12" y1="1.8" x2="12" y2="4" transform={`rotate(${i * 45} 12 12)`} />
          ))}
        </g>
      </svg>
    </button>
  );
}

/** First visit in a session only. CSS removes it on its own if scripts never run. */
function Splash({ dir }: { dir: Dir }) {
  const [gone, setGone] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(`fl-splash-${dir}`) === "1";
      sessionStorage.setItem(`fl-splash-${dir}`, "1");
    } catch {}
    if (seen || reduced()) {
      setGone(true);
      return;
    }
    const el = ref.current;
    el?.classList.add("go");
    const counter = el?.querySelector<HTMLElement>(".sp-n");
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / 1000);
      if (counter) counter.textContent = String(Math.round(k * 100)).padStart(3, "0");
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const out = setTimeout(() => el?.classList.add("out"), 1150);
    const end = setTimeout(() => setGone(true), 2000);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(out);
      clearTimeout(end);
    };
  }, [dir]);
  if (gone) return null;
  return (
    <div ref={ref} className="dx-splash" aria-hidden="true">
      <div className="sp-a" />
      <div className="sp-b" />
      <div className="sp-in">
        <Mark size={44} />
        <span className="sp-word">Fault Lines</span>
        <span className="sp-n">000</span>
        <span className="sp-line" />
      </div>
    </div>
  );
}

/** A follower that grows over anything clickable. Fine pointers only. */
function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches || reduced()) return;
    const el = ref.current;
    if (!el) return;
    document.documentElement.classList.add("dx-has-cursor");
    let x = -100,
      y = -100,
      cx = x,
      cy = y,
      raf = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      const t = (e.target as Element | null)?.closest?.("a,button,input,summary,[data-cursor]");
      el.dataset.on = t ? (t.getAttribute("data-cursor") ?? "hover") : "";
      el.style.opacity = "1";
    };
    const leave = () => (el.style.opacity = "0");
    const loop = () => {
      cx += (x - cx) * 0.2;
      cy += (y - cy) * 0.2;
      el.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      document.documentElement.classList.remove("dx-has-cursor");
    };
  }, []);
  return <div ref={ref} className="dx-cursor" aria-hidden="true" />;
}

/** Inertial scrolling; off for reduced motion and on touch, where native scrolling is better. */
function useSmooth() {
  useEffect(() => {
    if (reduced() || !window.matchMedia("(pointer: fine)").matches) return;
    let stop = () => {};
    import("lenis").then(({ default: Lenis }) => {
      const lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.95 });
      let raf = 0;
      const loop = (t: number) => {
        lenis.raf(t);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
      stop = () => {
        cancelAnimationFrame(raf);
        lenis.destroy();
      };
    });
    return () => stop();
  }, []);
}

export function Shell({ dir, children }: { dir: Dir; children: ReactNode }) {
  useSmooth();
  const path = usePathname() ?? "";
  const [menu, setMenu] = useState(false);
  const base = `/lab/${dir}`;
  const name = DIRS.find((d) => d.id === dir)?.name;
  const links = [
    { href: base, label: "Live" },
    { href: `${base}/results`, label: "Results" },
    ...(dir === "e" ? [{ href: `${base}/map`, label: "Map" }] : []),
    { href: `${base}/assistant`, label: "Assistant" },
  ];
  const here = (href: string) => path.replace(/\/$/, "") === href;
  useEffect(() => setMenu(false), [path]);

  return (
    <>
      <Splash dir={dir} />
      <Cursor />
      {dir === "e" && (
        <div className="e-ground" aria-hidden="true">
          <i className="eg-l" />
          <i className="eg-r" />
          <i className="eg-seam" />
        </div>
      )}
      <a className="dx-skip" href="#main">
        Skip to content
      </a>
      <header className="dx-bar">
        <div className="dx-wrap dx-bar-in">
          <Link href={base} prefetch={false} className="dx-brand" aria-label="Fault Lines, live view">
            <Mark />
            <span>Fault Lines</span>
          </Link>
          <nav aria-label="Main" className={menu ? "dx-nav open" : "dx-nav"} id="dx-nav">
            {links.map((l) => (
              <Link key={l.href} href={l.href} prefetch={false} aria-current={here(l.href) ? "page" : undefined}>
                <span>{l.label}</span>
              </Link>
            ))}
          </nav>
          <div className="dx-tools">
            <ThemeSwitch />
            <button
              type="button"
              className="dx-burger"
              aria-expanded={menu}
              aria-controls="dx-nav"
              onClick={() => setMenu((m) => !m)}
            >
              <span className="sr">Menu</span>
              <i />
              <i />
            </button>
          </div>
        </div>
      </header>
      {children}
      <footer className="dx-foot">
        <div className="dx-wrap">
          <p className="dx-foot-big">
            Disclosed incidents, not all outages. A link in time is not a cause.
          </p>
          <div className="dx-foot-row">
            <p>
              Built from the public status pages of 286 services. Titles and short excerpts only.{" "}
              <a href={REPO}>Source and plan</a>
            </p>
            <nav aria-label="Design options" className="dx-dirs">
              <span>Option</span>
              {DIRS.map((d) => (
                <Link
                  key={d.id}
                  href={`/lab/${d.id}`}
                  prefetch={false}
                  aria-current={d.id === dir ? "true" : undefined}
                  title={d.note}
                >
                  {d.id.toUpperCase()} {d.name}
                </Link>
              ))}
            </nav>
          </div>
          <p className="dx-foot-note">Design option {dir.toUpperCase()}, {name}. Preview only.</p>
        </div>
      </footer>
    </>
  );
}
