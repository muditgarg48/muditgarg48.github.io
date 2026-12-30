"use client";

import { useEffect, useRef, useState } from 'react';
import { SITE_SCROLL_ID } from '../../hooks/sitePane';
import { play } from '../../utils/sound';
import './SectionRail.css';

// Scales are relative to the current (big) label's font size, set in SectionRail.css
const BIG = 24;      // px, must match .rail-letter font-size
const SMALL = 0.75;  // stacked labels (past at the top, upcoming at the bottom)
const TRAVEL = 0.65; // the label riding up the rail
const MAP = 0.75;    // labels spread along the ruler while the rail is open
const LINE = 21;     // px per stacked row
const GAP = 10;
const PEEL = 0.2;    // share of a label's journey spent peeling off the bottom stack
const LAND = 0.8;    // ...and from here on, landing at the top
const STAGGER = 1;   // letters peel/land one after another, spread over one phase
const TICKS = Array.from({ length: 101 }, (_, i) => i); // one per 1% of the page
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));

// Scroll position that brings a section in: its heading a quarter of the way down the pane
const sectionTop = (heading, pane) =>
  heading.getBoundingClientRect().top - pane.getBoundingClientRect().top + pane.scrollTop - pane.clientHeight * 0.25;

// Section names travel from the bottom of the rail to its top as their sections scroll in.
// Names are always clickable. Hovering the ruler opens a map of the page: names at their positions, click or drag to move (after getartcraft.com)
export default function SectionRail() {
  const [names, setNames] = useState([]);
  const [open, setOpen] = useState(false);
  const railRef = useRef(null);
  const labelsRef = useRef(null);
  const rulerRef = useRef(null);
  const markerRef = useRef(null);
  const cursorRef = useRef(null);
  const windowRef = useRef(null);
  const scheduleRef = useRef(() => {});
  const dirtyRef = useRef(true);
  const openRef = useRef(false);
  const dragRef = useRef(false);

  useEffect(() => {
    const pane = document.getElementById(SITE_SCROLL_ID);
    const box = labelsRef.current;
    const ruler = rulerRef.current;
    if (!pane || !box || !ruler) return undefined;
    // Held here: React empties the refs while the page is suspended (a mode switch), and frames still run then
    const marker = markerRef.current;
    const cursor = cursorRef.current;
    const view = windowRef.current;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const ticks = [...ruler.querySelectorAll('.rail-tick')].map((el) => ({ el, line: el.firstChild }));
    const digitCols = [...marker.querySelectorAll('.rail-digit-col')];
    let frame = 0;
    let smooth = pane.scrollTop;
    let zoom = 0; // 0 = tape at page scale, 1 = whole page fits the rail
    let key = null;
    let shownPct = -1;
    let lastTick = 0;
    let labels = []; // [{ width, letters: [{ el, off }] }] measured at the big size

    const measure = () => {
      labels = [...box.querySelectorAll('.rail-label')].map((label) => {
        let off = 0;
        const letters = [...label.children].map((el) => {
          const letter = { el, off };
          off += el.offsetWidth;
          return letter;
        });
        return { width: off, letters };
      });
    };

    const update = () => {
      frame = 0;
      // Queried each frame: sections lazy-load and swap on mode change
      const headings = [...pane.querySelectorAll('.section-heading')];
      const nextKey = headings.map((h) => h.querySelector('h2')?.textContent.trim() ?? '').join('|');
      if (nextKey !== key) {
        key = nextKey;
        setNames(nextKey ? nextKey.split('|') : []); // the names effect re-measures and reschedules
        return;
      }
      if (dirtyRef.current) {
        measure();
        dirtyRef.current = false;
      }
      if (labels.length !== headings.length) return;

      // Ease toward the real scroll so wheel steps glide instead of jump
      const target = pane.scrollTop;
      const isMoving = smooth !== target;
      smooth = reduce.matches || Math.abs(target - smooth) < 0.5 ? target : lerp(smooth, target, 0.2);
      const zoomTo = openRef.current ? 1 : 0;
      zoom = reduce.matches || Math.abs(zoomTo - zoom) < 0.005 ? zoomTo : lerp(zoom, zoomTo, 0.18);
      if (smooth !== target || zoom !== zoomTo) schedule();
      const lag = target - smooth;
      const z = ease(zoom);

      const H = pane.clientHeight;
      const W = box.clientWidth;
      const R = ruler.clientHeight; // the labels column is hidden on narrow panes; the ruler always shows
      const docH = pane.scrollHeight;
      const max = docH - H;
      const paneTop = pane.getBoundingClientRect().top;
      const p = max > 0 ? clamp01(smooth / max) : 0;

      // 0 = heading just below the fold, 1 = heading at 40% of the pane
      const u = headings.map((h) => {
        const y = h.getBoundingClientRect().top - paneTop + lag;
        const v = (1.05 * H - y) / (0.65 * H);
        return reduce.matches ? (v >= 1 ? 1 : -1) : v;
      });
      const landed = u.filter((v) => v >= 1).length;
      const landNext = landed < u.length ? ease(clamp01((u[landed] - LAND) / (1 - LAND))) : 0;

      labels.forEach((label, i) => {
        const v = u[i];
        const n = label.letters.length;
        const row = R - (labels.length - i) * LINE;
        const startA = row - GAP;
        const endA = landed * LINE + BIG + GAP + label.width * TRAVEL;
        const mapY = (max > 0 ? clamp01(sectionTop(headings[i], pane) / max) : 0) * R - (BIG * MAP) / 2;

        label.letters.forEach(({ el, off }, k) => {
          // [x, y, rotation, scale]; flat labels are right-aligned, vertical ones read bottom-up
          const flat = (y, s) => [W - (label.width - off) * s, y, 0, s];
          const vert = (t) => [W - BIG * TRAVEL, lerp(startA, Math.min(startA, endA), t) - off * TRAVEL, -90, TRAVEL];
          const delay = (STAGGER * k) / n;
          let pose;
          let arc = 0;

          if (i < landed) {
            const current = i === landed - 1;
            pose = flat(i * LINE, current ? lerp(1, SMALL, landNext) : SMALL);
          } else if (v <= 0) {
            pose = flat(row, SMALL);
          } else {
            const land = ease(clamp01(((v - LAND) / (1 - LAND)) * (1 + STAGGER) - delay));
            if (land > 0) {
              pose = mix(vert(1), flat(landed * LINE, 1), land);
              arc = land;
            } else {
              const peel = ease(clamp01((v / PEEL) * (1 + STAGGER) - delay));
              pose = mix(flat(row, SMALL), vert(clamp01((v - PEEL) / (LAND - PEEL))), peel);
              arc = peel;
            }
          }

          const opacity = lerp(lerp(0.45, 1, (pose[3] - SMALL) / (1 - SMALL)), 1, z);
          const [x, y, r, s] = mix(pose, flat(mapY, MAP), z);
          const drift = Math.sin(Math.PI * arc) * (12 + 28 * (k / n)) * (1 - z); // letters scatter mid-flight
          el.style.transform = `translate3d(${x - drift}px, ${y}px, 0) rotate(${r}deg) scale(${s})`;
          el.style.opacity = opacity;
        });
      });

      // Ruler: a tape at page scale that zooms out to fit the rail; the tick under the marker always reads the %
      const markerY = p * R;
      const step = lerp(docH, R, z) / 100;
      const tapeTop = markerY - p * 100 * step;
      const speed = Math.min(1, Math.abs(lag) / 300) * (1 - z);
      ticks.forEach(({ el, line }, i) => {
        const y = tapeTop + i * step;
        const near = Math.exp(-(((y - markerY) / 40) ** 2));
        el.style.transform = `translate3d(0, ${y}px, 0)`;
        line.style.transform = `scaleX(${1 + 1.5 * speed * near})`; // ticks swell around the marker while moving
      });
      marker.style.transform = `translate3d(0, ${markerY}px, 0)`;
      view.style.transform = `translate3d(0, ${tapeTop + (smooth / docH) * 100 * step}px, 0)`;
      view.style.height = `${(H / docH) * 100 * step}px`;
      view.style.opacity = z;
      cursor.style.opacity = z;

      // Odometer: each digit column rolls to its digit
      const pct = Math.round(p * 100);
      if (pct !== shownPct) {
        // Ratchet tick per major notch (5%), however it's scrolled, but not when the page only changed height
        const now = performance.now();
        if (isMoving && shownPct >= 0 && Math.floor(pct / 5) !== Math.floor(shownPct / 5) && now - lastTick > 35) {
          lastTick = now;
          play('tick');
        }
        shownPct = pct;
        const digits = String(pct).padStart(3, '0');
        digitCols.forEach((col, c) => {
          col.style.transform = `translateY(${-digits[c]}em)`;
        });
      }
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    scheduleRef.current = schedule;

    const remeasure = () => {
      dirtyRef.current = true;
      schedule();
    };

    // Lazy sections mount without a scroll event
    const observer = new MutationObserver(schedule);
    observer.observe(pane, { childList: true, subtree: true });
    document.fonts?.ready.then(remeasure);
    update();
    pane.addEventListener('scroll', schedule, { passive: true });
    // Labels measure 0 wide while hidden on narrow panes (window resize or ALFRED's dock): re-measure on any size change
    const resizer = new ResizeObserver(remeasure);
    resizer.observe(pane);
    resizer.observe(box);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resizer.disconnect();
      scheduleRef.current = () => {};
      pane.removeEventListener('scroll', schedule);
    };
  }, []);

  useEffect(() => {
    dirtyRef.current = true;
    scheduleRef.current();
  }, [names]);

  const setRailOpen = (next) => {
    openRef.current = next;
    setOpen(next);
    scheduleRef.current();
  };

  const pane = () => document.getElementById(SITE_SCROLL_ID);

  // Ruler y -> the scroll position whose marker sits there
  const scrollAt = (event) => {
    const el = pane();
    const rect = rulerRef.current.getBoundingClientRect();
    return clamp01((event.clientY - rect.top) / rect.height) * (el.scrollHeight - el.clientHeight);
  };

  const onRailMove = (event) => {
    const rect = rulerRef.current.getBoundingClientRect();
    cursorRef.current.style.transform = `translate3d(0, ${event.clientY - rect.top}px, 0)`;
  };

  const onRulerDown = (event) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = true;
    pane().scrollTo({ top: scrollAt(event), behavior: 'smooth' });
  };

  const onRulerMove = (event) => {
    if (dragRef.current && event.buttons) pane().scrollTo({ top: scrollAt(event), behavior: 'instant' });
  };

  const onRulerUp = (event) => {
    dragRef.current = false;
    // Touch has no hover: the zoomed-out ruler lasts as long as the finger is down
    if (event.pointerType !== 'mouse' || !railRef.current.matches(':hover')) setRailOpen(false);
  };

  const onLabelClick = (event) => {
    const label = event.target.closest('.rail-label');
    const el = pane();
    const heading = label && el.querySelectorAll('.section-heading')[label.dataset.index];
    if (heading) el.scrollTo({ top: sectionTop(heading, el), behavior: 'smooth' });
  };

  return (
    <div
      ref={railRef}
      className={`section-rail${open ? ' is-open' : ''}`}
      aria-hidden="true"
      onPointerLeave={() => !dragRef.current && setRailOpen(false)}
      onPointerMove={onRailMove}
    >
      <div className="rail-labels" ref={labelsRef} onClick={onLabelClick}>
        {names.map((name, i) => (
          <span className="rail-label" data-index={i} key={`${i}-${name}`}>
            {[...name].map((ch, k) => (
              <span className="rail-letter" key={k}>{ch === ' ' ? '\u00a0' : ch}</span>
            ))}
          </span>
        ))}
      </div>
      <div
        className="rail-ruler"
        ref={rulerRef}
        onPointerEnter={() => setRailOpen(true)}
        onPointerDown={onRulerDown}
        onPointerMove={onRulerMove}
        onPointerUp={onRulerUp}
        onPointerCancel={onRulerUp}
      >
        <div className="rail-window" ref={windowRef} />
        {TICKS.map((i) => (
          <div className={`rail-tick${i % 5 === 0 ? ' is-major' : ''}`} key={i}>
            <span className="rail-tick-line" />
            {i % 5 === 0 && <span className="rail-tick-num">{i}</span>}
          </div>
        ))}
        <div className="rail-cursor" ref={cursorRef} />
        <div className="rail-marker" ref={markerRef}>
          <span className="rail-pct">
            {[0, 1, 2].map((c) => (
              <span className="rail-digit" key={c}>
                <span className="rail-digit-col">
                  {DIGITS.map((d) => <span key={d}>{d}</span>)}
                </span>
              </span>
            ))}
            %
          </span>
        </div>
      </div>
    </div>
  );
}
