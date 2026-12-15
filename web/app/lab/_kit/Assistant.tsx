"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import curated from "../../assistant/curated.json";
import { API, nameOf } from "../../live";
import { reduced } from "./hooks";
import { useFeed } from "./Live";

type Src = { n: string; service: string; date: string; title: string };
type Msg = { who: "you" | "fl"; text: string; sources?: Src[]; kind?: "reviewed" | "search" | "none" };
type Entry = { s: string; d: string; t: string; first: string; last?: string };

const words = (s: string) => s.toLowerCase().match(/[a-z0-9]+/g) ?? [];

/** Best reviewed answer by word overlap; null when nothing shares two words. */
function matchCurated(q: string) {
  const qw = new Set(words(q).filter((w) => w.length > 2));
  let best: (typeof curated)[number] | null = null;
  let score = 1;
  for (const c of curated) {
    const s = words(c.question).filter((w) => qw.has(w)).length;
    if (s > score) {
      score = s;
      best = c;
    }
  }
  return best;
}

function Typed({ text, onDone }: { text: string; onDone: () => void }) {
  const [n, setN] = useState(reduced() ? text.length : 0);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    if (n >= text.length) {
      done.current();
      return;
    }
    const id = setTimeout(() => setN((k) => Math.min(text.length, k + 3)), 16);
    return () => clearTimeout(id);
  }, [n, text]);
  return (
    <>
      {text.slice(0, n)}
      {n < text.length && <span className="caret" aria-hidden="true" />}
    </>
  );
}

function Upstream() {
  const feed = useFeed();
  const [data, setData] = useState<{ incidents: { service: string; title: string; alsoSeen: { service: string; hits: number; of: number }[] }[] } | null>(null);
  const [failed, setFailed] = useState(!API);
  useEffect(() => {
    if (!API) return;
    fetch(`${API}/v1/upstream-now`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setData, () => setFailed(true));
  }, []);
  return (
    <aside className="as-side" aria-labelledby="up-h">
      <p className="kicker">Live</p>
      <h2 id="up-h">Is it upstream now?</h2>
      {data ? (
        data.incidents.length ? (
          <ul className="up-list">
            {data.incidents.slice(0, 4).map((i) => (
              <li key={i.service + i.title}>
                <strong>{nameOf(i.service)}</strong> {i.title}
                <span>
                  Often followed by {i.alsoSeen.slice(0, 3).map((a) => `${nameOf(a.service)} (${a.hits}/${a.of})`).join(", ")}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p>No open incident is at a service that others tend to follow.</p>
        )
      ) : failed ? (
        <p>
          The upstream feed is not reachable from this preview.{" "}
          {feed.open ? `${feed.open.length} incidents are open${feed.sample ? " in the sample" : ""}.` : ""}
        </p>
      ) : (
        <p>Checking…</p>
      )}
      <p className="as-fine">Exploratory: services that tended to fail soon after, not proven dependencies.</p>
    </aside>
  );
}

export function Assistant() {
  const [log, setLog] = useState<Msg[]>([
    {
      who: "fl",
      text: "Ask about an outage. I answer from reviewed incident records only, and say so when I have nothing.",
    },
  ]);
  const [busy, setBusy] = useState(false);
  const [typing, setTyping] = useState<number | null>(null);
  const [q, setQ] = useState("");
  const index = useRef<Entry[] | null>(null);
  const logRef = useRef<HTMLOListElement>(null);

  // scroll the conversation itself, never the page
  useEffect(() => {
    const el = logRef.current;
    if (el && log.length > 1) el.scrollTo({ top: el.scrollHeight, behavior: reduced() ? "auto" : "smooth" });
  }, [log, busy]);

  const ask = async (question: string) => {
    if (!question.trim() || busy) return;
    setLog((l) => [...l, { who: "you", text: question }]);
    setQ("");
    setBusy(true);
    const hit = matchCurated(question);
    let reply: Msg;
    if (hit) {
      reply = { who: "fl", kind: "reviewed", text: hit.answer.replace(/\s*\[\d+\]/g, ""), sources: hit.sources };
    } else {
      try {
        if (!API) throw new Error("no api");
        index.current ??= await fetch(`${API}/v1/search-index`).then((r) => r.json());
        const ws = words(question);
        const found = (index.current ?? [])
          .filter((e) => ws.every((w) => `${nameOf(e.s)} ${e.t}`.toLowerCase().includes(w)))
          .slice(0, 5);
        reply = found.length
          ? {
              who: "fl",
              kind: "search",
              text: `${found.length} matching incident${found.length > 1 ? "s" : ""} in the last six months.`,
              sources: found.map((e, i) => ({ n: String(i + 1), service: nameOf(e.s), date: e.d, title: e.t })),
            }
          : { who: "fl", kind: "none", text: "Nothing in the last six months matches every word. Try a service name." };
      } catch {
        reply = {
          who: "fl",
          kind: "none",
          text: "No reviewed answer matches, and search is not reachable from this preview. Try one of the questions below.",
        };
      }
    }
    await new Promise((r) => setTimeout(r, reduced() ? 0 : 650));
    setLog((l) => {
      setTyping(l.length);
      return [...l, reply];
    });
    setBusy(false);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void ask(q);
  };

  return (
    <main id="main" className="page assistant">
      <header className="page-head dx-wrap">
        <p className="kicker">Assistant</p>
        <h1>
          Ask the <em>record</em>.
        </h1>
        <p className="lead">Answers come from status-page incidents and were checked by hand. No guesses.</p>
      </header>
      <div className="dx-wrap as-grid">
        <section className="chat" aria-label="Conversation">
          <ol ref={logRef} className="log" aria-live="polite">
            {log.map((m, i) => (
              <li key={i} className={`msg ${m.who}`}>
                <p className="m-who">{m.who === "you" ? "You" : m.kind === "reviewed" ? "Reviewed answer" : "Fault Lines"}</p>
                <p className="m-text">
                  {typing === i ? <Typed text={m.text} onDone={() => setTyping(null)} /> : m.text}
                </p>
                {m.sources && typing !== i && (
                  <ul className="m-src">
                    {m.sources.map((s) => (
                      <li key={s.n + s.title}>
                        <span className="src-n">{s.n}</span>
                        <span>
                          <strong>{s.service}</strong> {s.date}
                          <br />
                          {s.title}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
            {busy && (
              <li className="msg fl thinking" aria-label="Thinking">
                <span />
                <span />
                <span />
              </li>
            )}
          </ol>
          <form className="ask" onSubmit={onSubmit}>
            <label htmlFor="ask-q" className="sr">
              Your question
            </label>
            <input
              id="ask-q"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Was Cloudflare down last week?"
              autoComplete="off"
            />
            <button type="submit" disabled={busy || !q.trim()} aria-label="Ask">
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M4 10h11M11 5l5 5-5 5" />
              </svg>
            </button>
          </form>
          <div className="chips" aria-label="Reviewed questions">
            {curated.slice(0, 6).map((c) => (
              <button key={c.question} type="button" onClick={() => void ask(c.question)} disabled={busy}>
                {c.question}
              </button>
            ))}
          </div>
        </section>
        <Upstream />
      </div>
    </main>
  );
}
