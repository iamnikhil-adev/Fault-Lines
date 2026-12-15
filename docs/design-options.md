# Redesign options

## Round 2: option E approved, changed and rolled out to every page

Design E is now the whole site, not only `/lab/e`. Preview only: nothing is pushed and production is untouched.

| Page | Link |
|---|---|
| Home | [/](https://fault-lines-lkpavkdrx-chandwaninikhilmohan-4341s-projects.vercel.app/) |
| Map | [/map](https://fault-lines-lkpavkdrx-chandwaninikhilmohan-4341s-projects.vercel.app/map) |
| Services, one service | [/services](https://fault-lines-lkpavkdrx-chandwaninikhilmohan-4341s-projects.vercel.app/services), [/services/github](https://fault-lines-lkpavkdrx-chandwaninikhilmohan-4341s-projects.vercel.app/services/github) |
| Results | [/results](https://fault-lines-lkpavkdrx-chandwaninikhilmohan-4341s-projects.vercel.app/results) |
| Methods, status | [/methods](https://fault-lines-lkpavkdrx-chandwaninikhilmohan-4341s-projects.vercel.app/methods), [/status](https://fault-lines-lkpavkdrx-chandwaninikhilmohan-4341s-projects.vercel.app/status) |
| Assistant | [/assistant](https://fault-lines-lkpavkdrx-chandwaninikhilmohan-4341s-projects.vercel.app/assistant) |

### The eight changes

1. **Ocean blue instead of pink.** Dark: accent #3ea6e0, text accent #6cc0ee. Light: #0b6aa0 buttons with white text, #0a5f8f text accent. Also changed: cursor glow, brand mark, favicon, app icons, both manifests, map lines and focus rings. Every pair passes AA; the lowest is 4.55:1 (light link text on the darkest card).
2. **Hero count.** The "open now" number spins in like an odometer. Then the severity labels arrive one at a time, 0.65 s apart: each starts at the centre of the card, blurred and small, and slides into its place in focus. With reduced motion everything shows at once.
3. **Left scroll indicator removed.** It was the old site's "pour level" bar, which still drew behind every page. The old header and controls are gone with it.
4. **Open now.** The rows arrive one after another (0.14 s apart), and the text now says the list is refreshed every hour.
5. **Background.** The thin straight line is now a red crack: irregular, with five branches and a soft glow that breathes slowly. The rock layers split along the crack's exact edge, and the right side still slips as you scroll. The crack sits at about 70% across so it stays clear of the reading column, and is fainter on phones. **Third accent: lime (#c6f23a)**, used only for the small "Live" pill on the home page (dark text on lime, 14:1). It differs from blue, red and the severity colours (red, orange, yellow).
6. **"Built by" footer on every page:** Nikhil, a link to github.com/iamnikhil-adev and the repository; the data sources (status pages of 286 services, the Google Cloud and AWS health feeds); and the note "disclosed incidents, not all outages; a link in time is not a cause". No email or other personal details.
7. **SEO.** The real pages are indexable; `/lab` stays noindex and is disallowed in robots.txt. Each page has its own title, description and canonical. Every page has Open Graph and Twitter cards with a new 1200×630 image (`/og.png`). The home page has JSON-LD (WebSite and Dataset). `sitemap.xml` lists the 7 pages and all 286 service pages. Each page has one h1 and ordered headings. Every image is decorative (`aria-hidden`) or has a text alternative.
8. **Console error.** The cause: Appwrite answers only origins registered as web platforms in its console, which are production (fault-lines-eight.vercel.app) and localhost. Preview hosts get a 403 with no CORS header, which the browser logs. The Worker allows any origin. The fix is in the site, with no Worker or Terraform change: the page asks Appwrite only from those registered hosts and reads the Worker everywhere else. The preview console now has zero errors. To use Appwrite on previews as well, add a web platform for `*.vercel.app` in the Appwrite console; that is optional.

### Checks

- `next build` passes; every route is static.
- **Lighthouse, mobile, on the preview:**

| Page | Accessibility | Best practices | SEO | Agentic browsing |
|---|---|---|---|---|
| Home | 100 | 100 | 66 | 100 |
| Map | 100 | 100 | 66 | 100 |
| Results | 100 | 100 | 66 | 50 |
| Assistant | 100 | 100 | 66 | 100 |

- **Why SEO shows 66 on the preview:** its only failure is `is-crawlable`, and the reason is the `X-Robots-Tag: noindex` header that Vercel adds to every preview deployment. The pages carry no noindex of their own. Audited on localhost, which sends no such header, home and results score SEO 100. Production gets no such header.
- Best practices went from 96 to 100 because the console error is gone. Results' agentic-browsing 50 is unchanged from round 1.
- **Overflow:** 9 pages (the 8 real ones plus /lab/e), each at 375, 768 and 1280 in dark and light (54 combinations). None scrolls sideways.
- **Reduced motion:** no splash, custom cursor, smooth scroll or running animations. The count, labels and rows show at once.
- **Screenshots:** `docs/design-options/e2-home-1280-dark.jpg` and `e2-map-375-light.jpg`.

### Not done or not verified

- Speed was not re-timed. The headline, the largest paint, is unchanged from round 1 (1.66 s).
- The real site reuses the components in `web/app/lab/_kit`; moving them out of `lab/` is a tidy-up for later.
- Methods, status, services and the service pages keep their content and layout in E's colours and type, not a redesign of each.
- The old 3D test page at `/lab` lost the old site header; it is a noindex test page.
- Old rules for the previous home and header are left in `globals.css` unused.

## Round 1: option E, Seam, the merged design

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
