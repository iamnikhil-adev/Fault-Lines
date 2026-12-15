"use client";

import { type MutableRefObject, useEffect, useRef } from "react";
import { reduced, useProgress, useThemeVars } from "./hooks";
import { Checked, Split, type useFeed } from "./Live";

const FRAG = `
#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse; uniform float uSlip;
uniform vec3 uBg; uniform vec3 uBg2; uniform vec3 uInk; uniform vec3 uAcc;
vec2 hash(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return -1.+2.*fract(sin(p)*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
 return mix(mix(dot(hash(i),f),dot(hash(i+vec2(1,0)),f-vec2(1,0)),u.x),
            mix(dot(hash(i+vec2(0,1)),f-vec2(0,1)),dot(hash(i+vec2(1,1)),f-vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*uRes)/uRes.y;
  float fx=.22+.3*p.y;
  float side=step(fx,p.x);
  vec2 q=p*1.5; q.y+=side*uSlip; q.x-=side*uSlip*.25;
  float t=uTime*.025;
  vec2 w=vec2(fbm(q+t),fbm(q+vec2(5.2,1.3)-t));
  float h=fbm(q+1.3*w);
  vec2 d=p-uMouse; h+=exp(-dot(d,d)*10.)*.16;
  float n=h*16.;
  float g=abs(fract(n)-.5)/max(fwidth(n),1e-4);
  float line=1.-min(g,1.);
  float major=step(.8,fract(n/5.+.1));
  vec3 col=mix(uBg,uBg2,smoothstep(-.45,.55,h));
  col=mix(col,uInk,line*(.16+.2*major));
  float fd=abs(p.x-fx);
  col=mix(col,uAcc,line*smoothstep(.35,0.,fd)*.85);
  col=mix(col,uAcc,smoothstep(.0035,0.,fd)*.9);
  col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.04;
  gl_FragColor=vec4(col,1.);
}`;
const VERT = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";

const rgb = (hex: string): [number, number, number] => {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.replace(/./g, "$&$&") : h, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

const VARS = ["--bg", "--bg2", "--ink", "--acc"] as const;

/** Domain-warped contour field in a fragment shader. One quad, no library. */
export function ShaderField({ slip }: { slip: MutableRefObject<number> }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const vars = useThemeVars(VARS);
  useEffect(() => {
    const cv = ref.current;
    if (!cv || !vars) return;
    const gl = cv.getContext("webgl", { antialias: false, alpha: false });
    if (!gl || !gl.getExtension("OES_standard_derivatives")) {
      cv.dataset.fallback = "1";
      return;
    }
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      cv.dataset.fallback = "1";
      return;
    }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    gl.uniform3fv(u("uBg"), rgb(vars["--bg"]));
    gl.uniform3fv(u("uBg2"), rgb(vars["--bg2"]));
    gl.uniform3fv(u("uInk"), rgb(vars["--ink"]));
    gl.uniform3fv(u("uAcc"), rgb(vars["--acc"]));
    const small = window.matchMedia("(max-width: 767px)").matches;
    const scale = Math.min(window.devicePixelRatio || 1, 1.5) * (small ? 0.55 : 0.8);
    const size = () => {
      cv.width = Math.round(cv.clientWidth * scale);
      cv.height = Math.round(cv.clientHeight * scale);
      gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform2f(u("uRes"), cv.width, cv.height);
    };
    size();
    const mouse = { x: 0.4, y: 0.1, tx: 0.4, ty: 0.1 };
    const t0 = performance.now();
    const frame = (t: number) => {
      mouse.x += (mouse.tx - mouse.x) * 0.06;
      mouse.y += (mouse.ty - mouse.y) * 0.06;
      gl.uniform1f(u("uTime"), (t - t0) / 1000);
      gl.uniform2f(u("uMouse"), mouse.x, mouse.y);
      gl.uniform1f(u("uSlip"), slip.current);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    frame(t0 + 4000);
    if (reduced()) return;
    let raf = 0;
    const loop = (t: number) => {
      frame(t);
      raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e?.isIntersecting) raf = requestAnimationFrame(loop);
    });
    io.observe(cv);
    const move = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      mouse.tx = (e.clientX - r.left - r.width / 2) / r.height;
      mouse.ty = -(e.clientY - r.top - r.height / 2) / r.height;
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("resize", size);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("resize", size);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [vars, slip]);
  // keyed on the theme so a fresh context picks up the new colours
  return <canvas key={vars?.["--bg"]} ref={ref} className="field" aria-hidden="true" />;
}

export function HeroD({ feed }: { feed: ReturnType<typeof useFeed> }) {
  const slip = useRef(0.08);
  useEffect(() => {
    const on = () => (slip.current = 0.08 + Math.min(window.scrollY, 1200) / 1800);
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const n = feed.open?.length;
  return (
    <section className="hx hero-d" aria-labelledby="top">
      <ShaderField slip={slip} />
      <div className="dx-wrap hx-in">
        <p className="kicker rz">
          <span className="pulse" aria-hidden="true" /> Live atlas of public status pages
        </p>
        <h1 id="top" className="rz">
          Which internet services
          <br />
          <em>fail together?</em>
        </h1>
        <div className="hd-foot rz">
          <p className="sub">286 status pages, read hourly. Which outages follow which, and how sure we can be.</p>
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

const STATEMENT =
  "We read 286 public status pages every hour. When one service declares an outage, we ask whether another tends to follow within the hour, more often than chance. Of 6,188 pairs, 65 do. Most are products of one company. The rest are leads, not causes.";

/** Pinned statement whose words light up with scroll. Fully readable without JS or motion. */
export function RevealD() {
  const ref = useRef<HTMLElement>(null);
  const words = STATEMENT.split(" ");
  useProgress(ref, (p) => {
    const el = ref.current;
    if (!el) return;
    const k = Math.floor(p * 1.15 * words.length);
    el.querySelectorAll<HTMLElement>(".w").forEach((w, i) => w.classList.toggle("lit", i < k));
  });
  return (
    <section ref={ref} className="pin pin-d" aria-label="What the atlas measures">
      <div className="pin-in">
        <div className="dx-wrap">
          <p className="statement">
            {words.map((w, i) => (
              <span key={i} className="w">
                {w}{" "}
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
