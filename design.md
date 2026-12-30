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
| About | `README` (§16) | `~/mudit/about` | built 2026-12-21, in review |
| Skill graph | dependency graph | `~/mudit/skill-graph` | — |
| Journey (Experience) | `git log --graph`, with a `whereami` map beside it | `~/mudit/journey` | 5 |
| Projects | folders on a desk | `~/mudit/projects` | 3 |
| Certificates | filing cabinet, drawers by sort key | `~/mudit/certificates` | 4 |
| Blog wall (recruiter only; the page's end) | a full-width strip (no borders), `> cd blogs` + a random line ("Still wanna explore my mind?") + `↗`, accent wash from the left on hover; opens `/blogs`. **On touch (`hover: none`) the hovered look is the resting look** (wash at 70%, accent line, nudged arrow) so it reads as a button, and pressing brightens it. Then the city's caption: **"Each lit window is a brain cell drafting a blog."** (Archivo 600 at `--type-subhead`, a step below the blog line; right-aligned to the city's right edge, in accent, the city's ink, so it reads as part of the scene), then the **city**, its water running straight into the footer bar (no gap, no border). **Footer bar** (`Footer.jsx`): one row on the content width, `// end of the road. nice view, though.` on the left (recruiter mode only, passed by HomePage as `aside`), `BUILT / HOST / SYNC` right-aligned. Below 640px it wraps and keeps 5.5rem clear at the bottom for ALFRED's fixed button. `min-height: 70vh` so its heading can reach the rail's 40% landing line. **The city** (`FooterScene` + `skyline.js`): a line-drawn city at night (lit windows flicker, masts blink, one moon over the water) in one ink (accent), Geist Mono, in a `<pre>`. `skyline.js` is adapted from ascii.rest's 64-column `skyline` (MIT, credited in the file) so it fills any width: the city repeats every 70 columns, every other block mirrored, moon only once. **Height sets the text size** (34% of the screen's height, at most 15px type); **the content width (`min(1100px, 90%)`) sets how many columns get drawn**, so it's full width but low. 10 fps, only while on screen; one still frame under reduced motion; `aria-hidden`. No dependency. Chosen 2026-12-21 over ruled-mountains, train, starlings and bonsai, all tried in place | `~/mudit/blog-wall` | — |
| Footer | status bar (`BUILT` / `HOST` / `SYNC`, mono, centred); crowd scene still deferred | — | status bar built |
| Freelance sections | same system, same labels, **plain words** (§18) | `~/mudit/<name>` | in progress |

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
- **Plotted figures** (`components/BackdropFigures`, home page only, in review): thin line drawings after bookofshapes.com, plotted onto the mat behind the content. **The scroll holds the pen:** a section's figure draws itself line by line as the section arrives, turns and changes shape while it's read, and is rubbed out as it leaves. Nothing moves when the page is still.
  - **Each figure is its section's content, built from its real count** (§1 rule 2): hero, blocks growing out of a cutting mat; About, a fingerprint; Projects, a stack of folders lifting apart (one per project); Certificates, the engraved rosette certificates are printed with (one strand per certificate); Services, a gyroscope (one ring per service); Works, case folders with their sheets; Testimonials, voices as spreading rings (one source per testimonial); Process, a staircase (one tread per step).
  - **None behind the skill graph, Journey or the blog wall:** the graph, the globe and the skyline are already the showpiece there.
  - One SVG path in accent, 1px, 20% opacity (13% at ≤760px, where text covers the whole width). Hidden behind the receipt. Reduced motion: each figure stands complete and still while its section is mid-screen.
- **Loading screen**: two full-strength grid rings sweep outward from the centre like sonar (3.2s, offset by half a cycle so one is always visible). Animated through `@property --pulse-r`. Under reduced motion it freezes as a soft glow behind the logo.

## 6. Section heading

```
~/mudit/projects          ← mono, --type-meta, muted; last segment in accent
PROJECTS                  ← Archivo, existing style
```
The path is `aria-hidden`, because it decorates the heading and doesn't replace it. Left-aligned (the section rail in §7 carries the names on the right).

**Spacing between sections (2026-12-21):** every section is `padding: 1rem 5%` (vertical fixed, not a % of the width) and has no `min-height`, so the gap from one section's last content to the next heading's path is the same everywhere: 1rem + 1rem + the heading's top margin = 80px (48px on phones, where the heading's margin is 2rem). Only the last section (blog wall) keeps a minimum height, so the rail can land its name. A section that needs more room says so inside itself, never with outer padding.

**Mode toggle (2026-12-23, `components/ModeToggle`):** a selector knob straight on the page, no plate or pill: `MY STORY` and `YOUR IDEA` either side (mono, uppercase, spaced; muted, the live one in highlight colour, the other turns accent on hover), a small LED over the live word that glows accent, and a round knob between them whose accent pointer turns to ±45° onto one of two printed ticks with a little overshoot. The words (`MODE_LABELS` in `config/siteMode.js`) are about who the side is for: the career side is my story, the client side is your idea; the terminal takes the same words (§12); the internal mode names (`recruiter`/`freelance`) are unchanged. A real `<button>`. Tried in place and dropped: ALFRED walking between the words (one mascot per screen at most), a lever on a screwed plate, a split-flap board (alone and behind the lever or knob), a label-maker tape.

**Navbar (since 2026-12-21): the logo and the mode toggle, nothing else.** The section rail (§7) carries the section names and blogs became the last section (§2: a strip that opens `/blogs`), so every link left the bar. The mobile menu is unchanged (the terminal + toggle). The rest of this paragraph is the old link style, kept for the record. Items were mono, lowercase and relative to the logo: `./about`, `./journey`, `./projects`, `./certificates`, `./blogs`. The `./` is always muted. The name is highlight colour, and turns accent when hovered or active. On hover, focus or active, an accent `>` prompt slides in to the left (`> ./projects`), as if that path is the command being run. It's positioned outside the flow, so nothing shifts. Both the desktop bar and the mobile fullscreen menu use this. Items are left-aligned like a listing: on desktop they pack from the left with a fluid gap, and on mobile they stack on a shared left edge while the column stays centred. Both lists keep `2ch` of left padding for the first `>`.

## 7. Status line (home page)

Bare mono numbers in the bottom-left of the site pane, no container, no labels:

```
812   2,340
```
- The cursor position in page coordinates. Shown only on fine pointers (`hover: hover and pointer: fine`).
- Hidden when the site pane is narrower than 640px (see §8). It's `aria-hidden`, since it is decoration.

**Section rail** (right edge, after getartcraft.com). Section names come from the section headings, so new sections just work. Upcoming names sit stacked small at the bottom. As a section's heading scrolls in from below the fold, its name peels off the stack letter by letter, rides up the rail rotated (reading bottom-up), and lands large at the top once the heading reaches 40% of the pane, while the previous name shrinks into the list of past sections above it. Every letter's pose is a pure function of a slightly eased scroll position, so scrolling up plays it backwards. Beside it, a ruler: a tape with a tick per 1% of the page (numbered every 5) that scrolls with the page, lined up so the tick under the accent marker reads the scroll %, shown as a rolling-digit odometer (`023%`). Ticks swell around the marker while scrolling. **Hovering the ruler opens the rail**: the tape zooms out to fit 0–100, a shaded box shows the part of the page on screen, a line follows the cursor, the rail frosts over the content, and every section name moves to its spot on the ruler at one size. Names are clickable in every state, open or not (smooth scroll to the section); only the ruler opens the map, so names stay put under the cursor. Clicking or dragging the ruler scrolls to that point. Reduced motion: names jump between the stacks without travelling, and the ruler zooms without easing. The ruler replaces the site pane's native scrollbar, which is hidden. Below 1000px of pane width there's no gutter for the names, so the rail compacts to a slim 26px ruler (marker, %, no numbers); on touch, a finger on it zooms the ruler out and drags to scrub, and lifting it collapses the ruler again. `aria-hidden`. The rail leaves the same gap at the bottom as at the top (6rem; 5rem compact).

