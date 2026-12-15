"use client";

import { type CSSProperties, type ReactNode, type RefObject, useEffect, useRef, useState } from "react";

export const reduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Scroll progress through a tall section, 0 at its top reaching the viewport top, 1 when its
 * bottom reaches the viewport bottom. Written to the element as --p (no re-render) and passed to
 * the optional callback every frame it changes.
 */
export function useProgress(ref: RefObject<HTMLElement | null>, cb?: (p: number) => void) {
  const fn = useRef(cb);
  fn.current = cb;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    let last = -1;
    const read = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const travel = Math.max(1, r.height - window.innerHeight);
      const p = Math.min(1, Math.max(0, -r.top / travel));
      if (Math.abs(p - last) < 0.0005) return;
      last = p;
      el.style.setProperty("--p", p.toFixed(4));
      fn.current?.(p);
    };
    const on = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, [ref]);
}

/** Adds .in once the element enters the viewport. Content is visible without JS. */
export function Reveal(props: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  as?: "div" | "section" | "li";
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // First-screen blocks stay visible: hiding then fading them in delays LCP by the fade.
    if (el.getBoundingClientRect().top < window.innerHeight * 0.88) return;
    el.classList.add("rv");
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          el.classList.add("in");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const Tag = props.as ?? "div";
  return (
    <Tag ref={ref as never} className={props.className} style={props.style}>
      {props.children}
    </Tag>
  );
}

/** Counts up to the value once visible; the final number is in the markup for no-JS readers. */
export function Count({ to, decimals = 0, suffix = "" }: { to: number; decimals?: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState<number | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced()) return;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const step = (t: number) => {
        const k = Math.min(1, (t - t0) / 1100);
        setShown(to * (1 - Math.pow(1 - k, 4)));
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    });
    setShown(0);
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to]);
  const v = shown ?? to;
  return (
    <span ref={ref} className="num">
      {v.toLocaleString("en-GB", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
      {suffix}
    </span>
  );
}

/** Reads a CSS custom property off the nearest .dx, re-read when the theme flips. */
export function useThemeVars<T extends string>(names: readonly T[]): Record<T, string> | null {
  const [vars, setVars] = useState<Record<T, string> | null>(null);
  const key = names.join(",");
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".dx");
    if (!root) return;
    const read = () => {
      const cs = getComputedStyle(root);
      setVars(Object.fromEntries(names.map((n) => [n, cs.getPropertyValue(n).trim()])) as Record<T, string>);
    };
    read();
    const mo = new MutationObserver(read);
    mo.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    return () => mo.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return vars;
}
