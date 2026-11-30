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

1. **Foundation.** Geist/Geist Mono, the backdrop, section path labels, the status line, the navbar paths. *(done)*
2. **Hero.** The prompt. See §12. *(done, committed)*
3. **Project folders.** See §13. *(built, in review)*
4. **Certificate cabinet.** See §14. *(cabinet built, in review; FilterBar restyle next)*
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
| 5 | Jan '26– | New Delhi, IN (remote) | Self-employed | 28.61°N, 77.21°E |

Open data questions (answer before phase 5):
- GM's office: which part of Dublin?
- Gravitad (remote, "Ireland"): which city were you in?
- Where were you between Jun '24 and Jan '25?
- Should coordinates go into portfolio_data (a `geo: {lat, lng}` field) or stay local to this repo? Recommendation: portfolio_data, so ALFRED can use them too.

Mobile: the map shrinks to a fixed-height strip above a stepped list. Tapping a stop flies there. There's no scroll-jacking.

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
- `alfred` opens the ALFRED dock. `recruiter` / `freelance` (or `mode …`) switch the site mode. Switching mode remounts the hero, so the hero terminal starts a fresh session.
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

**`SiteTerminal`** (`src/components/SiteTerminal/`) is the one and only terminal. Command interpretation lives in `commands.js` (`runCommand`, `buildTree`, `formatUptime`, link constants), which has no React or DOM in it. `SiteTerminal.jsx` only renders the history and carries out the action that comes back. A new command goes in `commands.js`. It opens with `tree` already run, as an ordinary first history entry styled like every other output (meta size, secondary colour; rows light up on hover):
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
  - **< 920px:** the hamburger menu is this terminal, plus the mode toggle. Running anything that navigates closes the menu.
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
  - **`preview.png` is a framed window** left of the listing (columns 1fr / 1.25fr; it comes first in the DOM too): a title bar (`preview.png`, `open ↗` on hover) over the screenshot cropped to 16:10 from the top, linking to full size. At ≤760px (window width) it stacks above the listing. Hidden for building projects, whose image is a stock placeholder.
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
