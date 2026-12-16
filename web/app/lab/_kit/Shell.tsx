"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type MouseEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { services } from "../../services-data";
import { DIRS, type Dir } from "./data";
import { reduced } from "./hooks";

const GH = "https://github.com/iamnikhil-adev";
const REPO = `${GH}/fault-lines`;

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
function Splash({ dir }: { dir: string }) {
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

// The crack's trunk follows the same points as the strata clip-paths in e.css; the branches are extra.
const CRACK =
  "M77 0 75.5 6 76.8 11 74.6 17 75.4 22 73.2 29 74.9 34 72.8 41 73.6 47 71.4 53 73 58 70.9 65 71.8 71 69.6 77 71.1 83 69 89 70.2 95 68.6 100";
const BRANCHES = [
  "M74.6 17 77.2 18.6 79.4 18 82.8 21.5",
  "M73.2 29 70.6 30.8 68.1 30.2 65.6 32.4",
  "M71.4 53 74.3 55.2 75.6 58.8 78.4 61",
  "M69.6 77 66.8 79.2 65.4 83.6 62.2 85",
  "M70.9 65 68.7 66.4",
];

/** The real site's pages; the lab options link only to their own three or four. */
const SITE_LINKS = [
  { href: "/", label: "Live" },
  { href: "/map", label: "Map" },
  { href: "/services", label: "Services" },
  { href: "/results", label: "Results" },
  { href: "/methods", label: "Methods" },
  { href: "/assistant", label: "Assistant" },
];

/** Shared by every page: who built it, where the data comes from, and its limits. */
function Foot({ dir, site }: { dir: Dir; site: boolean }) {
  const name = DIRS.find((d) => d.id === dir)?.name;
  return (
    <footer className="dx-foot">
      <div className="dx-wrap">
        <p className="dx-foot-big">Disclosed incidents, not all outages. A link in time is not a cause.</p>
        <div className="dx-foot-cols">
          <section aria-labelledby="ft-by">
            <h2 id="ft-by">Built by</h2>
            <p>
              Nikhil, as an open research project. <a href={GH}>GitHub: iamnikhil-adev</a>
            </p>
            <p>
              <a href={REPO}>Source code, plan and every decision</a>
            </p>
            <p>
              <a href="https://www.linkedin.com/in/nikhil-chandwani/">LinkedIn</a> ·{" "}
              <a href="https://www.instagram.com/i.am.nikhil._/">Instagram</a> ·{" "}
              <a href="mailto:chandwani.n.m@gmail.com">chandwani.n.m@gmail.com</a>
            </p>
          </section>
          <section aria-labelledby="ft-data">
            <h2 id="ft-data">Data sources</h2>
            <p>
              The public status pages of {services.length} services, the Google Cloud service health feed and the
              AWS health dashboard. Titles and short excerpts only; raw pages are never republished.
            </p>
          </section>
          <section aria-labelledby="ft-more">
            <h2 id="ft-more">More</h2>
            <p>
              <Link href="/methods" prefetch={false}>
                Methods and limits
              </Link>
            </p>
            <p>
              <Link href="/status" prefetch={false}>
                Is the collector running?
              </Link>
            </p>
          </section>
        </div>
        {!site && (
          <>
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
            <p className="dx-foot-note">
              Design option {dir.toUpperCase()}, {name}. Preview only.
            </p>
          </>
        )}
      </div>
    </footer>
  );
}

export function Shell({ dir, site = false, children }: { dir: Dir; site?: boolean; children: ReactNode }) {
  useSmooth();
  const path = usePathname() ?? "";
  const [menu, setMenu] = useState(false);
  const base = site ? "" : `/lab/${dir}`;
  const links = site
    ? SITE_LINKS
    : [
        { href: base, label: "Live" },
        { href: `${base}/results`, label: "Results" },
        ...(dir === "e" ? [{ href: `${base}/map`, label: "Map" }] : []),
        { href: `${base}/assistant`, label: "Assistant" },
      ];
  const here = (href: string) => (path.replace(/\/$/, "") || "/") === href || (href === "/services" && path.startsWith("/services/"));
  useEffect(() => setMenu(false), [path]);

  return (
    <>
      <Splash dir={site ? "site" : dir} />
      <Cursor />
      {dir === "e" && (
        <div className="e-ground" aria-hidden="true">
          <i className="eg-l" />
          <i className="eg-r" />
          <svg className="eg-crack" viewBox="0 0 100 100" preserveAspectRatio="none">
            <path className="t" vectorEffect="non-scaling-stroke" d={CRACK} />
            {BRANCHES.map((d) => (
              <path key={d} className="b" vectorEffect="non-scaling-stroke" d={d} />
            ))}
          </svg>
        </div>
      )}
      <a className="dx-skip" href="#main">
        Skip to content
      </a>
      <header className="dx-bar">
        <div className="dx-wrap dx-bar-in">
          <Link href={base || "/"} prefetch={false} className="dx-brand" aria-label="Fault Lines, live view">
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
      <Foot dir={dir} site={site} />
    </>
  );
}
