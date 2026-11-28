# design.md — the workstation

The living design spec for muditgarg48.github.io. Every new idea gets written here before it is built, and every build follows what is written here. If the code and this file disagree, fix one of them.

## 1. The idea

**The site is Mudit's machine.** It isn't a brochure that says "software engineer". It's a workstation you walk around: folders, a filing cabinet, a log, a status bar. Visitors should figure out "this person builds things" within seconds, without being told.

Three rules hold it together:

1. **One metaphor, carried everywhere.** Every section is a place on the filesystem. Nothing is decorated "for tech vibes" unless it fits the metaphor.
2. **Real data, never fake.** Coordinates, timestamps, counts, commit hashes and sync times come from real sources (portfolio_data, the GitHub API, the visitor's own cursor). A fake terminal is a paint job. Real telemetry is the detailing.
3. **Quiet by default.** The technical layer is small, mono and low-contrast. It rewards the people who look closely and never gets in the way of the people who are just scanning.

## 2. The filesystem map

| Section | Metaphor | Path label | Phase |
|---|---|---|---|
| Hero / Welcome | boot screen, spec sheet | `~/mudit` | 2 |
| About | `README` | `~/mudit/about` | — |
| Skills (SkillGraph) | dependency graph | inside about | — |
| Journey (Experience) | geolocated log: globe → city | `~/mudit/journey` | 5 |
| Projects | folders on a desk | `~/mudit/projects` | 3 |
| Certificates | filing cabinet, drawers by sort key | `~/mudit/certificates` | 4 |
| Footer | status bar / crowd scene | — | deferred |
| Freelance sections | same system, same labels | `~/mudit/<name>` | — |

The path label comes from the section name (`SectionHeading`), so a new section gets one for free.

## 3. Type system

| Role | Font | Variable | Used for |
|---|---|---|---|
| Text | **Geist** | `--font-style` | body copy, UI |
| Display | Archivo | `--heading-font-style` | section headings |
| Mono | **Geist Mono** | `--mono-font-style` | paths, coordinates, counts, timestamps, status line, code |
| Brand | Pacifico | `--logo-font-style` | the `Mudit.` logo **only**, never changed, so it stays recognisable |
| Specials | Carpenter, Playwrite AR, Passion One | existing vars | ALFRED/loader, hello, quotes: unchanged |

Rules:
- Mono is **metadata**, not content. Never set a paragraph in mono.
- Mono labels are lowercase paths (`~/mudit/projects`) or uppercase keys (`LOC`, `STATUS`). Never use Title Case.
- Mono sits at `--type-meta` and wraps in muted colour (`--font-secondary-color`). The accent colour goes only on the "current" part (e.g. the last segment of a path).
- Swapping Montserrat for Geist was a single-variable change (`layout.js` + `--font-style`). Reverting it is the same one line.

## 4. Colour

Unchanged from the current palette. College blue `#00abf0` (night) / `#00679a` (day) is intentional.

New tokens, all derived from the accent:
- `--grid-line`: the minor grid line, accent at ~5% (night) / ~6% (day)
- `--grid-line-major`: the major grid line, accent at ~9% / ~10%

Still off-palette, to fix when those sections get touched: `#e5c07b` (ExperienceSection.css), `#FFBD2E` (TestimonialsSection.css).

## 5. Backdrop

A **blueprint cutting mat**: a fixed grid behind everything.
- Minor lines every `24px`, major lines every `120px` (5 × minor).
- A radial mask fades it out toward the edges, so it never reads as wallpaper.
- Fixed to the viewport (it doesn't scroll), so content slides over it like paper on a mat.
- Two layers of the same grid (shared `.blueprint-grid` rule in globals.css):
  - **Base** (`body::before`): 45% opacity, edge-faded. Barely there.
  - **Cursor spotlight** (`body::after`): full strength, masked to a soft circle of about 260px around the pointer. `BackdropCursor` (mounted in `layout.js`) sets `--cursor-x/y` on `<html>`, throttled with rAF. The spotlight is off on touch or coarse pointers, and parks off-screen when the pointer leaves the window.
- Since both layers live on `body`, blog and work pages get them too.
- **Loading screen**: two full-strength grid rings sweep outward from the centre like sonar (3.2s, offset by half a cycle so one is always visible). Animated through `@property --pulse-r`. Under reduced motion it freezes as a soft glow behind the logo.

## 6. Section heading

```
~/mudit/projects          ← mono, --type-meta, muted; last segment in accent
PROJECTS                  ← Archivo, existing style
```
The path is `aria-hidden`, because it decorates the heading and doesn't replace it.

**Navbar uses the same language.** Items are mono, lowercase and relative to the logo: `./about`, `./journey`, `./projects`, `./certificates`, `./blogs`. The `./` is always muted. The name is highlight colour, and turns accent when hovered or active. On hover, focus or active, an accent `>` prompt slides in to the left (`> ./projects`), as if that path is the command being run. It's positioned outside the flow, so nothing shifts. Both the desktop bar and the mobile fullscreen menu use this. Items are left-aligned like a listing: on desktop they pack from the left with a fluid gap, and on mobile they stack on a shared left edge while the column stays centred. Both lists keep `2ch` of left padding for the first `>`.

## 7. Status line (home page)

A fixed mono strip in the bottom-left of the site pane:

```
● ~/mudit/projects   x 812  y 2,340   42%
```
- **Path**: the section that sits under 40% of the pane's height (read from the section headings, so new sections just work).
- **x / y**: the cursor position in page coordinates. Shown only on fine pointers (`hover: hover and pointer: fine`).
- **%**: how far the pane has been scrolled.
- Hidden when the site pane is narrower than 640px (see §8). It's `aria-hidden`, since it is decoration.
- The ALFRED button sits right-middle, so the bottom-left corner is free.

## 8. Responsiveness: the rules every component follows

The site pane **shrinks when ALFRED's dock opens**, so the viewport width lies to you.

1. **Use container queries** (`@container site (...)`) for layout inside the home page, not `@media (max-width)`. Use `@media` only for things tied to the device itself: pointer type, `prefers-reduced-motion`, `prefers-color-scheme`.
2. **Use fluid type tokens** defined on `.site-pane` (`--type-*`, written in `cqi`). New sizes become a new token, not a hard-coded rem.
3. **Breakpoints** (container width):

| Name | Width | Behaviour |
|---|---|---|
| `xs` | < 480px | single column; decorative layers off; metaphors collapse into their simplest list form |
| `sm` | 480–640px | single column; status line hidden |
| `md` | 640–1000px | two columns where it makes sense; metaphors fully on |
| `lg` | > 1000px | full layouts |

4. **Every metaphor has a collapsed form.** Folders → a list (`ls -l`). Cabinet → a stack of tabs. Globe → a stepped list of cities with a small map. Collapse; don't cram.
5. **Touch has no hover.** Every hover reveal also opens on tap or focus.
6. **Reduced motion:** the state changes still happen, just without the motion.

## 9. Phases

1. **Foundation.** Geist/Geist Mono, the backdrop, section path labels, the status line. *(this phase)*
2. **Hero.** A spec sheet (name plus labelled real stats: `LOC`, `STATUS`, `STACK`, `UPTIME` since the first commit), with the values resolving in on load. The boot-sequence feel can reuse the existing LoadingScreen instead of adding a second intro.
3. **Project folders.** Hovering opens the front flap and 2–3 files peek out (README, stack, screenshot), each showing a real snippet (`last commit 4d ago` from `enrichProjectsWithRepoLastUpdated`). Clicking opens the project. An `ls -l` list toggle is always available.
4. **Certificate cabinet.** The existing sort dropdown becomes "switch drawer": the old drawer closes and the new one opens, with tabs grouped by issuer, year or domain. Clicking a tab lifts the folder to show the certificate. Uses `tablist` semantics. Collapses to a stack of tabs.
5. **Journey: globe → city.** See §10.
6. *(deferred)* Footer status bar plus the crowd scene. See the memory notes.

## 10. Journey: geolocation detail

The globe has to zoom into **city level**, not just country. That rules out globe-only libraries (cobe, globe.gl). The plan is **MapLibre GL v5**, which does globe projection and street-level zoom in a single engine, with free vector tiles (OpenFreeMap, no API key) and a dark/light style tinted to the palette. It is lazy-loaded only when the Journey section gets near the viewport.

On scroll, each timeline entry flies the camera: globe → country → city → campus/office pin, with a mono readout (`DUBLIN 53.3438°N 6.2546°W`). An arc is drawn between consecutive stops.

Stops (from experience_data.json and education_history.json):

| # | When | Place | Pin | Coords (approx., verify) |
|---|---|---|---|---|
| 1 | –Jun '19 | Kanpur, Uttar Pradesh, IN | Sheiling House School | 26.45°N, 80.33°E (city) |
| 2 | Aug '19–Aug '21 | Patiala, Punjab, IN | Thapar Institute | 30.355°N, 76.365°E |
| 3 | Sept '21–Jun '24 | Dublin, IE | Trinity College Dublin | 53.3438°N, 6.2546°W |
| 3a | Jan–Aug '23 | Dublin, IE | General Motors | ? (office location needed) |
| 4 | Jan '25–Jan '26 | Ireland (remote) | Gravitad Systems | ? (city needed) |
| 5 | Jan '26– | India (remote) | Self-employed | ? (city needed) |

Open data questions (answer before phase 5):
- GM's office: which part of Dublin?
- Gravitad (remote, "Ireland"): which city were you in?
- Self-employed (remote, "India"): which city?
- Where were you between Jun '24 and Jan '25?
- Should coordinates go into portfolio_data (a `geo: {lat, lng}` field) or stay local to this repo? Recommendation: portfolio_data, so ALFRED can use them too.

Mobile: the map shrinks to a fixed-height strip above a stepped list. Tapping a stop flies there. There's no scroll-jacking.

## 11. Changelog

- 2026-11-29: file created. Metaphor approved. Phase 1 specced.
- 2026-11-29: backdrop dimmed, cursor spotlight added, loading-screen sonar pulse added.
