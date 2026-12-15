# Redesign options

## Option E, Seam: the merged design (new)

Built from your feedback on A to D. Preview only; production untouched.

| Page | Link |
|---|---|
| Home | [/lab/e](https://fault-lines-hqxog7kio-chandwaninikhilmohan-4341s-projects.vercel.app/lab/e) |
| Map (new) | [/lab/e/map](https://fault-lines-hqxog7kio-chandwaninikhilmohan-4341s-projects.vercel.app/lab/e/map) |
| Results | [/lab/e/results](https://fault-lines-hqxog7kio-chandwaninikhilmohan-4341s-projects.vercel.app/lab/e/results) |
| Assistant | [/lab/e/assistant](https://fault-lines-hqxog7kio-chandwaninikhilmohan-4341s-projects.vercel.app/lab/e/assistant) |

### Your ten points

1. **Cursor glow from C:** kept as is: the glowing dot that follows the pointer, now pink. It only appears with a mouse or trackpad.
2. **Pink from D, black from C:** C's near-black (#0f1113) is the dark base and D's pink (#ff8fb1) the accent. In light theme the base is a cool grey and the pink darkens to #b3245a so text stays readable. C's fonts (Fraunces, Hanken Grotesk, IBM Plex Mono) are kept.
3. **New background:** faint horizontal rock layers cut by one diagonal fault. A thin pink line glows along the fault, with a slow pulse of light running down it. As you scroll, the right-hand block slips half a layer, so the lines stop meeting. It is pure CSS, with no canvas or WebGL, and it stops under reduced motion.
4. **New arrow effect:** on hover or keyboard focus, the arrow leaves along its own direction and a twin slides in behind it. Diagonal arrows go up and right, the button arrow goes straight right. It is used on the hero buttons, the next cards and the map's service links.
5. **Running names:** the service-name marquee no longer pauses under the pointer. A hovered name only turns pink.
6. **New map page:** all 286 services sit on a ring, grouped by category. Pink curves show the 60 strongest pairs from `dependency_map.json`, thicker for higher lift. Open incidents are marked on the rim with C's severity rule: colour, plus shape (diamond critical, triangle major, ring minor or notice), plus the word in the list. Hover or click a service, or type its name, to light up its pairs and see the partners with their lift. Below the ring are "Affected now" buttons and a full directory by category, so nothing depends on the drawing.
7. **Theme switch:** 1150ms instead of 520ms, with a gentle ease-in-out. The circle now grows from the switch itself and has a soft 120px edge instead of a hard one. Under reduced motion the theme changes instantly.
8. **Card cover-up:** C's "The strongest pairs" stacked sticky cards, in the new palette.
9. **Favicon of C:** C's mark is used unchanged for the favicon and the 180, 192 and 512 icons. A web manifest was added (`/lab-icons/e.webmanifest`).
10. **Assistant:** all four options already shared one assistant (reviewed answers that stream in with sources, suggested questions, and the "Is it upstream now?" panel). E keeps all of it, styled in the merged look.

### How I read the unclear points (please correct me)

- **3, "Background of none":** none of the four backgrounds suited you, so E has a new one, not reused from A to D.
- **4, "The arrow effect of none":** none of the arrow effects suited you, so I designed a new hover motion for link and button arrows. I left the pointer itself as C's glow, since you asked for that in point 1.
- **10, "Merge Assistant":** one assistant page in the merged design that keeps the best of the four. Since they already shared their features, the merge is mostly visual.

### Checks

- **Widths and themes:** 375, 768 and 1280, light and dark, on home, map and assistant. No sideways overflow.
- **Problems fixed during checks:** on the map, the selected service's pairs were not highlighting in light theme, the category labels crowded each other on the left, and the count at the centre sat on top of the lines. On phones the ring labels are hidden; the directory below lists every category.
- **Reduced motion** (emulated in Playwright): no splash, custom cursor, smooth scroll or running animation, and every element is visible. The theme changes instantly.
- **Lighthouse mobile** on the preview:

| Page | Accessibility | Best practices | SEO |
|---|---|---|---|
| Home | 100 | 96 | 60 |
| Map | 100 | 96 | 60 |
| Results | 100 | 100 | 60 |
| Assistant | 100 | 96 | 60 |

  - SEO is 60 only because the lab pages are marked `noindex` on purpose.
  - The 96s come from one console error: the Appwrite feed refuses requests from the preview host (CORS; confirmed in the console). The page then falls back to the Worker API.
  - The Lighthouse tool here leaves out the performance category, so load speed was measured with a separate trace on throttled mobile (Slow 4G, CPU 4x): LCP 1.66s and CLS 0.05 on the home page. The first trace showed LCP 2.59s because the headline faded in from invisible; it now only rises into place.

![E home, dark](design-options/e-1280-dark.jpg) ![E home, light](design-options/e-1280-light.jpg)
![Strongest pairs cards](design-options/e-pairs-cards.jpg) ![Map, 768 dark](design-options/e-map-768-dark.jpg)
![Map, 375 dark](design-options/e-map-375-dark.jpg) ![Assistant, 768 dark](design-options/e-assistant-768-dark.jpg)

### Not done

- Only the E pages use the new design. Rolling it out to every page is the later task.
- The map has no zoom or pan; the ring is built for overview and the list below for detail.
- Load speed was measured on the home page only.

---

## Options A to D

Four directions, each with a home page, the results page and the assistant, in light and dark. Production is untouched.

Preview (Vercel preview, not production): https://fault-lines-hqxog7kio-chandwaninikhilmohan-4341s-projects.vercel.app

| Option | Home | Results | Assistant |
|---|---|---|---|
| A Plate | [/lab/a](https://fault-lines-hqxog7kio-chandwaninikhilmohan-4341s-projects.vercel.app/lab/a) | [/lab/a/results](https://fault-lines-hqxog7kio-chandwaninikhilmohan-4341s-projects.vercel.app/lab/a/results) | [/lab/a/assistant](https://fault-lines-hqxog7kio-chandwaninikhilmohan-4341s-projects.vercel.app/lab/a/assistant) |
| B Signal | [/lab/b](https://fault-lines-hqxog7kio-chandwaninikhilmohan-4341s-projects.vercel.app/lab/b) | [/lab/b/results](https://fault-lines-hqxog7kio-chandwaninikhilmohan-4341s-projects.vercel.app/lab/b/results) | [/lab/b/assistant](https://fault-lines-hqxog7kio-chandwaninikhilmohan-4341s-projects.vercel.app/lab/b/assistant) |
| C Core | [/lab/c](https://fault-lines-hqxog7kio-chandwaninikhilmohan-4341s-projects.vercel.app/lab/c) | [/lab/c/results](https://fault-lines-hqxog7kio-chandwaninikhilmohan-4341s-projects.vercel.app/lab/c/results) | [/lab/c/assistant](https://fault-lines-hqxog7kio-chandwaninikhilmohan-4341s-projects.vercel.app/lab/c/assistant) |
| D Atlas | [/lab/d](https://fault-lines-hqxog7kio-chandwaninikhilmohan-4341s-projects.vercel.app/lab/d) | [/lab/d/results](https://fault-lines-hqxog7kio-chandwaninikhilmohan-4341s-projects.vercel.app/lab/d/results) | [/lab/d/assistant](https://fault-lines-hqxog7kio-chandwaninikhilmohan-4341s-projects.vercel.app/lab/d/assistant) |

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