**ALFRED's button** sits centred in that bottom gap, on the right edge under the ruler. It's a command, not a pill: a muted `// ask me about mudit` comment (`// ask me how mudit can help` in freelance mode) (`--type-meta`) over a mono `> alfred` (`--type-body`, 600; the same command the terminal takes), the `>` in accent and the word in highlight colour. Behind it, a frosted backing (the open rail's recipe: 70% page colour, 8px blur) with an accent glow from the screen edge (like the Journey peek tab), both fading out to the left. Hover or focus turns the word accent and brightens the glow. No icon, no gradient fill, no shadow. 64px tall. Its accessible name stays "Chat with A.L.F.R.E.D.".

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

4. **Every metaphor has a collapsed form.** Folders → a list (`ls -l`). Cabinet → a stack of tabs. Journey → the map moves above the log, the dates above each entry. Collapse; don't cram.
5. **Touch has no hover.** Every hover reveal also opens on tap or focus.
6. **Reduced motion:** the state changes still happen, just without the motion.

## 9. Phases

1. **Foundation.** Geist/Geist Mono, the backdrop, section path labels, the status line, the navbar paths. *(done)*
2. **Hero.** The prompt. See §12. *(done, committed)*
3. **Project folders.** See §13. *(built, in review)*
4. **Certificate cabinet.** See §14. *(cabinet built, in review; FilterBar restyle next)*
5. **Journey: the log.** See §10. *(rebuilt 2026-12-19, in review; the interactive globe it replaced is in the changelog)*
6. *(deferred)* Footer status bar plus the crowd scene. See the memory notes.

## 10. Journey: the log, with where as a guiding light

**Why it changed (2026-12-19):** the interactive globe gave the drama to the least important part (school → college flights) and squeezed the career into one zoomed-in city; what was done sat behind clicks as a one-line tooltip; and the geography kept fighting the story (a remote job drawn as a trip). What was done leads now; where is a small light beside it.

```
$ git log --graph                                              ┌ $ whereami ──────────────┐
jan '26 – present   ●  ▭ experience · remote                   │  · · · ·· · · · · ·      │
        dublin.ie   │  Software Engineer, Consultant and …     │ ·· ◉ dublin.ie ·· · ·    │
                    │  Self Employed ↗                         │  ⇣ ·  ·  ·   ╲  · ·     │
                    │  – Consulted clients … up to 60-80% …    │  ○ las-palmas.es ╲ · ·   │
                    │  [Web Development] [App Development] …   │  · ·   ·    patiala.in ● │
                    │                                          │              ● kanpur.in│
jan '23 – aug '23   ●╮╮ ▭ experience · hybrid                  │ LOC  dublin.ie 53.35°N … │
        dublin.ie   ││││ Software Engineer Intern              │ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─  │
                    │││  General Motors ↗ · 3 points · tags    │ 3 cities · 7,461 km · 1… │
                    │││  > cat general-motors  1 testimonial   └──────────────────────────┘
sept '21 – aug '23  │○│ ⌂ education  B.A.I. in Computer Engineering …
aug '19 – aug '23   │ ○ ⌂ education  B.Tech. in Computer Engineering …
```

- **The log** (`<ol>`, newest first, by start date): every entry from experience_data + education_history, placed or not. A row is two columns: **the graph** | **the entry**. (2026-12-20: the 8.5rem dates column is gone; its width went to the content.) **When and where** ride on the entry's first line, right of the kicker: `▭ experience · hybrid ……… jan '23 – aug '23 · dublin.ie` (mono, lowercase, dates accent on the row being read, `⇢ las-palmas.es` for a remote team). Narrow, they wrap under the kicker as plain text.
- **Roles at one organisation are two stops on one stretch of road** (2026-12-20): neighbouring rows with the same `name` and kind get a dotted detour (accent, 55%) from one commit out to the right of the graph and back into the next (a free-floating side bulge was tried and looked detached; an SVG in the upper row's graph, `preserveAspectRatio="none"` with a non-scaling stroke; both dots sit at `--dot-y`, so it spans exactly that row). Each role keeps its org line; only the last shows the logo. (A shared company heading row was tried first and dropped: it floated.) It's not a branch: branches mean time overlap only (an entry still running when a newer one started), so the graph keeps saying what ran in parallel.
- **Only the latest entry is open** (2026-12-20). The rest show their kicker, when and where, title and org, then `> cat <leaf>  3 points · 13 tech · 1 testimonial`; the window has the rest.
- **The entry:** a mono kicker (glyph + `experience · hybrid` / `education`), the role or degree (Geist 600, `--type-role`), the org (links out), then **every point inline**: what was done is the content, not a tooltip. Figures in a line (`96.4%`, `top 10`, `200+`, `60-80%`; regex `FIGURE`) are set in highlight colour so a skim catches them. Education drops its `Relevant Coursework` line from the log (a transcript, not something done). Tech: the first 6 as hairline tags.
- **`> cat <leaf>`** opens the entry's FolderWindow (`~/mudit/journey/<host>/<leaf>`: every point, every tag, testimonials, the logo watermark). Testimonials there are the freelance notes (§18.4, `components/TestimonialNotes`, 2026-12-22; was a carousel of speech bubbles): taped paper notes in recruiter colours, `by.role · <org>` under the name, the entry's logo as the stamp, the data's `links` as `↗` links; sized to the window (`min(24rem, 78cqi)`), one note pinned alone. On the open entry it only shows when the window has more than the row: `coursework · +7 tech · 1 testimonial`.
- **The graph is `git log --graph` for a life:** each entry is a commit at its start date. An entry still running when newer ones started (the B.Tech and B.A.I. during the IEP years, both alongside GM) becomes a **branch**: it forks off the main line at the newest row it overlaps and ends at its own row. Lanes are assigned greedily (`layoutGraph`), three here. Filled dot = experience, ring = education; the row being read turns its dot accent with a soft halo. The lines are spans in the row (rows touch, padding not gaps) and a fork is one bordered, rounded corner, so there's no SVG and nothing to measure.
- **Which row is "being read":** the one crossing the middle of the viewport (IntersectionObserver, `-45% 0px -50%`), or whichever the pointer or focus is on.
- **Scroll snap (2026-12-20):** each row settles centred on the screen, right in the "being read" band. `scroll-snap-type: y proximity` on the site pane (it's the scroller) via `:has(#experience-section)`, `scroll-snap-align: center` on rows only, so the rest of the site scrolls freely and nav jumps still land.
- **The guiding light (`JourneyTrail`, `aria-hidden`: it repeats the log):** a glimpse of the planet's edge (2026-12-20, after a photo of Earth's limb at night, mirrored), no card. It's as tall as the screen and sticky for the length of the section (`top: 0; height: 100dvh`), and spans the whole journey **behind the log** (both grid columns, log above it): the planet's edge curves down behind the entries (`--limb: 0.36` of the width), the place sits in the open right column (`--focus-x: 0.78`). It fades in from the left so the text stays readable, out before the section's right edge, and at its top and bottom (one CSS mask, two gradients intersected). The canvas reads `--limb`/`--focus-x` from CSS, so each layout sets its own. **Calm behind the text (2026-12-20):** land dots only come in past the log (`--dots-from: 0.6` → `--dots-full: 0.74` of the width; 0 on small screens), so behind the entries just the curved edge and its glow show; land is dim (alpha 0.1–0.48) so the cities lead; labels get a page-colour halo; the readout sits under `$ whereami` as one block at the top of the right column.
  - **Canvas 2D, drawn only on change** (a turn, a resize): no frame loop at rest. Orthographic projection done by hand: turn the focus to face you, then swing it left of centre so the planet's left edge (with a thin 16px rim of lit air, kept inside the canvas) shows. Night-side body gradient; land as dots that shrink and fade toward the edge.
  - **Land:** the whole world at 1° on an equal-area grid (round(360·cos lat) cells per row), 11,866 dots, baked into `journeyUtils.js` as a 3.9 KB run-length mask from world-atlas land-50m. Islands smaller than a cell (Gran Canaria) get no dot. No tiles, no WebGL, no fetch.
  - **Turning:** the focus is the entry's city (between it and the remote team's city when there is one). A move eases in/out (cubic), 0.7–1.6s by distance, pulling back up to 40% on long ones; reduced motion jumps. **Work with no place** (freelance: clients anywhere) pulls back to the whole route: the globe shrinks 60% around the mean of the cities, and the readout says `LOC anywhere remote`.
  - **Cities are map pins** (HTML, moved by the draw; 2026-12-20): a teardrop with the kind icon (mortarboard / briefcase, `KindIcon.jsx`, shared with the log) of what you did there: the entry being read, `work` for a remote team, else the latest entry there. Here: accent fill; remote team: accent outline; visited: text colour; not yet: muted. Mono host label to the right, flipped left when another city sits just to its right (patiala.in). Pins fade in with the land dots (`--dots-from`), so none land on the text. The canvas keeps a soft city light under visited ones and the ping on the current one.
  - **Legs**, bowed toward the top, light up as the reading reaches them. A remote job somewhere else is a **link, not a move**: dashed, lit only while that entry is read, and you stay where you were (no flight there and back). `km` counts only what was travelled.
  - **Readout:** `LOC dublin.ie 53.35°N 6.26°W`, `TEAM las-palmas.es remote` when there is one, then `3 cities · 7,461 km travelled · 1 remote`.
- **Data (2026-12-20): one source, no journey file.** Each entry in experience_data / education_history says where you were in its own `geo` (`{ city, host, lat, lng }`, city centre), and a remote team elsewhere in `team_geo` (Gravitad → Las Palmas). The journey's order is the entries' `start` dates. A new job = one entry in one file. Fields are **added only** (nothing renamed or reshaped), so the old site and v2 keep working and the RAG gets the places as text; both files' `_meta` describe them. They're live in portfolio_data (2026-12-20); `page.js` fetches them like every other file (the `data-drafts/` stand-ins are gone). New fields get drafted the same way: a copy in `data-drafts/` until pasted into portfolio_data. An entry without `geo` is work with no single place: its row says `anywhere` (Self Employed: `location: "Remote"`, no `geo`). `journey_data.json` is gone.
- **Logos:** each organisation's logo sits faint behind its entry, bottom right, where the lines run short (light silhouette, 7%, 13% on the row being read). From the entry's `logo` field only (experience_data gained them: GM's wordmark SVG from Wikimedia, Gravitad's white PNG). Not by domain: brandfetch now redirects unregistered sites to its hotlinking guidelines, which read as a grey box. Hidden if it fails to load.
- **Collapse:** ≤900px (site width) the log takes the whole width and the globe waits off to the right, its lit edge peeking into the section's right padding, with a tab on the right edge (sticky, a third down the screen): sideways mono text, `whereami` (`git log` when open), on an accent glow from the edge like the globe's lit air. A swipe left (horizontal, >50px, clearly more sideways than down) or the tab slides it over the log; a swipe right, the tab or a tap on the dimmed log slides it back.- **Motion:** colour transitions only; the ping stops under reduced motion.
- **Removed with the globe:** MapLibre (the dependency), the WebGL flight layer, OSRM walking routes, the whois card, the traceroute strip, full screen, 2D/3D.

### Superseded: the interactive globe (2026-11-30 → 2026-12-18), kept for the record

**Data + paths (2026-12-05), on top of step A:**
- **One source for places:** `journey_data.json` (portfolio_data; draft in `data-drafts/` until pushed, `page.js` falls back to it). It holds `cities` (centre + `host`), `places` inside each city (exact site, or null = centre; `~` = home, kept city level), and `stops` in journey order, each pointing at its entry (`from`, `name`, `start` when the name repeats) plus an optional `team`. No coordinates, city names or team locations in code. A stop with a bad reference is dropped and its entry shows as `* * *`.
- **Stops, not cities:** the strip lists one stop per entry (`dublin.ie/trinity`, `dublin.ie/gm` …). City pins stay weather-map style; sites with coordinates get a ringed dot that shows from z11, where the city halo steps back. Cards exist for a city (everything there) and for a place.
- **Legs:** different city = flight, a ribbon raised off the globe (custom WebGL layer, peak 12% of the distance) over a faint dashed ground shadow. In 2D a flight bows north instead (height can't show from above). Same city = a solid path on the ground, along the streets (walking route from the public OSRM server, fetched per pair of places; straight until it answers or if it fails). Moving between two places in one city is a straight glide at the current zoom (following the road's turns felt shaky), pulling back at most one level to keep the road in view. Across cities, flyTo's default curve: it pulls back only as far as the distance needs. Strip: same-city hops shorten to `/gm`, each hop carries an education (mortarboard) or experience (briefcase) glyph, and the strip wraps so every hop shows (phones scroll); the readout rides on the strip. Same place = nothing.
- **Motion:** every camera move eases in, runs fast, eases out (cubic).

**Step A (2026-11-30), replaces the layout below:** the map is the section, one interactive panel like the skill graph.
- **Panel** = a `<dialog>`: `open` in place on the page (attribute, not `show()`, which would pull focus), `showModal()` for full screen (top layer, so the Reveal/mode transforms can't trap it). The map element never moves, so MapLibre only resizes. Esc leaves full screen. The site pane's scroll is held while full screen.
- **Toolbar** (mirrors the skill graph): 2D (flat mercator, top-down) | 3D (globe; flights to a city tilt 45°; buildings extrude from z14), whole route, full screen.
- **Gestures:** drag/rotate/zoom are on. On the page MapLibre's cooperative gestures (ctrl/⌘ + scroll, two fingers on touch) keep the page scrolling; full screen turns them off.
- **Pins** open a `whois dublin.ie` card (a MapLibre popup, always above the pin; the camera parks the city low so it fits). Its entries hang as a tree; each opens the shared **FolderWindow** at `~/mudit/journey/<host>/<org>[/<degree>]` with role, org link, dates, mode, description, tech and testimonials, the company logo as watermark.
- **The traceroute** became a strip along the bottom of the panel (`$ traceroute 1 kanpur.in › 2 patiala.in › …`): the keyboard/screen-reader way in (picking a hop by keyboard moves focus into its card), and the future `replay` timeline (step B). Credits are an ⓘ at its end.
- Readout bottom-left; the old list beside the map, its tree and per-entry accordion are gone.

**Superseded first build (kept for the record):** a `traceroute` beside a globe.

```
$ traceroute mudit                              ┌──────── map ────────┐
traceroute to new-delhi.in, 4 hops, city level  │   globe → city      │
 1  kanpur.in     26.45°N 80.33°E      –2019     │        ◉ DUBLIN     │
    └ Higher Secondary … · Sheiling House        │                     │
 2  patiala.in    30.34°N 76.39°E  2019–2023     │ DUBLIN 53.3498°N …  │
 3  dublin.ie     53.35°N  6.26°W  2021–2026     └─────────────────────┘
    ├ B.A.I. · Trinity   ├ Intern · General Motors · hybrid
    ├ M.A.I. · Trinity   └ Consultant · Gravitad · remote, team in las palmas, es
 4  new-delhi.in  28.61°N 77.21°E   2026–now
```

- **City level only.** One hop per city, ordered by when you first got there. A pin sits at the city centre, the way a weather presenter marks a city: a dot, a soft pulsing halo over the vicinity, the name. No campus/office pins until within-city jumps are designed.
- **Mapping data to cities** (`journeyUtils.js`, `CITIES`): matched on the entry's `location` text, city before country. `Ireland` → Dublin (Gravitad was remote from Dublin), `India` → New Delhi. `REMOTE_TEAM` adds "team in las palmas, es" for Gravitad. An unmatched location becomes a `* * *  request timed out` hop rather than vanishing. Coordinates live in this repo for now (`shortcut:` comment marks moving them to portfolio_data).
- **The gap** (Oct '24 graduation → Jan '25 Gravitad) gets no hop and no label; it only shows in the dates.
- **Interaction:** click a hop to fly there, click it again (or `whole route`) to return to the globe. Opening an entry also flies to its city. Pins on the map are clickable too. No scroll-driven camera and no map gestures (`interactive: false`), so nothing traps the page scroll.
- **Map:** MapLibre GL v6 globe, a custom minimal style on OpenFreeMap vector tiles in the site palette (land = card, water = surface, settled country borders, dashed state lines, accent-tinted built-up areas, neighbouring town names from z7). The route is a dashed great-circle line. The worker loads from unpkg (same pattern as react-pdf). Credit line: OpenFreeMap © OpenMapTiles © OpenStreetMap.
- **Loading:** `JourneyMap` is its own `next/dynamic` chunk (`ssr: false`), mounted once the map box is within 800px of the viewport. Until then the box shows its glow and the readout.
- **Collapse:** ≤900px the map is a 16rem strip above the hops (not sticky); ≤560px 13rem, hop coordinates hidden (the map readout has them), entry dates wrap under the title, the credit drops to the bottom edge.
- **Only dark:** Journey shows only in recruiter mode, so the style has one (dark) palette, read from the CSS variables at mount.

## 11. Changelog

- 2026-11-29: file created. Metaphor approved. Phase 1 specced.
- 2026-11-29: backdrop dimmed, cursor spotlight added, loading-screen sonar pulse added.
- 2026-11-29: navbar items became `./paths` with a `>` prompt on hover or active, left-aligned.
- 2026-11-29: Phase 2 hero spec sheet built, then **rejected**: two fonts clashing, an AI-looking pulsing dot, data written out as text, too much copy, `mudit` repeated, generic pill buttons.
- 2026-11-29: hero rebuilt as "The prompt" (direction A, chosen over B "drawing sheet" and C "desktop").
- 2026-11-29: the `delhi:~$ whoami` line was replaced by the mono multilingual hello. The prompt became `guest@mudit:~$`.
- 2026-11-29: hero anchored left to the logo edge, name cap raised to 10.5rem, `tree` pane added on wide screens.
- 2026-11-29: the two command places were merged into one `SiteTerminal` with history. The hero's two columns are spaced evenly. Desktop nav links hide while the hero is on screen. The hamburger menu became the terminal.
- 2026-11-29: Phase 3. Projects became a folder grid with build-time favicons and an inline file panel. The carousel was removed, and so was the unused `repo.json` icon.
- 2026-11-29: cleanup. Hellos come from `assets/data/differentHellos.json` again (as decorator names). Removed the old hero icons (github, gmail and linkedin in both modes, plus instagram), `ExternalLinkIcon`, the react-tabs styles, and the unused packages `rotating-text`, `react-tabs`, `@uidotdev/usehooks` and `@emotion/react`. `lottie-web` and `@emotion/is-prop-valid` stay because other packages need them.
- 2026-11-29: the terminal now lists history newest first under a fixed prompt, with a recall blur over older lines, a themed scrollbar, and tighter spacing.
- 2026-11-29: folders: favicon moved beside the title, sheets titled again (`README.md`, `TODO.md`/`kpis`, `stack`) and stepped so each title shows. Panel: content back in Geist (mono only for metadata), Archivo title, tech tags, and `preview.png` as a framed window beside the listing. Case studies planned, not built.
- 2026-11-29: folders back to a classic folder icon: round favicon centred on the front, name and category centred under the folder. `titleSize` removed. Repo-date errors now log one line (404 = private/renamed/deleted, 403 = rate limit).
- 2026-11-29: the inline panel became a window (native modal `<dialog>`) that grows out of its folder, driven by `#projects/<slug>` links (Back closes it). Slugs tidied (`alfred`, `album`). The dense-grid backfill and scroll-into-view code are gone.
- 2026-11-29: terminal: `ls projects` and `open <project>` (also `cd projects/<x>`, bare names, word matches). Window: screenshot moved left, date to the right of the title, status dot + word as an eyebrow over the title.
- 2026-11-29: status dot on the folder captions too; `.git` label moved above its full-width log; `hive` short name; own fading scrim instead of `::backdrop`.
- 2026-11-30: Phase 4. Certificates became a filing cabinet (§14): drawer handles (year / issuer / type) replace the sort and year filter, front-view stacks of S-curve-tabbed folders, and a folder-shaped window with the PDF and details. The flip cards are gone. The modal logic moved to `hooks/useModalWindow.js`, shared with the project window.
- 2026-11-30: cabinet: one continuous run of folders with guide cards per group (no boxes), a cabinet unit of drawer fronts instead of tab handles, hover lift without a gap. Both windows became one `FolderWindow` (§15): path tab left, `cd ..` tab right with the parent-folder arrow; the projects title bar and the certificates pocket are gone.
- 2026-11-30: Phase 5. Journey became a `traceroute` of cities beside a MapLibre globe (§10). The accordion, search, sort and filter pills are gone.
- 2026-11-30: Journey step A: the map became the whole section (interactive, 2D/3D, full screen via `<dialog>`), pins open a `whois` card, entries open a FolderWindow, the traceroute is a strip along the bottom. Next: step B (flights + `replay` timeline).
- 2026-12-05: Journey data moved to one `journey_data.json` (draft in `data-drafts/`); stops per entry with within-city places; raised flight arcs across cities, ground paths within one; cubic ease on every camera move.
- 2026-12-06: Ground paths follow the streets (OSRM walking route); same-city moves glide straight without zooming; education/experience glyphs; strip wraps.
- 2026-12-06: whois card docked top left (under the toolbar on phones) instead of a popup on the pin; the camera pads around it. A place's logo sits behind the card as a faint light-silhouette watermark (none for a city with several organisations).
- 2026-12-06: Letting the map breathe: flights and their shadows fade out between city zoom (9) and street zoom (11); the card is flat (no shadow, 17.5rem), headed by the place name set like its pin label, entries show glyph + dates (org only when it isn't the place), dates never break; the readout fades while a card is open; the logo signs off the card's bottom in its own band (hidden on the inline phone map, with the coordinates); strip hops tightened to fit one row at 1280.
- 2026-12-19: Journey rebuilt as `git log --graph` (§10): every entry's points inline with their figures set apart, branches for overlapping entries, and a small sticky `whereami` dot-matrix map as the guiding light (remote work drawn as a link, not a trip). The MapLibre globe and its dependency are gone.
- 2026-12-20: the `whereami` card became a screen-tall glimpse of the planet's edge (canvas, whole-world dot mask) that turns to each entry, fading out within the section's width; logos as watermarks behind entries; on small screens the globe slides in from the right on a swipe.
- 2026-12-20: cities became map pins with the kind icon; only the latest entry is open, the rest `cat` into their window; freelance has no place (globe pulls back to the whole route, `anywhere`); logos come from `logo` fields in experience_data instead of brandfetch.
- 2026-12-20: status line cut to bare cursor coordinates (no path, no %, no container); a section rail on the right carries section names from bottom to top as you scroll, with a progress ruler; hovering the ruler opens a clickable, draggable map of the page (§7).
- 2026-12-21: the rail's bottom gap now matches its top; ALFRED's button moved into it and became a mono `> alfred` command on an edge glow (the gradient pill and chat icon are gone).
- 2026-12-21: skills section renamed `SKILL GRAPH` (`./skill-graph`, `cd skill-graph`). Desktop navbar section links removed (the rail has them); only `./blogs` and the mode toggle remain.
- 2026-12-21: blogs became the last recruiter section (a strip that opens `/blogs`, so it's on the rail too); the navbar is now just the logo and the mode toggle.
- 2026-12-21: the empty space under the blogs strip became the footer scene: an ASCII `skyline` from ascii.rest in accent ink. This replaces the deferred footer crowd scene (no walkers, no photo of Mudit).
- 2026-12-21: About rebuilt as a README (§16) on the journey's 1100px column (it was 900px and off-centre against every other section); tabs, pills, accordion and the refresh icon are gone.
- 2026-12-21: About: portrait and project `preview.png` lost their frames (file name faded onto the image); on small screens the portrait slides in from the right like the journey's globe.
- 2026-12-21: section spacing made even (§6): vertical padding fixed at 1rem instead of 2.5% of the width, and the 90vh minimum height dropped from every section but the last. Gaps were 112–173px, growing with screen width and height; now 80px everywhere.
- 2026-12-21: ALFRED's dock became a terminal session (§17): traffic lights, logo watermark, chat bubbles, pill composer and drop shadow are gone.
- 2026-12-22: ALFRED's composer became Claude Code's prompt box; his own thinking line (shell glyphs, 24 verbs); sources expand in place; the butler became a pixel sprite that walks the rule and acts out each state. Later the same day: the mascot split into modules (`ChatWindow/mascot/`), one action at a time (walking included), random spots except the input and where he sleeps, idle easter eggs (headphones, laptop, tea, looking around), doze after 90s free. The curtains went: he now sleeps under the rule and rises out of it, warp-pipe style.
- 2026-12-22: freelance redesign started (§18), in plain words because clients read it. Phase 1: Works became client folders; the folder drawing moved out of Projects into the shared `components/Folder` (unchanged). Then the folders became confidential case files (stamp, redacted sheets). Phase 2: About me in plain words; credentials joined the facts row; services became a list beside the chosen one. Then Services left About for its own section, `SERVICES`, as a keyboard: each service a keycap, the pressed one stays down with its LED lit; each key carries its service's icon as a watermark. Phase 3: Process became a delivery tracker (numbered nodes down one line that light up, and fill the line, as you scroll past them), then gained a sticky shipping label with an ASCII scene per step. Phase 4: Testimonials became taped paper notes, all shown at once (carousel gone), linking to their case study; then one row centred on a note, with soft edges, drag to swipe, self-animated glides and a share button that shares a picture of the note. Phase 5: the case-study page became the folder opened, with the partnership (`client | Mudit.`, Mudit's fading away) as a faint watermark beside its opening, laid out like an app's store page (name, one-liner, facts with the live site's address, then the screens), then a results readout, phases on a line with each proposal as a redacted document, the notes and a contact strip; the type tokens and `site` container moved to `globals.css` so the page sizes like the home page. Sixteen files left unused by the redesign were deleted (the old process, credential and testimonial icons, two lottie files, `ImageLoader`).
- 2026-12-22: testimonial notes are stamped with the logo itself as a rubber stamp, outlined, in accent ink (was a faint watermark, then a round seal) and became the shared `components/TestimonialNotes`; the recruiter journey's windows use them in place of the speech-bubble carousel.
- 2026-12-21: the city went full width but low (own `skyline.js`, the npm package dropped); the section became `BLOG WALL`; the strip lost its dashed borders and the footer bar its top border; a sign-off line over the city and an aside under it end the page.
- 2026-12-23: **the freelance page's end** (`sections/FreelanceEnding`, under About me), the city's counterpart, chosen from a workshop, a desk and a receipt built in place. Wide panes (≥1000px) show one ASCII scene, `studio`: **the desk** (a "rule #1: test it twice" note, a steaming mug of chai, a monitor ticking off "fast to load / fits every screen / tested twice" as a bar fills, then "done. time for chai.", and ALFRED drawn from his own sprite in half blocks, in his own colours, watching, then tipping his hat: "ready, sir.") beside **the workshop** (boxes leave a WORKSHOP wall on a belt through a QUALITY CHECK scanner, `OK!` → `ok!` and "off to clients", one in five wonky and dropped through a trapdoor into "the redo pile"). Belt and desk top on one row. Narrow panes flip between the two with tabs; the desk keeps its 60 columns by shrinking its text (`FooterScene`'s `minCols`). Solid blocks where something is built, outlines for what moves; the type's ink (`--font-highlight-color`), not the accent, for scene and caption. Caption "Where all of the above happens. Nothing leaves unchecked."; footer aside "That's everything about me. Your turn." `FooterScene` now plays any scene shaped like `skyline` (`scene`, `rows`, `fps`, `minCols`, `toHtml`).
- 2026-12-23: **the receipt easter egg** (`components/ReceiptEgg`), both modes: the last thing on the page, centred under the footer bar, a dashed mono pill, `Please don't press this.` (signal colour and a little shake on hover). Pressed, the whole site pane slides left and fades (made `inert`), and on the bare backdrop a receipt for the visit prints out of a slot, line by line: page load time, frames a second, layout shift, pictures with alt text, screen size, metres scrolled (against a cat, a door, a giraffe, a bus, a blue whale), time on the page, every one measured in the visitor's browser (a line it can't measure is left off), each with a plain note; `TOTAL 0.00`, "This visit's on the house.", a barcode, "Thank you, come again!" and a `QUALITY CHECKED` stamp. ALFRED (`AlfredMascot`, state `idle`) lives at the bottom with his whole idle life, at home: a pixel platform (an ink ledge over a course of bricks), his front door at the left (the very door beside the chat button, `FloatingButton`'s `HOME_DOOR`, wide open and lit, with a right jamb of its own), and at the right his lit floor lamp (`LAMP` in `mascot/sprites.js`) beside his computer desk (monitor with text and a blinking cursor, keyboard, mug), all pixel art at his scale and in his palette, behind him. The receipt has the testimonial notes' **share button** in its top-right corner: a picture of the printed receipt (no button) with its lines as the words; the sharing code is now shared (`utils/sharePicture.js`: `pictureOf`, `sharePicture`), the notes use it too. The same lamp stands in the chat panel, on the input's top rule in the right corner, behind ALFRED. `← Back to the site` (focused) or Escape returns. His sprite styles moved from `ChatWindow.css` to `mascot/mascot.css` so he can live outside the chat.
- 2026-12-23: blog redesign started (§20). Phase 1: `/blogs` became `ls -lt` of `~/mudit/blogs`: the case study's opening and facts row, a `> grep` prompt, one hairline row per post with sortable column keys; the cards, glow button, pill FilterBar and toast are gone there (`BlogPostCard` deleted). Phase 2: the post page became the file opened: a pinned bar (way back, path by date, heart and share, a reading-progress hairline), the case study's opening and facts, a left-aligned 68ch reading column with `##` subheadings, source callouts with their host, an "On this page" list beside it with the `>` prompt, and an end with tags, the actions, `Edit this post` and an older/newer strip. The heart and share moved into `components/PostActions` for both pages; `Toast` and `BackIcon` deleted (nothing used them).
- 2026-12-23: the post page became a magazine page with a cover (§20.2): the first picture full width behind a huge title, a drop cap, numbered sections, Passion One pull quotes; a 1200px column with pictures wider than the text; contents moved into a dropdown in the bar; like, share and Edit in a row under the byline, the heart and share again at the end. The paper look was tried and dropped.
- 2026-12-24: the post page went to one 54rem column for everything (the wider pictures and title were inconsistent); pictures lost their frame and fade into the page at every edge; the bar became the post's title with a sideways row of section tabs under it, opening only once the big title has gone (the dropdown was tried and dropped; nothing under `← All posts` at the top).
- 2026-12-25: **one loading screen for the whole site** (`LoadingOverlay`, mounted once in the root layout, so it never remounts between pages): up on the first load until the page has hydrated, from the click on any link to another page of the site (and back/forward) until it lands, and while anything holds it (`useLoadingHold`: the home page until hydrated, the blog wall fetching posts, the publish link being checked, a route still on its way via `app/loading.js`). No page draws a loader of its own any more. It fades in (0.3s, after 80ms, so an instant navigation never flashes it) and out over the page already in place (0.4s), opacity only, as a transition so it reverses smoothly if loading resumes mid-fade. Replaces the earlier per-link and per-page screens, whose hand-offs restarted ALFRED and the timer mid-fade (the jitter). Reduced motion: near-instant.
- 2026-12-26: plotted figures on the backdrop (§5): a line drawing per section, drawn, turned and rubbed out by the scroll.
- 2026-12-27: `CALL DIBS` / `SAVE YOUR SPOT` (§21): a short form just before each mode's closing ASCII scene, emailed to Mudit.
- 2026-12-23: the mode toggle's pill became a selector knob between `MY STORY` and `YOUR IDEA` (§6), replacing the blunt "Recruiter" / "Freelance".

## 12. Hero: the prompt

The hero is one terminal session.

```
@नमस्ते█                      ← multilingual hello as a decorator (Spring/Python style), --hello-color, block cursor
<MUDIT                       ← appears once the first "@Hello" is typed
GARG />                      ← the name is a self-closing tag; brackets 0.6em, weight 300, muted, aria-hidden; "/>" sits 0.2em after GARG instead of a full space
// Software Engineer         ← roles held (unique experience `role`s), rotating every 3s, as a code comment
> open resume.pdf      ↗     ← links as runnable commands; all plain, only the hovered one turns blue
  git clone github     ↗
  ssh linkedin         ↗
  mail mudit           ↗
                             (no prompt here: the terminal column is the only place to type)
```

**Sizes (scaled down to cut clutter):**
- The name is `clamp(3rem, 6.5cqi, 7.5rem)` on wide screens (it was up to 10.5rem).
- Everything else in the hero (hello, role, links, terminal) uses one `--hero-text` size, `clamp(0.85rem, 0.8rem + 0.2cqi, 0.95rem)`.
- Link rows are 2.5rem tall, or 44px on touch screens. The 16px terminal input (which stops iOS zooming) also applies only on touch screens.

**Rules (learned from the rejected version):**
- **One typeface:** the whole hero is Geist Mono, including the name. Nothing else.
- **No status dots, badges or pills.** The block cursor is the only moving thing.
- **No prose:** the `brief` statement was removed. The rotating role line is the only descriptor, and the data lives behind commands.
- **No `~/mudit` in the hero:** the logo already says it.
- **Links are commands,** with the same `>` prompt as the navbar. There are no buttons.

**Commands** (`runCommand` in `SiteTerminal/commands.js`):
- `tree` prints the listing again, as an ordinary output.
- `alfred` opens the ALFRED dock. `story` / `idea` (also `my story` / `your idea`, or `mode …`; the toggle's words, from `MODE_LABELS`) switch the site mode; the old `recruiter` / `freelance` are gone. Switching mode remounts the hero, so the hero terminal starts a fresh session.
- Any section name scrolls to that section. Accepted forms: `projects`, `cd projects`, `./projects/`, `~/mudit/projects`.
- `resume` / `resume.pdf` (`whatsapp` in freelance mode), `github`, `linkedin` and `mail` open the link.
- `blogs` goes to the blog page.
- **Projects** (recruiter mode only, where the projects section exists):
  - `ls projects` prints a clickable listing of `~/mudit/projects/` (same rows as `tree`): each project's short name, `★` or `building` beside it. Clicking a row runs `open <slug>`.
  - `open radar`, `cd projects/radar`, `cat ~/mudit/projects/radar` or just `radar` open that project's window. The terminal only sets `#projects/<slug>`; the projects section follows the URL (§13), so the two never talk directly.
  - From 3 letters it also matches a slug's start or one of its words (`hive` → `project-hive`, `candle` → `candle-in-dark`). Two or more matches print `which one? …` instead of guessing.
  - Asking explicitly (`open`/`cd`/`cat`, or a `projects/` path) beats a same-named command: `open alfred` is the A.L.F.R.E.D. project, bare `alfred` still wakes the chatbot. Section names still win: `projects` scrolls.
- `uptime`, `whereami` and `help` print a line. `whoami` answers `guest`, because the visitor is the user and Mudit's machine is the host. `clear` empties the output.
- `sudo` prints "nice try." Anything else prints `command not found: … try help`.

**Data:** UPTIME counts from the GitHub account's creation date (a constant that never changes, so there's no fetch). `whereami` reads a hard-coded New Delhi constant until the Journey section adds `geo` data.

**Motion:** the hello types with `react-type-animation`, using its own cursor turned off and our block cursor instead. A callback after the first "Hello!" reveals the name, brief, commands and prompt, 90ms apart. The hellos then keep cycling. The block cursor on the hello line is the only cursor on screen. Under reduced motion it shows a static "Hello!" and everything at once.

**Layout:** at ≥ 920px (the same breakpoint as the desktop navbar), the hero and the terminal are two **equal** columns, each as wide as the left block. The grid is `1fr 1fr` at `width: fit-content`, and the terminal adds no width because of size containment. The pair is centred with a `clamp(4rem, 12cqi, 14rem)` gap. Terminal text keeps 1.5rem clear of the scrollbar. Below that the hero is a single column, and the terminal lives in the hamburger menu.

**`SiteTerminal`** (`src/components/SiteTerminal/`) is the one and only terminal. Command interpretation lives in `commands.js` (`runCommand`, `buildTree`, `formatUptime`, link constants), which has no React or DOM in it. `SiteTerminal.jsx` only renders the history and carries out the action that comes back. A new command goes in `commands.js`. In the hamburger menu it opens with `tree` already run (the hero's terminal opens with `help` instead, since the section rail in §7 already lists the sections; `initialCommand="help"`), as an ordinary first history entry styled like every other output (meta size, secondary colour; rows light up on hover):
```
guest@mudit:~$ tree
~/
├── about/          <n> skills
├── journey/        <n> entries      (experience + education)
├── projects/       <n> items
├── certificates/   <n> files
├── blogs/          ↗                (recruiter mode only)
└── resume.pdf      ↗                (whatsapp.lnk in freelance mode)
```
- **Rows** come from `config/navItems.js`, the same list the navbar uses. Counts come from `treeCounts`, built by HomePage.
- **Clicking a row runs its command** (`cd projects`, `open resume.pdf`), and it is echoed into the history just like a typed one.
- **History, newest first:** the input is pinned at the top and never moves. Each command and its output appears directly under it, pushing older entries down, so the first `tree` drifts to the bottom over time. Only the live prompt's `guest@mudit:~$` takes the accent colour. History lines, including the latest, stay plain. On enter, the new entry drops 2.75rem out of the prompt into the log while older entries slide down (0.35s, ease-out). The hero terminal spans the left block's full height, with the prompt level with the `@Hello` line and the bottom level with the last link. There is no divider: it compartmentalised the hero. Space separates the columns instead (`column-gap: clamp(4rem, 12cqi, 14rem)`). The tree is capped at 36ch, so the counts stay near their names. The column uses size containment, so history can never grow the hero, and the prompt stays exactly where it was on page load. `clear` empties everything, including the first tree. `tree` brings it back. Clicking empty terminal space focuses the input.
- **Recall:** when older lines run past the fold, a blur that thickens downward (the navbar's blur, flipped) covers them, with a small `↓ recall` that scrolls down one step. It hides once you reach the bottom.
- **Scrollbar:** the site-wide one from globals.css (thin, rounded, translucent accent). Never set `scrollbar-width` or `scrollbar-color` on the terminal, because Chrome then ignores the `::-webkit-scrollbar` styles.
- **Rhythm:** 0.25rem between a command and its output, 1.25rem between entries. Tree rows are 2rem tall (2.75rem on touch screens).
- **Where it lives:**
  - **≥ 920px:** the hero's right column, capped at `min(62dvh, 34rem)`. While the hero is on screen, the desktop nav links fade out (space kept, nothing shifts), because the terminal is the nav there. They return once the visitor has scrolled past 60% of the hero.
  - **< 920px:** the hamburger menu is this terminal, plus the mode toggle. Running anything that navigates closes the menu. The menu is frosted (page colour at 93% + 24px blur) so the hero never reads through it, and keeps 5.5rem clear at the bottom so the toggle sits above ALFRED's fixed button. The terminal column is exactly as wide as the tree (36ch at meta size) and centred, so the prompt, the tree and the toggle share one centre line; no scrollbar gutter in the menu (touch scrollbars overlay).
  - **Tree trunk:** a 1px line under each `├──` runs the row's full height (half for `└──`), so the 44px touch rows don't break the tree into dashes.
  - **Build note:** never pair `backdrop-filter` with `-webkit-backdrop-filter` in one rule; the CSS build drops both (found 2026-12-21: the navbar and menu blur had never applied). The build adds prefixes itself.
- The hero and the menu are separate instances, so their histories aren't shared.

**Responsive:** the name is `clamp(3.25rem, 0.5rem + 14cqi, 10.5rem)`. Command rows are at least 44px tall and run full width below 480px. The input is at least 16px, so iOS doesn't zoom on focus. On phones the whole hero fits one screen.

**Accessibility:** the decorative `whoami` line is `aria-hidden`, but the name is a real `h1`. The input has an `aria-label`, and the output is `aria-live="polite"`.

## 13. Projects: folders

Every project is a folder in a grid. Opening one shows its "files" in a window, and the URL (`#projects/<slug>`) says which one is open.

```
~/mudit/projects
[search …] [Newest ▾] [All|Featured|Building|Others]      ← FilterBar, unchanged for now

   README.md          ← sheets step down; each shows its file name
     TODO.md
       [screenshot]
 ┌──────────────────┐
 │      (ico)       │   ← frosted front, 80% opacity; round favicon centred as its emblem (none: plain folder)
 └──────────────────┘
        RaDAR             ← name under the folder, like a desktop folder icon
  ★ Agentic AI System

 click → URL becomes #projects/radar, and a window grows out of the folder (page dimmed behind):

 ┌─────────────────────────────────────────────────────────────────────┐
 │ ~/mudit/projects/radar                                     cd .. ✕  │  ← title bar
 ├─────────────────────────────────────────────────────────────────────┤
 │ ● RECENT                                                            │  ← status eyebrow
 │ RaDAR: Resume and JD Analyzer (Archivo)      updated Mar 12, 2026   │  ← date on the right
 │ ★ Agentic AI System                                                 │
 │ ┌ preview.png ─ open ↗ ┐   README.md   <desc, in Geist>             │  ← body scrolls, bar stays
 │ │  screenshot, 16:10,  │   stack       [React 19] [Redux] [Vite]    │
 │ │  cropped from top    │   kpis        – <one per line>             │
 │ └──────────────────────┘   TODO.md     [ ] <planned task>           │
 │                            links       open live ↗  git clone ↗     │
 │ - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - │
 │ .git                                                                │
 │ > git log -5   (full width: sha · message · +/− · date)             │
 └─────────────────────────────────────────────────────────────────────┘
```

- **Folder** (v3, after reviewing aswinpanengal.me). Large: 3 per row, 2 below 860px, 1 below 540px (max 22rem). Each scene is 12rem tall and drawn at 80% opacity.
  - **Surfaces are neutral:** `--card-bg` with 1px hairlines (secondary colour at 28%). There's no accent fill.
  - **The back is the only part with a tab.** A second tab on the front cluttered the top edge.
  - **Three paper sheets** rise above the back, each stepped ~0.9rem lower than the one behind it (tops 0.2 / 1.1 / 2rem) so its title strip peeks out:
    - Back: a ruled sheet titled `README.md` (when there's a description).
    - Middle: a ruled sheet titled `TODO.md` if the project has planned tasks, else `kpis` if it has KPIs, else untitled.
    - Top: the project's screenshot **in colour**, edge to edge (no inner padding or frame; the sheet's rounded corners clip it) (most sites are dark, and greyscale turned them black), or a `stack` sheet with its first 3 techs when it has no real screenshot.
    - Sheet titles are only files the window actually lists. They are 0.68rem mono, muted.
  - **The papers barely tilt at rest** (±2°) so titles stay readable, and no sheet pokes past the front's sides. Any edge that did got smeared by the blur.
  - **Paper colour:** sheets are the card colour plus 9% highlight, so they read as paper. Using the page background made them black holes.
  - **The frosted front** is 85% card colour plus a 12px backdrop blur. **The front holds only the emblem:** the favicon, a 3.25rem **circle** (cropped round whatever its own shape, on a faint disc for transparent icons), centred both ways. No favicon: a plain folder. The front keeps its full height, because shrinking it to show more of the sheets lost the folder look.
  - **Name under the folder,** like a desktop folder icon: the name before ":", Geist 1rem/600, centred, balanced, 2 lines max. The open folder's name turns accent. (Tried before: title on the front, first stacked under the icon, then beside it. Both cramped the front.)
  - **Hover or open** fans the papers out (back −12px/−6°, middle −14px/+4°, screenshot −22px) and tilts the front `rotateX(-25deg)`, over 0.45s. Nothing moves under reduced motion.
- **Caption:** one centred muted mono line under the name: the **status dot** (same as the window's eyebrow; none when there's no status), then `★ speciality` / `building` / `<n> techs`. Hovering the caption shows the status word as a tooltip. The `ls →` / `cd ..` hint was dropped: it can't sit in a centred line without shifting it, and the fanned sheets and accent name already show which folder is open. The button's accessible name is the full project name.
- **Show 6, then `ls -a`:** the first 6 folders (in the current sort order) show. `> ls -a · N more projects` reveals the rest, and `ls` hides them again. Any search or filter always shows every match.
- **Favicon:** resolved once at build time (`enrichProjectsWithFavicon` in `services/portfolioDataUtils.js`). It uses the page's own `<link rel=icon>` first, then `favicon.ico`. Paths resolve against the app's folder, because GitHub Pages projects live under `/<repo>/`.
  - A project gets an icon only if the URL actually serves an image.
  - PDFs, missing sites and sites that are down get a plain folder.
  - Visitors' browsers never probe project sites.
- **Window** (replaced the inline panel that opened under the folder's row: that pushed the rows below down, was squeezed to the grid's width, and didn't fit the filesystem idea).
  - **A native modal `<dialog>`** (`showModal`): the focus trap, Esc, the top layer and an inert page behind come from the browser. The `<dialog>` is a transparent full-screen layer holding **our own scrim** and the window: the browser's `::backdrop` can't animate out, so it vanished abruptly on close; the scrim fades in and out (0.25s) with the window. The window is up to 1040px wide, max height = screen − 3rem; a title bar (path, `cd .. ✕`) over a body that scrolls on its own. The scrim dims the page (55% black, 3px blur), and the page doesn't scroll: the site pane gets `overflow: hidden` + `scrollbar-gutter: stable` while it's open, so nothing shifts.
  - **One window at a time,** no dragging or resizing.
  - **It grows out of the folder that was clicked** (scale 0.4 → 1 with the transform origin set to the folder's centre, 0.32s) and shrinks back into it on close. Opened from a link, it grows from the centre. Reduced motion: it fades only (framer-motion's `MotionConfig`), and the backdrop doesn't animate.
  - **Closing:** `cd .. ✕`, Esc, a click on the scrim, or Back. Focus returns to the folder.
  - **Phones (≤600px):** full screen, no border or radius.
  - **The window has its own container** (`project-window`), so its layout (preview beside or above the files, compact file rows and git log) follows the window's width, not the page's.
  - It sits inside `#projects-section` in the DOM, so it inherits the theme and type variables.
- **Links (`#projects/<slug>`)**: the window is open exactly when the URL says so.
  - Clicking a folder `pushState`s `#projects/<slug>`, so Back (or a phone's back gesture) closes the window instead of leaving the site. Closing a window we opened steps Back off that entry; closing one that arrived on a link just drops the hash (`replaceState`), so you stay on the site.
  - The section follows `hashchange` and `popstate`, so a shared link, Back/Forward, and anything else that sets the hash (the hero terminal, next) all open the right window.
  - A link finds its project in the **full** list, so it works even when the project is filtered out or past `ls -a`. An unknown slug opens nothing.
  - Hash links are home-page URLs to search engines and link previews. Case studies will get real pages (`/projects/<slug>`); the hash links keep working alongside them.
  - **Slugs** (`toSlug`): the name before ":", or a dotted acronym inside it, lowercased, dots dropped, everything else hyphenated. `Meet A.L.F.R.E.D.` → `alfred`, `A.L.B.U.M.: …` → `album`, `RaDAR: …` → `radar`, `Project Hive` → `hive` (a leading word "Project" is dropped: every entry is one). The self-check asserts every real project's slug is unique.
- **Window content:**
  - **Header:**
    - **Status eyebrow** over the title: a dot and a word, mono, uppercase, muted. `building` (amber dot) for building projects, else the repo's activity: `active` (green, < 1 month), `recent` (accent, < 6 months), `archived` (hollow muted ring, > 1 year). 6–12 months, or no date: no eyebrow. The dot is the only colour. One helper (`projectStatus`) and one dot (`.projects-dot`) serve both the eyebrow and the folder caption.
    - **Title row:** the full name (Archivo) on the left, `updated <date>` (or `private repo`) on the right, on the same baseline; the date drops under the title when there's no room.
    - **`★ speciality`** under the title, for featured projects only.
  - **Type follows §3:** content (README, kpis, TODO) is Geist at `--type-body`, capped at 62ch; the title is Archivo at `--type-role`; mono is only for file names, path, meta, tech tags, links (commands) and the git log. The first version set everything in mono, which is what made it feel off.
  - **Watermark:** when the project has a favicon, it sits behind the listing, greyscale at 6% opacity, about 16rem, bleeding off the window's bottom-right (the screenshot is on the left) (the window clips it; it's outside the scrolling body, so it adds no scroll). Its own shape, not the folder's circle: at that size a round crop reads as a blob.
  - **`.git` is out of the columns:** its own row under both, full window width (no 62ch cap), so commit messages get the room. Its name sits **above** the log like a section label (no label column), so the log starts at the window's left edge, under the screenshot. Set off by a dashed rule (secondary colour at 45%) with equal 1.75rem space above and below; the folder hairline was too faint to read as a divider.
  - File names sit on the content's first line (`align-items: baseline`) in a 10ch column.
  - `stack` is a row of hairline mono tags.
  - **`preview.png`** sits left of the listing (columns 1fr / 1.25fr; it comes first in the DOM too): the screenshot cropped to 16:10 from the top, linking to full size, **no frame** (2026-12-21, like the About portrait): 10px corners, and `preview.png` / `open ↗` (on hover) in highlight colour on its top edge over the card colour, solid at the top and fading out by the bottom of the text. At ≤760px (window width) it stacks above the listing. Hidden for building projects, whose image is a stock placeholder.
- **Later: case studies (not built; no placeholders until the first one exists).** Each project can get a `CASE_STUDY.md`:
  - **Where it's written:** as a blog post with a `case-study:<slug>` tag. That reuses the existing editor, publishing, `blogs/[id]` static pages and SEO, instead of building a second writing pipeline. (Alternative: a `case_study` field in portfolio_data pointing at markdown, which ALFRED could also read.)
  - **In the folder:** `CASE_STUDY.md` becomes the back sheet's title, and the caption gains `case study`.
  - **In the window:** the first row, `CASE_STUDY.md   <one-line summary> · N min read   > cat →`, opens the page `~/mudit/projects/<slug>/CASE_STUDY.md`.
  - **Shape of the page:** problem → constraints → decisions (and what was rejected) → what broke → outcome (reuses `kpis`) → what I'd change. Long-form in Geist, mono only for metadata.
  - The row and sheet only appear when the case study exists, so projects without one look exactly as now.
- **Order:** featured first, then building, then the rest. The FilterBar sort (Newest/Oldest by repo date) applies inside each group, and projects with no date go last.
- **The carousel is gone.** Screenshots now live in each folder as `preview.png`.
- **Code split:** the pure helpers live in `projectUtils.js` (slug, hash ↔ slug, activity, private repo, sort order). The component renders and owns the URL/history wiring.
- **All classes are namespaced** (`projects-*`, `folder-*`), because the Experience section reuses generic names like `.list-item-top`.

## 14. Certificates: the filing cabinet

```
 ┌ by-year/ ┐ by-issuer/  by-type/          ← drawer handles (tablist), the open one joins the drawer
 │  ═══     │
┌┘          └──────────────────────────────┐
│ ~/mudit/certificates/by-year/   13 files │
│ 2024 ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ 4  │  ← group divider
│ ▛▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀ coursera ╲___       │  ← back folder (newest): tab furthest right
│ Google AI Essentials ▛▀ oracle … ╲_______│
│ OCI Generative AI Certification  jul 2024│
│ ▛▀▀▀▀▀ the forage ╲______________________│  ← front folder: tab leftmost, whole face shown
│ Accenture Development & …       jun 2024 │
└──────────────────────────────────────────┘
```

The look follows two references Mudit supplied: a front view of stacked folders whose tabs fall away in an S-curve and step right as they go back, and a folder-shaped window (curved tab top-left with a round ↖ button, a corner glow, a pocket at the bottom).

- **Drawers replace the sort dropdown and the year filter.** A steel filing cabinet seen from the front (sticky, left of the contents): a brushed body (neutral steel tones mixed from the secondary colour into the card) with a lock in the crown and two feet, three drawers flush in it with dark seams: `by-year`, `by-issuer`, `by-type`. Each front has a framed label card and a raised bar handle.
  - **Pulled out** (the open drawer): it comes toward you (scales up from its bottom edge, casts a shadow over the drawer below) and its inside shows above the front: a dark box, narrower at the back, with three accent folder tabs standing in it. The label turns accent.
  - **Switching:** the old drawer's contents slide back into the cabinet (clip toward the cabinet side, fade), then the new one slides out. From the side when the cabinet is on the left; from above when it sits on top.
  - At ≤760px (site width) the cabinet becomes a low unit of three drawers side by side above the contents (no lock, not sticky). Switching closes the open drawer (slides back, fades) and opens the new one (slides out). Fronts follow the `tablist` pattern: arrow keys (both axes) / Home / End move and select; the contents are the `tabpanel`.
- **Grouping** (`certificateUtils.js`, pure):
  - year: newest year first.
  - issuer: the first `issuing_auth` entry (the platform it came through: Coursera, The Forage, LinkedIn Learning…). Matched ignoring case, so `Linkedin Learning` and `LinkedIn Learning` are one group.
  - type: the first `cat` entry (`College Curriculum`, `Online Certification`, …).
  - Issuer and type groups: biggest first, then A–Z. Inside every group: newest first.
- **The drawer** is recessed (darker than the card, inset shadow at the top) so the folders stand inside it.
- **One continuous run of folders per drawer, like a real one: no boxes or dividers between groups.** Each group starts at a **guide card**, as real drawers use: neutral (secondary colour into the card), with a tab near the right edge that curves away on both sides, labelled `2024 4`. Folders in the group step their tabs from there.
- **Folders, seen from the front.** A folder = a raised tab on the left, an S-curve (an SVG mask, fixed size) down to the folder's top edge, then its face. Every folder sits one tab-height over the one behind it, so each shows its tab and a thin strip of face (~42px per certificate); the front one shows a little more. **The tab carries the certificate's name** (Geist), like a real folder's label, and nothing else: the group is on the guide card, and date, issuer and type are in the opened folder. The tab is as wide as the name, never short of its step and never past the edge; a name that doesn't fit ends in "…" (full name in the accessible name and a `title`). The step: `tabPosition` gives 0 (front) to 1 in steps of 0.2 (smaller for big groups), and CSS maps that from `--tab-min` (`max(9.5rem, 22%)`) to the stack's right edge. Colour: the accent mixed into the card, strongest at the front (20%) and fading 3% per step back. One `drop-shadow` per folder outlines the whole silhouette.
  - Hover/focus pulls the folder up 6px. Its face runs on 6px under whatever's in front (hidden at rest), so pulling it up never opens a gap. The open one's tab label and name turn accent.
- **Opening a folder** opens a `FolderWindow` (§15) growing out of the folder, path `~/mudit/certificates/<file>.pdf`. Inside: eyebrow `issuer · type` with `verify ↗` / `open pdf ↗` on the right, Archivo title with the date on the right, then the PDF's first page (react-pdf, only loaded when opened, links to the PDF) beside `issuer`, `type`, `topics`. No URL hash (unlike projects) until it's wanted.
- **Search** stays (FilterBar, search only); groups with no match hide, and the count in the drawer path shows the matches.
- **Collapse:** on phones the tabs keep their steps (from the minimum width); long names end in "…". In the window, ≤700px (window width) the PDF stacks above the details. Checked in headless Edge at 360, 414, 600 and 768: no horizontal overflow, no clipped tab labels, drawer labels on one line.
- **Data notes (portfolio_data, not fixed here):** `Linkedin Learning` vs `LinkedIn Learning` spelling; "Career Essentials in Generative AI" files under Microsoft because Microsoft is listed first; Coursera+Google+Credly lists three issuers.
- **Next in this phase:** the FilterBar restyle (shared with Projects).

## 15. FolderWindow: the opened-folder window

`components/FolderWindow`, shared by Projects and Certificates. It owns the shape and the behaviour; each section passes what goes inside as `children`.

```
╭ ~/mudit/projects/alfred ╮                        ╭ (↰) cd .. ╮
│                          ╰──────────────────────╯           │
│  ● ACTIVE                                                    │
│  Meet A.L.F.R.E.D.                          updated 3d ago   │
│  …section content…                                           │
╰──────────────────────────────────────────────────────────────╯
```

- **Props:** `root` + `leaf` (the path; the leaf in accent; when it doesn't fit, the root shortens first, down to `~…`, so the leaf stays readable), `labelledBy` (the title's id inside), `origin` (where it grows from), `onClose`, `closeLabel`, optional `watermark` (an image, faint, bottom-right), `children`.
- **Shape:** two tabs over the face. The left tab holds the path (ellipsised, never pushing the right tab out) and falls to the face in an S-curve. The right tab rises from the face in the mirrored curve and is the `cd ..` button, with the parent-folder arrow (corner-up-left) in an accent circle. Between them, the face's top edge. No bottom pocket.
  - Each tab is one element whose curve is part of its own mask (a rectangle layer + a curve layer), so its background needs no offset tricks.
  - **Glow:** the accent (40% into the card) from the top-left corner, fading out by 65% of a 40rem circle (20rem on phones). The path tab and the face share it, the face's offset by the tab height. The `cd ..` tab is plain card colour, past where the glow ends.
  - One `drop-shadow` around the whole silhouette; no border.
- **Behaviour:** native modal `<dialog>` (focus trap, Esc, inert page), our own fading scrim (click to close), grows from `origin` (`hooks/useModalWindow.js` also locks the site pane's scroll and returns focus). Render it inside `<AnimatePresence>`.
- **Layout inside** follows the window's width: `@container folder-window`. Only the body scrolls.
- **Phones (≤600px):** almost full screen (0.5rem margin), smaller radius and curves.

## 16. About: the README

```
~/mudit/about
ABOUT
$ cat README.md                                    portrait.jpg  (fades into the photo)
Software Engineer with … 2+ years …                [ square photo, no frame ]
▎ Lets hope for the best and plan for the worst
I am always eager to collaborate …
──────────────────────────────────────────────────────────────────────────────
WORK STATUS              │ BASED IN                 │ OPEN TO RELOCATION
#OpenToHire              │ India                    │ TRUE
──────────────────────────────────────────────────────────────────────────────
$ ps --all
● hive running                          ● freelance running
Actively handling … Hive onhive.app ↗   Providing … startups muditgarg48.vercel.app ↗
○ tanukrit exited 0                     ○ dsa-prep exited 0
$ fortune                                                   ↻ fortune   3 of 16
<one fact, full width>
```

- **Same grid as the journey:** 1100px column, `1.45fr / 1fr`, so the README lines up with the log and the portrait with `whereami`. Body text in `--text-color`, not accent.
- **README:** `intro_para` (figures set in highlight colour, the journey's `FIGURE`), `my_quote` as a blockquote in Passion One with an accent rule, `outer_para` muted. No contact links: the hero already has them (`contact_info` stays in the data, unused here).
- **Portrait:** no frame, square crop, 10px corners. `portrait.jpg` (highlight colour) sits on the photo's top edge over a page-colour backdrop that's solid at the top and fades out by the bottom of the text.
- **Facts** (`basic_info`): one readout across both columns, hairlines between cells, key (mono, muted, uppercase) over value (Geist 600, highlight), `footer` as a mono note. One column per fact (3 since 2026-12-21: work authorizations dropped, based in India); 2 per row at ≤760px.
- **`ps --all`** merges `currently` (`● running`, accent) and `recently_concluded` (`○ exited 0`, muted). The `[1]`/`[2]` markers in a line become the links themselves, labelled by host (`onhive.app ↗`); unreferenced links trail the line. Each item's `name` is the process name (draft field, see below). Two columns; one at ≤760px.
- **`fortune`** replaces "did you know": one fact across the section's whole width (no measure cap). `↻ fortune` (the old refresh icon, a half turn on hover; draws a different fact) and `n of N` sit right-aligned on the `$ fortune` heading's row; ≤480px they drop to their own line under it, still right-aligned. Fades only.
- **Freelance (`ABOUT ME`)** shares the README block (no facts or contacts in its data); credentials and services below are unchanged for now.
- **Collapse (≤760px):** the README takes the whole width; the portrait works like the journey's globe. It waits off to the right; a sideways `portrait.jpg` tab on the right edge (sticky, a third down, on an accent glow) or a swipe left (>50px, clearly more sideways than down) slides it in, full pane width (no corners, bleeds into the padding), sticky under the navbar for the README's length, while the README slides 18% left and dims to 15%. The tab (now `README.md`), a swipe right or a tap on the README slides it back. Reduced motion: no slide.
- **Data:** `name` on each `currently` / `recently_concluded` item is new (additive, documented in the file's `_meta`), live in portfolio_data since 2026-12-21; `page.js` fetches `about_data.json` like every other file (the draft is gone). Without `name` a row just shows its state.

## 17. ALFRED: the dock is a terminal session

```
~/mudit/alfred                         man  hide  exit
ALFRED                               STATUS online
Hi! I'm A.L.F.R.E.D. …                                 ← received: open Geist, full width
┌───────────────────────────────────────────────────┐
│ > What did Mudit do at General Motors?            │  ← sent: mono 600 on a card-colour band
└───────────────────────────────────────────────────┘
/ Collating…                                           ← thinking: shell glyph + a swept verb
At General Motors, Mudit …                             ← (the answer replaces it)
                                           SOURCES ⓘ   ← click: the list expands in place
            ▄▄▄▄                                       ← the butler: a pixel sprite that walks
           ██▀▀██  ⇠ ⇢                                    the top rule
──────────────────────────────────────────────────────
> ask about mudit…                                   ↵  ← Claude Code's prompt box
──────────────────────────────────────────────────────
↵ send · shift+↵ new line                        clear
```

- **Title bar:** the path (`~/mudit/alfred`, leaf in accent), then the name in Carpenter (kept for ALFRED, §3) with `STATUS online` / `waking` / `offline` (mono, value in accent only when online; `waking` blinks softly). Solid page colour fading out at its bottom so the transcript scrolls under it.
- **Controls are words you could type** (mono, muted, accent on hover): `man` (toggles the intro), `hide` (minimise, keeps the chat), `exit` (close and clear), `↵` (send), `clear`. No traffic lights, no icons.
- **Transcript, not bubbles.** The guest's line is a command; ALFRED's answer is content (Geist), so §3's "never a paragraph in mono" holds. **Sent vs received (2026-12-22), as Claude Code shows it:** sent lines sit on a card-colour band (4px corners) with a muted `>`; answers are open text with no marker or gutter, starting at the band's edge so they get the dock's full width (line-height 1.7). **Air:** 1.5rem between turns, an answer 0.6rem closer to its own question; the `SOURCES` toggle has no vertical padding, so it never adds a blank line. **Thinking (2026-12-22), ALFRED's own (not Claude Code's):** in accent mono, a glyph flicking through the shell's punctuation every 140ms (`> $ ~ / * # & |`: he's running commands on the machine; plain ASCII so every frame is one width), then a verb whose letters a light sweeps through (opacity 0.4 → 1, 0.06s apart per letter, 1.6s loop). A new verb every 2.8s, picked at random from 24 real words for a butler in a filesystem: buttling, valeting, cogitating, excogitating, lucubrating, cerebrating, ruminating, woolgathering, fossicking, ferreting, riffling, spelunking, grepping, collating, perusing, sleuthing, divining, burnishing, decanting, percolating, confabulating, marshalling, unspooling, concocting (`ThinkingLine.jsx`). Screen readers hear one steady "A.L.F.R.E.D. is thinking". Reduced motion: no flicker or sweep; the verbs still change. **Sources (2026-12-22)** are secondary, so they hide behind a small right-aligned `SOURCES ⓘ` toggle under the answer (accent when open); clicking it expands the list **in place**, under the toggle, across the full width (mono meta, muted, a hairline on its left like a quoted listing), and scrolls it into view clear of the butler once it has grown. Its height eases open and shut (grid rows 0fr → 1fr, 0.28s, with a fade); collapsed it is `inert`. Chosen over a popup (2026-12-22): the popup covered the very answer it belonged to and could clip under the title bar; in place it scrolls with the transcript and works the same on touch. Errors: `! …` in signal colour (`--hello-color`).
- **Prompt (2026-12-22), after Claude Code:** an accent `>` and a textarea between two rules (muted; accent at 60% while focused). It grows with what's typed (up to 6 lines, then scrolls), never sideways. Enter sends, Shift+Enter breaks the line; `↵` stays as a button for touch. Under it, `↵ send · shift+↵ new line` (hidden on touch) and `clear`. The composer is in the flow, so a taller input pushes the transcript up. The transcript runs down to the top rule, behind the butler, and fades as it goes: page colour, solid at the rule, clear by the top of the butler's 4rem area. Its 4rem bottom padding (and matching `scroll-padding-bottom`) lets the last line clear him when scrolled to the end. 16px text and 44px controls on touch.
- **The butler** (`AlfredMascot.jsx`, `aria-hidden`; rebuilt 2026-12-22): a **solid pixel sprite**, not text characters (the 3-line ASCII version read as a skeleton and stood still in one corner). 12 × 13 pixels at 3px (36 × 39): a white top hat with an accent band, an accent body, eyes cut out in page colour, a white bow tie, two legs. Drawn as an SVG, one path per colour (`crispEdges`), so no font decides how blocks look. **He walks the top rule**, edge to edge of the text column, over the end of the transcript (no pointer events, a page-colour drop-shadow over passing text). Position is a 0–1 share of the rule; a walk is a linear `left` glide timed to his pace, legs alternating spread/together every 150ms with a 1px bob, pupils looking where he's going. What he does in each state:
  - **Server asleep** (`sleeping` while it wakes, `offline` if it never does): he sleeps **under the rule** with only his **top hat poking out** (crown, band and brim), bobbing a pixel row down and back every 2.4s as he snores, a `z` drifting up beside it (a lone `z` didn't say anyone was there). When the server answers he **rises out of the rule like out of a warp pipe**, a pixel row at a time (9 steps over 0.9s; the rule is his floor and clips him), then **tips his hat** and says `hello!` (mono, to his left at head height, the open side, so it never clips at the dock's edge). He starts at 78% of the rule, in from the edge.
  - **One action at a time** (2026-12-22). Everything he does is an action, and **walking is one of them**: he never moves while doing something else (no strolling with headphones on). Actions don't belong to places; any of them can happen wherever he is. Only two spots are fixed: **the input (left end) while it's focused**, and **78% of the rule while asleep under it**. Everywhere else, where he goes is random.
  - **Free** (`idle`, nothing else going on): rest 2.5–5s standing (blinking every 2.5–5.5s), then pick an easter egg, weighted, never the same twice in a row: **walk** somewhere random between 5% and 85% (40px/s), **headphones** (yellow cups, `♪ ♫` floating up, head bobbing, 7–11s), **laptop** (sets it down and types, 6–10s), **tea** (a cup in the signal colour, steam, sips, 6–9s), **look** around (2.5–4s), **spy** through comically oversized binoculars (16 pixels wide against his 12, muted rims, white glass, two huge googly pupils scanning left, centre, right; 6–9s). Then rest again. So people find out there are eggs, the first one is always the headphones and comes quickly (5–10s after he's free).
  - **Dozing**: 90s free with nothing happening (30s at the input). For the last 3s a small mono countdown sits over his hat (`3.0 → 2.9 → … → 0.1 → 0`, muted, tabular figures); the `0` fades up and away as he nods off (only dozing gets one, not the server-down sleep). Then he stops, shuts his eyes, a `z` drifts up, and he **fades to 40% opacity** (0.6s). Any state change, keystroke or click wakes him (focusing the input is a change), and he says so, styled like the hello: `i'm here!`, `i'm up!` or `at your service.`, at random. On the left half of the rule (at the input, say) his lines go to his right, raised clear of the laptop, so they never run off the dock.
  - **Position follows the input's focus; typing follows its text**. `ready` (focused, empty): he wakes, trots to the left end over the `>` (110px/s), turns to the input and **opens his laptop, screen blank**. `typing` (focused, with text): accent "words" fill the screen's three lines a pixel every 170ms, then it clears and starts over; every 1.8–4s he **glances down at the input** for 0.8s. Text cleared: the screen goes blank, the lid stays open. Dozing at the input: the **laptop shuts**; a keystroke opens it again. Blurred: the laptop goes and he's free again. The laptop steps one frame at a time (shut → half → open), so it never jumps.
  - `thinking` (answer pending): paces either side of where he is (kept within 20–70%, 55px/s) with his eyes up.
  - `happy` (an answer lands): stops, a **lightbulb** (signal colour, with rays) pops above his head for 1.1s, he hops twice with `^` eyes; then back to free (or the input, if focused).
  - `sorry` (error): stops, droopy eyes, body **flushed red** (#ff5f56 at 70% into his accent, so he still looks like himself), until the next message or `clear`.
  - **Click him** (any time he's above the rule): it interrupts whatever he's doing, a hat tip (hat lifted, leaning forward, held, back on, `^` eyes), then he picks up his plan again. Clicking doesn't take focus from the input. It counts as activity, so it wakes him.
  - **Code** (`ChatWindow/mascot/`): `sprites.js` the pixel art (body, eyes, legs, hat, props), `compose.js` stacks the layers into one picture, `actions.js` the numbers (spots, speeds, timings, the idle pool and its weights) and how each action looks, `hooks.js` the motion (walker, ticker, flicker, warp, laptop, cheer), `useBrain.js` the rules that pick the next action. `AlfredMascot.jsx` only wires them together. A new easter egg is an entry in `IDLE_ACTIONS` plus its look in `lookOf`.

  Stopping reads his on-screen position, so he halts mid-stride instead of finishing the walk. Hat, bulb and laptop are layers on one SVG that doesn't clip, so they draw outside his 36 × 39 box; only the rule below him clips. He's a click target, but the whole thing stays `aria-hidden` (decoration; nothing in it is needed). No label beside him (the title bar has `STATUS`, the transcript has the thinking line). Reduced motion: no walking (he's placed, not moved), no hop, no bulb pop, no drifting `z` or hello fade; he pops up at once; the eyes still show the state.
- **`man alfred`:** a sheet under the title bar, the navbar menu's frost (93% page colour, 24px blur), hairline below.
- **Dock edge:** a `--grid-line-major` hairline; no drop shadow. Waking still shows the brand `LoadingLogo`.

## 18. Freelance: the same machine, in plain words

Freelance mode is read by **clients, many of them non-technical** (Mudit, 2026-12-22). It keeps the workstation's look (backdrop, section path labels, rail, folders, the 1100px column, quiet mono metadata) but every word a visitor has to read is plain English: no `$` commands, no file extensions, no `git`/`ps`/`man`. Familiar objects (a folder, a note, a checklist) carry the metaphor; shell syntax doesn't. Mono stays for small metadata (dates, durations, "step 2 of 6").

Phases, one at a time, each approved before the next:

1. **Works: client folders.** *(built 2026-12-22, in review)* Each client project is a folder drawn exactly like a project folder (§13; the drawing is now the shared `components/Folder`). Sheets, back to front: `Case study`, `Proposal` (when a phase has a public proposal) else `Results` (when it has KPI wins), then the site's screenshot. The client's logo is the emblem. Caption: status dot + `Live` / `In progress`, then the number of phases (`2 phases`); the dot is green when a phase is still active (ongoing care), accent otherwise. Clicking opens the case-study page `/works/<id>` (a real page, not a window: it's what clients get sent). Same 3/2/1 grid as Projects. **A confidential case file (2026-12-22, Mudit's ask: client work is kind of confidential):** a `CONFIDENTIAL` rubber stamp (Archivo 800, spaced caps, double rule, signal colour `--hello-color`, −6°) across the front's top-right edge, tilting with the front; the ruled sheets become **redacted**: three blacked-out lines of uneven length (highlight colour at 70%). The screenshot stays clear (the site is public). Both are `Folder` props (`stamp`, `redacted`), off for Projects.
2. **About me.** *(built 2026-12-22, in review)* The shared README in plain mode (`Readme plain`): no `$ cat README.md` line, no `portrait.jpg` caption, the small-screen tab reads `Photo` / `About`. Credentials are the README's facts row (`basic_info` built from `credentials`: `title` as the key, `value`, `institution` as the note; `tag` and `icon` unused), so they look exactly like recruiter About's facts. Icons-in-boxes, pills, lottie icons and the card hover lifts are gone. (Services moved out to their own section the same day: 2b.)
2b. **Services: a keyboard.** *(built 2026-12-22, in review)* Its own section (`SERVICES`, `~/mudit/services`, between About me and Process; on the rail, in the terminal's `tree` and `cd`). The spin: the workstation's keyboard, something every client knows. Each service is a **keycap** in a keypad (2 columns, beside the chosen service on the README's mirrored split: keys 1fr, content 1.45fr): a darker base (the key's skirt) under a lighter top face, the service name as the legend (Geist 600, top left), its number as a small mono sub-legend (bottom left). **Watermark (2026-12-22):** the service's `icon` (services data → the line icons in `assets/svg`) printed on its own cap, ~3.9rem, tilted −8°, cut off by the cap's bottom-right edge, muted at 16% (24% on hover); the chosen key's turns accent at 30%. Tried first: the chosen service's icon huge and faint behind its description, like a project window's logo; rejected ("look bad"): a thin outline behind running text read as a stray drawing and fought the words. **Pressing** sinks the cap 4px onto its base (the skirt shrinks); the **chosen** key stays down, its legend turns highlight colour and a small **LED** glows accent in its corner, like caps lock. Hover lifts a key 1px. Beside the keys, no frame: `subtitle` in Archivo, `description` in Geist, `examples` as a checklist (accent ✓); switching fades. A tablist (arrows on both axes, Home, End). ≤760px: the keypad sits above the content, 2 columns of shorter keys; ≤480px the same, smaller type. Reduced motion: keys change state without travel.
3. **Process: a delivery tracker.** *(built 2026-12-22, in review)* The steps run down one line, each on a round node with its number (`01`–`06`, mono) on the line, like a parcel tracker or the journey's graph without branches. Title in Archivo (`--type-role`), the duration (`duration_hint`) as quiet mono on the title row's right (under the title ≤480px), description in Geist (64ch). **The spin:** scrolling is the delivery. A step is *reached* once its top passes 65% of the screen: its node fills accent (number in page colour) and the line from the previous node turns accent, so the line fills down as you read; scrolling back up un-reaches them. Unreached: hairline node and line, muted number. One `IntersectionObserver`, no scroll handlers; reduced motion: states change without transitions. **The shipping label (2026-12-22, "we have so much space, make this section fun"):** the steps take the left of the 1100px column, and a **shipping label for "your project"** (19rem) sticks on the right (`top: 7rem`), tilted 1°, on the card colour with a hairline: `SHIPPING LABEL` over a heavy rule; `FROM Mudit · TO You · PARCEL Your project`; an **ASCII scene** in accent ink (Geist Mono 0.95rem, line-height 1, nine lines tall so the label never jumps) acting out the latest reached step, picked by the step's `icon` (`scenes.js`): `chat` two speech bubbles ("…" → "tell me more!"), `advice` a lightbulb flaring, `scope` a clipboard ticking its last box, `build` a block dropping into the box, `review` a magnifier going `??` → `ok`, `deliver` a taped box under confetti; before any step, an empty box. Each scene is two frames flipped every 0.6s (CSS `steps(1)`, no JS; one frame under reduced motion); scenes fade into each other. Then `STATUS  n of 6`, the step's title (Archivo) and duration, a segmented progress bar (accent per reached step) and a barcode. At the last step a **`DELIVERED`** rubber stamp (the Works stamp) slams onto the box. The label repeats the steps, so it's `aria-hidden`; below 1000px of pane width there's no room beside the steps and it's dropped. The icon boxes, ghost numerals and side-swinging entrances are gone (and with them the six process icons).
4. **Testimonials: notes pinned to the desk.** *(built 2026-12-22, in review)* Every testimonial shown at once (the carousel, autoplay and arrows are gone): each is a **paper note** (the folder sheets' paper: card + 9% highlight, a hairline, 4px corners) held by a strip of translucent **tape** at the top, tilted a touch, alternating −1.2° / +1° / −0.6°. Inside: a big Passion One `“` in accent, the quote in Geist at reading size, then a signature row: round photo (initial on a disc when there's none), name (Geist 600, highlight), `designation · business` and the date (mono, muted). **On the home page** a note whose `project_ref` matches a work (its id or name) ends with `Read the <name> case study →` (the case-study page passes no works, since it's already there). Hover/focus inside straightens the note and lifts it 3px. **One row, every width (2026-12-22):** the notes scroll sideways, no scrollbar, padded so tape, tilt and shadow aren't clipped. **One note is always centred** (`scroll-snap-align: center`, with inline padding of half the row less half a note so the first and last can centre too), its neighbours peeking in on both sides. Notes are 40% of the 1100px column on desktop (62% ≤860px; 85% ≤640px, where the row also bleeds to the pane's edges), written out in `cqi` since a % would mean the row's own box. **Soft edges:** a side dims to 45% over `clamp(1.5rem, 5%, 3.5rem)` only while there are notes past it (subtle on purpose: a full fade to transparent was too strong). On mouse devices (`hover: hover` and `pointer: fine`), with two notes or more (centred, even the second only peeks), a `← →` pair of round hairline buttons sits on the heading's row at the column's right edge and steps one note (wheels don't scroll sideways), and the row can be **grabbed and dragged**: snapping is off while dragging and stays off until the release glide lands (turning it back on mid-glide yanked the row back). **Glides are animated by the row itself** (380ms ease-out, frame by frame; arrows and drag release alike), not the browser's smooth scroll, which jumps instantly where a browser setting turns it off; a new glide or a grab takes over mid-glide without snapping in between; reduced motion jumps. **One note (2026-12-22; a case study usually has one, though every note whose `project_ref` names the work shows):** no row at all, so no fades, drag, snapping or arrows: the note is pinned on its own, centred, wider (46rem), the quote a size up (`--type-subhead`). Then (rows of two or more): release moves to the next note the way it was dragged, under 15% of a note springs back, and the click that ends a drag doesn't open the case-study link. Touch swipes natively. **No text selection, a share button instead (2026-12-22):** the notes' text can't be selected on any device (it fought the drag and swipe). Each note has a share button in its top-right corner, opposite the quote mark: a 2rem round hairline button like the arrows, with the share icon, turning accent on hover. It shares a **picture of the note** with the words: a straightened copy of the note on a page-coloured frame (room for the tape and shadow), share button left out, made at 2× with `html-to-image` (loaded on first press; the copy sits invisibly in the section while it's taken so it keeps the section's styles). It opens the device's own share sheet where there is one (phones, and Windows/macOS browsers that offer it), with the picture attached when the sheet takes files, else copies the picture and the words (the quote, `— name, role` and a link) together, so an app pastes whichever it takes, then widens into an accent `✓ COPIED` pill for 2s (announced via `role="status"`). If the picture fails, the words still go. The link is the case study when the note is about a work, else the site (the home page opens in either mode, so it can't point at the note itself). **Their stamp of approval (2026-12-22; was a faint logo watermark):** the logo of who the note is from, from `project_ref` with no new data: the matching work's `project_logo`, else the experience entry whose `name` matches (`logo`, the journey's). **The logo itself is the stamp** (Mudit's idea): one SVG filter prints the logo's dark, solid parts in accent ink (a light part, like GM's white letters on its blue block, stays paper), pushed solid, the edges roughened a touch, with an **outline traced round the shape** at a small gap like the rim of a cut rubber stamp (at 70% of the ink), and speckles of paper showing through (worn ink). No new images or data. 9×5.6rem (7×4.4rem on phones), the logo in its box's bottom-right corner so a square logo and a wide wordmark both land by the corner, pressed on by the signature, tilted against the note, under the words, at 34% (the outline ~24%), with light wear (first 26% and more specks read as if it had worn off). Same ink on light and dark notes. **Needs a logo on a see-through background** (GM and Tanukrit are): one on a solid background prints as a block, and an all-white logo prints nothing. *How it got here (2026-12-22):* a faint greyscale watermark; then a round seal (Mudit's reference: a rubber "checked" seal: scalloped ring, dots, an `APPROVED` band, then the logo in the empty middle with the circle whole); then the logo as the stamp. Opacity went 11% → the logo a little stronger than the ink but close (Mudit's calls). **Shared (2026-12-22):** the notes row (notes, stamp, share, drag, glide, arrows) is `components/TestimonialNotes`, fed normalised notes (`quote, name, role, avatar, date, logo, links, path`); freelance Testimonials maps its data in, and so does the recruiter journey's entry window (§10), in that mode's colours. Keeps the schema.org `Review` markup. The off-palette `#FFBD2E` is gone with the old styles.
5. **Case-study page (`/works/<id>`): the folder opened.** *(built 2026-12-22, in review)* The page clients get sent, so it stands alone: no navbar, rail or status line, just the blueprint backdrop and the home page's 1100px column (`.wd-column`: 1100px plus the sections' 5% and the column's 10px). The page is the **`site` container** too: the fluid type tokens and the container moved from `.site-pane` to `globals.css` for `.site-pane, .work-detail-page`, so sections (Testimonials) size and collapse here exactly as on the home page. `SectionHeading` takes a `base` folder, so every section's path reads `~/mudit/works/<id>/<section>`.
   - **The partnership, as the page's watermark** (Mudit's pick from the old page, 2026-12-22: "it felt like a partnership to get something done, inclusive and collaborative"): the client's logo, a thin vertical rule, the `Mudit.` logo, like two companies on a joint project. The client's leads and holds (20%); the rule is fainter (12%); `Mudit.` is fainter still (11%) and fades away to the right (a mask), so the client is the work's face and Mudit the supporting partner (Mudit's call, 2026-12-22). *How it got here:* first a top bar; then on the name's row (lockup left of the name); that read cluttered (three marks competing, the client's name twice), and tidying it (path over the row, a smaller name, one centre line) didn't settle it, so it became a **watermark**: greyscale and faint, the testimonial notes' watermark at page scale, `aria-hidden`. **It never sits behind words** (the Services lesson): the opening is a two-column grid, the words (path, name, one-liner) on the left and the mark in the room left beside them plus the page's side margin, centred on the words. That cell is a container and the mark scales to it (`font-size: calc(100cqi / 5.8)`, everything in em), so both logos always show whole: at a fixed size the page's edge cut the client's logo off. ≤1100px of page width there's too little room beside the words and it's left out (no phone version: behind the name it competed with it). The name stands alone again at full size; `Mudit.` no longer links home (the way back is its own link).
   - **Pinned while you read (2026-12-23, Mudit's ask):** the way back, the path, the name and the partnership mark stay at the top of the screen the whole way down the case study (a bar of its own at the top of the page, since a sticky element only sticks inside its parent; the one-liner and facts scroll away under it). **No line under it:** its backing is the page colour, fading out over 2.5rem below the bar, so things fade as they pass under. It starts where the opening did; once pinned it keeps 1rem above. Results, sticky too, stops under it (the bar's height is measured into `--wd-bar-h`). About 165px at a 1440×900 desktop, 118px on a phone (no mark there).
   - **The way back** (2026-12-22: with only the logo going home, going back wasn't obvious; nobody guesses a logo): a quiet **`← All work`** top left, above the path and name, the back arrow every app has; and **`← See more of my work`** at the very end, under the contact strip, where a reader decides what next. Both open `/#works-section` (muted Geist 600, accent on hover, the arrow nudging left). Works loads after the page, too late for the browser's own jump, so it scrolls itself into view when the address names it. The `Mudit.` logo still goes home. The client's logo is sized well taller than the wordmark (logo files are often squares with room around the mark) so the two marks read the same size. `Mudit.` goes home; there's no separate "All work" link (it did the same).
   - **Opening, like an app's store page** (Mudit: the title, the one-liner, then the screenshots): path `~/mudit/works/<id>`, the name (Archivo 800, uppercase, the size of a page title), `desc` as the one-liner, then a **facts row** like the README's: `STATUS` (the folder's dot and word: `Live`, plus `Still working together` while a phase is active), `WHEN` (first phase's start – last phase's end), `WEBSITE` (the live site by its address, `tanukrit.com ↗`: where it is and the way there, in place of a loose "Visit the live site" link), `BUILT WITH` (`tech_stack`, joined by ` · `, taking the rest of the row). ≤760px: the first two facts side by side, the rest a row each.
   - **Results beside What I did, one space** (2026-12-22): two columns, Results (1fr) on the left, held in view (`sticky`) while the phases (1.6fr) scroll by on the right: the outcome, then how it got there. ≤900px they stack, Results first. Either alone takes the whole width.
   - **Results:** `primary_kpi_summary` as an Archivo lead, then a **readout**: the wins one under another in the narrow column (side by side when Results has the whole width, ≤900px), hairlines between (like the facts), each its title, the number big in accent Archivo (`metric_value` + `metric_suffix`), `BEFORE` / `AFTER` as mono keys, and the description. The per-win colours in the data and the old gauge/bar/block charts are gone (one accent, numbers not charts).
   - **What I did:** the phases down one line, like Process: a numbered node per phase (filled accent when done; an open ring while ongoing, as the line isn't finished), title in Archivo, timeline and a status dot + `DONE` / `ONGOING` in mono, the details as a ✓ list. A phase's **proposal is a document on the desk**: a sheet of the folder's paper, tilted a touch, its details blacked out (the folder's redaction bars) and stamped **`REDACTED`** (the Works stamp), true to the published copies; it opens the PDF (`Open the proposal ↗`) and lifts and straightens on hover. Without a public copy it says the data's `nda_message` and doesn't open. The demo `alert` is gone.
   - **Screens, right after the facts** (no heading, part of the opening): **one row, all the same size** (16:10, cropped from the top), so the whole opening (name, one-liner, facts, screens) fits on a desktop screen without scrolling (Mudit: the first layout, a full-width lead screen, needed a scroll to see). As many as fit share the width (min 17rem: three at desktop); more scroll sideways with a snap; phones show one at a time (82%) with the next peeking. No frames; the caption sits under the picture, quiet (on the picture, at this size, it covered half of it). Each opens the full picture. No autoplay, no thumbnails.
   - **Testimonials:** the home page's notes (`caseStudy` prop): each note's stamp is this work's logo, and no `Read the … case study` link to the page you're on.
   - **Contact:** the `cta_footer` as a **full-width strip, like the recruiter page's blogs strip**: hairlines above and below, title (Archivo) and subtitle on the left, `button_text ↗` in accent on the right, an accent wash from the left on hover (the hovered look at rest on touch); opens the link (WhatsApp). Shown only when the data has a `cta_footer` (the old hardcoded fallback copy is gone).
   - Order: opening (back link, name and one-liner with the partnership watermark beside them, facts), screens, Results beside What I did, Testimonials, contact strip. ≤760px: the readout one win per row, the strip stacks. No horizontal overflow at 400px.

## 19. Loading screen and 404: ALFRED and the logo

Like a studio's opening logo gag: the `Mudit.` logo, large (Pacifico, unchanged), with ALFRED's butler acting out a short skit with its letters. One component, `LogoAlfred`, plays scripts from `LogoAlfred/scenes.js`. It reuses the chat's mascot (sprites, actions, palette) and plays scripts, not his brain. Letter positions and the baseline are measured, so he stands on the real baseline at any size. His pixel size is a whole number of screen px (logo size / 20), so he stays crisp.

- **Loading screen** (`app/loading.js` → `LoadingScreen`): the sonar grid (§5), the logo, then one quiet mono line, `loading ~/mudit · 1.2s`: the real time since the screen appeared. The old rotating "Initializing portfolio…" lines were made-up progress, so they're gone (§1 rule 2). The loader is calm: the logo never glitches here (Mudit, 2026-12-23), because glitching belongs to the 404. Skits, one at random, then another (never the same twice in a row), each starting with something already happening, since a load can be short:
  - **The missing dot:** he looks around, gets a lightbulb, the dot drops into place, he hops and tips his hat.
  - **Lights out:** every letter dims, and each one lights up as he walks past it (a progress bar you can read).
  - **The squash:** he hops onto the dot and it flattens under him; he blushes red, hops off, and it springs back.
  - **Binoculars** on the visitor, then a hat tip. **Tea break** against the M, then headphones.
- **404** (`app/not-found.js` → `NotFoundScreen`, `404.html` on the static export): **the whole page glitches into other universes** (Mudit, 2026-12-23: the page rather than only the logo; the logo-only variants were dropped). It starts in this site's own look ("home"), which is then one universe among the rest: every 1.2–2.6s it jumps to any other at random, never the same one twice in a row. Each universe swaps the page's colour and font tokens and draws its own backdrop, so ALFRED, drawn in the same tokens, changes with it:
  - **terminal**: green phosphor, all mono, scanlines and glow.
  - **newspaper**: serif ink on newsprint, red headline ink, capitals.
  - **blueprint**: white grid and mono on blueprint blue.
  - **sketch**: Playwrite handwriting in ballpoint blue, on ruled notebook paper with a red margin.
  - **poster**: Passion One capitals on signal yellow.
  - **negative**: this universe, inverted.
  - **mirror** and **upside down**.
  - **vaporwave**: a magenta-to-pink sunset, cyan accent, wide italic capitals.
  - **comic**: halftone dots, the heading in yellow lettering with a black outline and drop shadow, Carpenter.
  - **receipt**: a column of till paper down the middle, mono, capitals (the easter egg's cousin).
  - **chalkboard**: chalk handwriting (Playwrite) on green board, yellow chalk for the accent.
  - **nineties**: a teal desktop, Tahoma, and a Comic Sans heading.
  - **noir**: black and white, hard contrast, a vignette, an italic serif heading.
  - **neon**: hot pink glow on near-black.
  - **blur**: out of focus.
  - **wireframe**: every letter an outline, ALFRED a grid of empty pixels.
  - **Meowdit.**: a cat's website, on warm paper with orange dots. The logo reads `Meowdit.` and the mascot is a ginger cat (ears, whiskers, tail, no bow tie).
  - **Tidum.**: the evil twin's site, dark red. The logo is Mudit backwards and the mascot is DERFLA (ALFRED backwards): black, with horns, a goatee and red eyes.

  **ALFRED dresses for each universe** (`LogoAlfred/outfits.js`, pixel layers in his own grid: a hat that replaces his top hat, and/or layers drawn over him): an antenna with a blinking light (terminal), a monocle on a chain (newspaper), a hard hat (blueprint), a beret (sketch), a crown (poster), sunglasses (vaporwave, neon), a black eye mask and cape (comic), a graduation cap (chalkboard), a cap (nineties), a fedora (noir). The universes that are a filter or a transform keep his top hat. `LogoAlfred` takes `name` (the logo's text; first and last letters in accent) and `outfit`. A new name re-measures the letters without restarting his skit.

  The **logo keeps its Pacifico in every universe** (only its colours change, and in two universes its name), so it stays recognisable. Every jump is a **glitch**: 0.3s of the whole page sliced into bands that slide sideways, with a red/blue colour split. ALFRED **panics**: flushed red, trembling, a blinking red `!` over his hat, a jump at every glitch. He runs from one end to the other ("uh oh…", "wrong universe!", "we shouldn't be here"), with binoculars in between. His lines sit over his head. Under the logo, a **section heading like every other** (SectionHeading's styles): the path label `404 · ~/mudit/some/missing-page` (the URL actually typed, last segment in accent), then a heading and one line of body text (`--type-body`) **in each universe's own voice**, short enough to read in the second or two it lasts. Home says "You aren't supposed to be here" / "This page doesn't exist."; the newspaper says "Page vanishes, experts baffled"; the receipt says "Item not found" / "Total: 0 pages. Thank you!"; vaporwave says "ＬＯＳＴ　ＩＮ　ＴＨＥ　ＶＯＩＤ" in full-width letters (breaking only at its spaces), with its line in Japanese (`lang="ja"`); and so on (`UNIVERSES` in NotFoundScreen.jsx). Then the receipt's quiet `← Back home` link. Under that, a **10-second countdown home** in mono meta (`Taking you there in 9s · Stay here`, the seconds in accent); **Stay here** stops it, because a timed move must be stoppable. Plain words, so it reads the same in both modes. `.not-found` gets the site's type tokens (globals.css).
- **Size:** the logo is `clamp(2.6rem, min(13vw, 15vh), 5.25rem)`; an earlier version at 7.5rem was too big. Everything else is measured from it, and it re-measures on resize and when the font loads.
- **Reduced motion:** no skits and no glitches. He stands beside the dot.

## 20. Blog wall (`/blogs`, `/blogs/<id>`): the directory of posts

The home page's blogs strip says `> cd blogs`; this is where it lands. Recruiter side only, so the shell words stay (§18 is the plain-words side). Phases, one at a time, each approved before the next:

1. **The list (`/blogs`): `ls -lt`.** *(built 2026-12-23, in review)* A standalone page like the case study (§18.5): no navbar or rail, the blueprint backdrop, the 1100px column, and the page is a `site` container (`.blog-wall` joins the type-token list in `globals.css`).
   - **Opening:** `← Home` (to `/#blogs-section`, the case study's back-link style), path `~/mudit/blogs`, `BLOG WALL` at page-title size (Archivo 800, uppercase), the catchphrase as its one-liner, then a **facts row** like the case study's, all real counts: `POSTS`, `LATEST` (newest post's date), `READS` (total views), `WRITTEN BY` `A human · no AI`.
   - **Controls, one row on a hairline:** a search typed at a prompt (`> grep` in mono, accent `>`, the input bare, no box or pill) and, on the right, `+ Write a post` (quiet Geist 600, accent on hover) that opens the author check as before. The author filter shows only when there's more than one author: mono words (`all · name · name`), the live one in highlight colour. The shared pill `FilterBar` isn't used here (Projects and Certificates keep it until it gets its own restyle).
   - **The listing:** one row per post, hairlines between, no cards. Columns: `DATE` (`Mar 14, 2026` in Geist 500 at `--type-desc`, not small mono: the date is what people scan by, and it has to read easily, Mudit 2026-12-23), `POST` (title in Archivo 700, highlight colour; subtitle in Geist, muted, two lines at most; then `by name` in Geist 600, always, since anyone verified can publish. **No tags in the list** (Mudit, 2026-12-23: keep it lean); search still matches them and the post shows them), `READ`, `VIEWS` (bare mono numbers, right-aligned: metrics to look at), then the **actions, where every app puts them**: a **like button** (Mudit, 2026-12-23: a `♥` beside a number read as a stat, not something to press) drawn the way people already know one, an outline heart with the count beside it, a round hit area tinted red on hover, filled red once you like it (`#ff4d4d`, the post page's liked red, the colour a like is known by), popping when pressed; optimistic, put back if the write fails. Then share, a bare icon at the heart's size (no circle, Mudit 2026-12-23), the same round tint on hover in accent, its icon's edge on the column's right edge. ≤760px both sit at the end of the meta line. **The column keys are the sort**, like a file manager: click one to sort by it, again to flip; the live key is highlight colour with `↓`/`↑`. Newest first by default. A row is one link to the post; hover or focus washes it accent from the left (the blogs strip's recipe), turns the title accent and slides a `→` in at the end. Share copies the link and the button widens into `✓ Copied` for 2s (the notes' behaviour; the toast is gone).
   - **Two rows per post, so the number columns leave no dead space** (Mudit, 2026-12-23: title, subtitle and byline stacked in the middle column left the right side empty under one line of numbers): row 1 is the title with the numbers and actions on its line; row 2 is the subtitle **across the whole row**, under the numbers too (usually one line now). The byline sits under the date on the left (`Dec 31, 2025` / `by Mudit Garg`, a step quieter).
   - **≤760px:** the facts become a 2 × 2 grid; the `> grep` prompt takes the whole width with `+ Write a post` on the line under it; the columns fold into each row: a mono meta line (`Mar 14, 2026 · 5 min · 120 views · 4 ♥`) over the title, subtitle and author; the keys stay on top as a wrapping sort row (`SORT  date ↓  read  views  likes`).
   - Empty: `No posts match "foo".` in muted mono. Loading and the modals are unchanged (phase 3).
2. **The post (`/blogs/<id>`): a magazine page with a cover.** *(built 2026-12-23, in review)* Standalone like the list (`.blog-detail-page` is a `site` container). The first workstation version (facts row, `##` subheadings) read as bland and document-like (Mudit, 2026-12-23); three looks were tried on the page (magazine, paper on the desk, cover) and Mudit picked **the cover with the magazine's text**. Paper is out for good. **One column for everything** (Mudit, 2026-12-24: a title and pictures wider than the text read as inconsistent): the bar, the title, the actions row, the text, pictures, quotes and the end all share one 54rem column (about 72 characters a line), so every edge lines up; only the cover runs full width, as a backdrop.
   - **The bar, pinned while you read** (Mudit picked it over a contents dropdown, 2026-12-24): at the top of the post, only `← All posts` (to `/blogs`), no line under it. Once the big title has scrolled under the bar, the post's title fades in beside the way back, and under them open **the sections**, a row of tabs that scrolls sideways (no scrollbar, fading at the right edge), numbered like the headings, with the hairline that fills accent as you read (the real scroll through the article, §1 rule 2). Before that they'd sit above the title they belong to. The tab you're in grows into a bigger, bolder Archivo heading that pushes the others aside (no underline), kept in view; the row's height is fixed and it hangs under the bar over the page, so neither the tabs nor their opening ever moves the page. Click scrolls to the section, landing under the strip. The section you're in is the last whose heading has passed the top fifth of the screen. **No solid block** (Mudit, 2026-12-24): the page colour, whole behind the way back and the title, nearly whole and blurred behind the tabs (a first try fading through the tabs let the article read through them), then thinning gradually to nothing 3rem below the hairline, the way every other edge on the site fades. No actions in the bar; the post's id (it holds the author's email) is never shown.
   - **The cover:** the post's first picture across the page's full width, softened (60% opacity, a 3px blur) and fading into the page at the top (no edge under the bar) and the bottom, so the title wins over any picture, a chart full of words too. That picture isn't repeated in the text. No picture: an accent glow.
   - **Opening, over the cover:** a huge title (Archivo 800, up to 5.25rem, 16ch, highlight colour, not uppercase), the subtitle as a large deck, then one plain byline led in by a short accent rule: `By Mudit Garg · Jun 17, 2026 · 9 min read · 57 views` (≤760px: the byline on its own line, the rest under it, no dot or rule starting a line).
   - **The actions row, under the byline** (Mudit, 2026-12-23: the old placement, actions in the bar and again beside `Edit this post` at the end, didn't work): between two hairlines, the list's **like** and **share** on the left (where Medium and Substack put them) and a quiet mono `✎ Edit` at the far right (opens the author check). The row is the column's width.
   - **The text:** the column's width, Geist at a reading size, line-height 1.75, left-aligned. **Pictures have no frame** (Mudit, 2026-12-24): every edge fades softly into the page (a 3% mask on all four sides), centred, never taller than 85vh. **No empty sides** (Mudit, 2026-12-24: a narrow or tall picture left awkward space): behind each picture the same picture fills the column's width, blurred (28px), dimmed to 40% and fading out at every edge, so a tall infographic sits in a wash of its own colours (Instagram's and YouTube's answer for portrait media, and the cover's treatment). Under a picture that already fills the column it only shows as a glow at its edges. The first paragraph a size up with a real **drop cap** (Archivo 800, accent, `::first-letter`). Sections are numbered: a big outlined accent `01`, `02`… over each subheading (Archivo 700). **Pull quotes** across the column between hairlines, centred, in big accent Passion One. Link blocks: accent text with `↗` and the source's host in muted mono. Code: the card colour, a hairline, a mono header.
   - **The end:** centred under the text, after a hairline: tags as mono `#tag`, one line `Enjoyed it? Leave a heart, or pass it on.` (Archivo 700), then the heart and share again, bigger and outlined. Then **older and newer** as a two-cell strip with hairlines, `← Older` / `Newer →` over each title, the blogs strip's wash on hover; then `← All posts`.
   - Not found: the opening with `Not found` and a line, like the case study's. The floating gradient back button, the pill stats and the toast are gone.
   - The heart and share are shared with the list (`components/PostActions`).
3. **Publish and edit modals.** *(later)*

## 21. Call dibs / Save your spot: the contact form nobody calls one

`sections/DibsSection`, one component with a set of copy and fields per mode, right before the closing ASCII scene (recruiter: between the blog strip and the city's caption; freelance: between About me and `FreelanceEnding`).

- **A note with blanks, not a grid of boxes** (2026-12-28; the first version was labelled inputs in two columns, which looked like any web form): the testimonial notes' paper and tape, a letter to Mudit already written ("Hi Mudit, I'm ___ from ___…"), its blanks dashed lines that grow with what's typed, written in accent. A long answer wraps as part of the paragraph, so those blanks are editable text, not textareas; name, email and number stay inputs, for autofill and phone keyboards. The timings are boxed words in the sentence; the picked one is run over with a highlighter. The button is the note's tear-off strip, edge to edge under a perforation, in the blog strip's look (Archivo, accent, `↗`, a wash from the left that brightens on hover). Tried and dropped: the services' keycap in accent (glossy, off the flat paper).
- **Recruiter, `CALL DIBS`:** name, company, role, when (right now / in a few months / whenever you're free), how to be reached, an optional P.S.
- **Freelance, `SAVE YOUR SPOT`:** name, what they need, how soon (as soon as possible / this month / whenever you can), an optional rough budget, how to be reached.
- **How to be reached, both modes:** two blanks, "at ___ or on WhatsApp at ___ (either one is enough)". One is needed. The number must start with its country code, which its hint says, so it always works on WhatsApp.
- **The hint in a blank always says plainly what it wants**, and each has an accessible name. No queue numbers (§1: never fake data).
- **Redacted before it folds** (2026-12-31): solid accent bars wipe over the answers and the words round them blur, so the plane never shows what was written. Only on screen: the email has it all.- **Sending: the note folds itself into a paper plane** (2026-12-30, `plane.js`), a classic dart with every fold a real one: in half and open again, corners in, edges in, in half, wings down and up. Computed in 3D, 16 facets each carrying its piece of the visitor's own note (the back of the paper is the blueprint grid). It takes 3.3s; meanwhile the note's empty space closes up around it, the plane staying put on screen. It doesn't fly away: it stays, the site's logo on its wing, and is stamped there once delivered (`RESERVED` / `SPOT SAVED`, the date). Under it: "This really folds. Try it with a sheet of paper." and `Fold it again`, which only replays the folding. Reduced motion: it's just there, folded. Tried and dropped: the note stamped as it was; an envelope, plain and then with airmail edges.
- **ALFRED says it's delivered**, from his door by the chat button, in the speech bubble his achievement news uses (`utils/alfredSays.js`). If his server's down he gets up, says it and goes back to sleep. Tried and dropped: a second ALFRED beside the note (two on one screen). A delivered note also counts as one of the achievements' "Ways to reach Mudit tried".
- **Failed: the note is crumpled into a ball instead** (2026-12-31, `crumple.js`, a canvas), its accents turning red. Both have a sound when sound is on: real paper, recorded (CC0) and cut to the folds and squeezes. Tried and dropped: synthesized noise (didn't sound like paper). The redacted note waits for the answer first, so it only ever folds once it's really delivered. Under the ball: `Try again`, or a link to email (recruiter) or WhatsApp (freelance). Trying again slides the ball off to the right, fading, while a new sheet fades in from the left, with everything they'd typed already on it. Tried and dropped: folding right away, and unfolding if it failed.
- **Delivery** (`deliver.js`): straight from the browser to Web3Forms, which emails Mudit; no server, no database. Its email's look is picked from a few templates in its dashboard (our own HTML isn't confirmed on the free plan), so from here only the fields are ours (`emailOf` in `letter.js`): from the visitor's name, a subject that says who and what (`Jane from Acme wants you as Engineer, right now`; `Jane needs help with a website, this month`), ALFRED telling it in one paragraph ("this one is in a hurry" if it's urgent), a WhatsApp link with a greeting typed in, the email (Reply-To), and a footnote with their time, device, language and where they came from. An inbox filter on "wants you as" or "needs help with" counts them. Tried and dropped: a designed letter through EmailJS (a second service to set up); `[Dibs]` / `[Spot]` tags (they hid who it was).
- **Key:** `NEXT_PUBLIC_WEB3FORMS_KEY` (public by design). A production build without it leaves the section out.
