# Production Lighthouse, mobile, 2026-12-15

Site: https://fault-lines-eight.vercel.app, design E. Bar from PLAN: LCP < 2.5 s, initial JS < 350 KB gzipped.

## Before the fix (first measurement after the redesign)
| Page | Perf | LCP | Initial JS |
|---|---|---|---|
| / | 71 | 4.1 s | 166 KB |
| /map | 83 | 3.7 s | 158 KB |
| /results | 74 | 3.7 s | 153 KB |
| /assistant | 90 | 1.1 s | 158 KB |
| /methods | 78 | 4.6 s | 151 KB |

Cause: `Reveal` (web/app/lab/_kit/hooks.tsx) hid every block with opacity 0 after hydration, including blocks already on the first screen, then faded them in. The LCP paragraph appeared only after that fade.

## After the fix (commit 170ed0b: first-screen blocks are no longer hidden)
| Page | Perf | Accessibility | Best practices | SEO | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|
| / | 92 | 100 | 100 | 100 | 1.5 s | 290 ms | 0.024 |
| /map | 93 | 100 | 100 | 100 | 1.5 s | 270 ms | 0 |
| /results | 91 | 100 | 100 | 100 | 1.0 s | 350 ms | 0 |
| /assistant | 97 | 100 | 100 | 100 | 1.3 s | 150 ms | 0 |
| /methods | 87 to 98 | 100 | 100 | 100 | 1.0 to 3.5 s | 200 ms | 0 |

/methods was run four times: LCP 3.5, 1.0, 3.4 and 1.2 s. It is bimodal, median about 1.2 s, and about one run in three goes over 2.5 s. Cause not found.

Not measured: frame rate on the integrated and NVIDIA GPUs, and a real phone. Initial JS is about 150 to 165 KB transferred per page, far under the 350 KB budget.
