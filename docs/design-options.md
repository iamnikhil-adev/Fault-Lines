# Redesign options

Four directions, each with a home page, the results page and the assistant, in light and dark. Production is untouched.

Preview (Vercel preview, not production): https://fault-lines-rimoxo7x8-chandwaninikhilmohan-4341s-projects.vercel.app

| Option | Home | Results | Assistant |
|---|---|---|---|
| A Plate | [/lab/a](https://fault-lines-rimoxo7x8-chandwaninikhilmohan-4341s-projects.vercel.app/lab/a) | [/lab/a/results](https://fault-lines-rimoxo7x8-chandwaninikhilmohan-4341s-projects.vercel.app/lab/a/results) | [/lab/a/assistant](https://fault-lines-rimoxo7x8-chandwaninikhilmohan-4341s-projects.vercel.app/lab/a/assistant) |
| B Signal | [/lab/b](https://fault-lines-rimoxo7x8-chandwaninikhilmohan-4341s-projects.vercel.app/lab/b) | [/lab/b/results](https://fault-lines-rimoxo7x8-chandwaninikhilmohan-4341s-projects.vercel.app/lab/b/results) | [/lab/b/assistant](https://fault-lines-rimoxo7x8-chandwaninikhilmohan-4341s-projects.vercel.app/lab/b/assistant) |
| C Core | [/lab/c](https://fault-lines-rimoxo7x8-chandwaninikhilmohan-4341s-projects.vercel.app/lab/c) | [/lab/c/results](https://fault-lines-rimoxo7x8-chandwaninikhilmohan-4341s-projects.vercel.app/lab/c/results) | [/lab/c/assistant](https://fault-lines-rimoxo7x8-chandwaninikhilmohan-4341s-projects.vercel.app/lab/c/assistant) |
| D Atlas | [/lab/d](https://fault-lines-rimoxo7x8-chandwaninikhilmohan-4341s-projects.vercel.app/lab/d) | [/lab/d/results](https://fault-lines-rimoxo7x8-chandwaninikhilmohan-4341s-projects.vercel.app/lab/d/results) | [/lab/d/assistant](https://fault-lines-rimoxo7x8-chandwaninikhilmohan-4341s-projects.vercel.app/lab/d/assistant) |

The footer of every option has an A–D switcher. The sun/moon button switches theme (circular view-transition wipe, remembered in `localStorage`).

## What all four share

- Splash once per session per option: the mark's two halves slip apart.
- Custom cursor on fine pointers only. Film grain. Lenis smooth scroll on fine pointers, off for reduced motion.
- New favicon and app icons per option (`web/public/lab-icons/`, SVG plus 180/192/512 PNG).
- Live ledger from the same feed as production, with a labelled sample if the feed fails.
- Results: years bar chart, methods bars with a Recall/Precision/F1 toggle and the 80% line, duration dot plot, edges table with lift bars, failed gates shown plainly.
- Assistant: reviewed answers stream in with sources; an "Is it upstream now?" side panel.
- `prefers-reduced-motion` turns off pinning, splash, cursor, smooth scroll and canvas animation. Still a static export.

## The options

**A Plate** (Instrument Serif, Geist, Geist Mono; paper and lilac; default light). An editorial science journal. Contour lines in the hero split along a fault that your pointer and scroll pull apart; a pinned three-stage section slides two plates past each other. Quiet, expensive, reads well. ![A 375 dark](design-options/a-375-dark.jpg)

**B Signal** (Martian Mono, Inter Tight; near-black and lime; default dark). An instrument panel. A live seismograph canvas whose amplitude follows the open-incident count, drafting grid, square corners, stepped motion, a horizontal pinned track of the real edges. The boldest and most "tool"; the mono type is tiring for long reading. ![B 375 dark](design-options/b-375-dark.jpg)

**C Core** (Fraunces, Hanken Grotesk, IBM Plex Mono; charcoal and ember; default dark). A 3D core sample (react-three-fiber) of strata that splits and slips as you scroll, with a glowing seam. The most memorable first screen. The 3D loads on idle only at ≥768px without save-data; smaller screens get a CSS poster and a "View the sample in 3D" button. Heaviest option. ![C 375 dark](design-options/c-375-dark.jpg) ![C 800 dark](design-options/c-800-dark.jpg)

**D Atlas** (Newsreader, Instrument Sans, DM Mono; sage, forest ink and pink; default light). A survey map. A WebGL fragment shader draws a domain-warped contour field with a fault line and a ripple under the pointer; a pinned statement lights up word by word. Warm and distinctive, a little softer as a data product. ![D 375 dark](design-options/d-375-dark.jpg)

## Recommendation

1. **A Plate.** Most expensive-looking with the least weight: no WebGL, editorial type that suits a research project, and the fault motif is the data's own story. Best bet for Lighthouse mobile.
2. **D Atlas.** Most original look; the shader is cheap (one full-screen quad). Pick it if you want warmth over austerity.
3. **C Core.** Biggest wow, but three.js costs bundle size and battery; good as a hero on top of A's system rather than a whole site.
4. **B Signal.** Strong identity, but the all-mono, lime-on-black style is the closest to a known "dev tool" look and the least readable.

## Skipped or not verified

- Only home, results and assistant were redesigned. Map, status, methods and service pages still use the current design.
- No web manifest added (icons only).
- Lighthouse was not run. Reduced motion was implemented but not tested with emulation.
- Checked at 1280 in light and dark for all four. All 12 pages were checked for sideways overflow at 375 and 768 (none). Mobile and tablet results and assistant pages were spot-checked by screenshot; option D's fixed header overlapping content on scroll was found and fixed. Browser-pane screenshots at 375 often caught frames before the entrance animation (hero text missing); the DOM showed the headline present and visible and no horizontal overflow.
- On the preview host the live feed may show stale data, likely because Appwrite and Worker CORS only allow the production host. Not verified.
- A stray empty branch `design/redesign-v2` exists from an early mistake; safe to delete.
