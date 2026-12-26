"use client";

import { useEffect, useRef } from 'react';
import { SITE_SCROLL_ID } from '../../hooks/sitePane';
import { FIGURES } from './figures';
import './BackdropFigures.css';

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const ease = (t) => t * t * (3 - 2 * t);

// SVG path for the lines, each drawn up to its share of `drawn` (0-1), one starting after another
function toPath(lines, drawn, project) {
  let d = '';
  lines.forEach((line, i) => {
    const end = clamp01(drawn * 1.6 - (0.6 * i) / lines.length) * (line.length - 1);
    if (!end) return;
    const points = line.slice(0, Math.floor(end) + 1);
    const next = line[points.length];
    if (next) {
      const last = points[points.length - 1];
      points.push(last.map((v, axis) => v + (next[axis] - v) * (end % 1)));
    }
    d += `M${points.map(project).join('L')}`;
  });
  return d;
}

// Line drawings behind the home page: the scroll draws each section's figure, turns it, and rubs it out (design.md §5).
// counts: section id -> how many things are in it
export default function BackdropFigures({ counts }) {
  const pathRef = useRef(null);

  useEffect(() => {
    // Held here: React empties the ref while the page is suspended, and frames still run then
    const path = pathRef.current;
    const pane = document.getElementById(SITE_SCROLL_ID);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let smooth = pane.scrollTop;
    let shown = '';

    const update = () => {
      frame = 0;
      // Ease toward the real scroll so wheel steps glide instead of jump
      const target = pane.scrollTop;
      smooth = reduce.matches || Math.abs(target - smooth) < 0.5 ? target : smooth + (target - smooth) * 0.14;
      if (smooth !== target) schedule();

      const W = pane.clientWidth;
      const H = pane.clientHeight;
      const size = Math.min(H * 0.44, W * 0.48);
      const paneTop = pane.getBoundingClientRect().top;
      let d = '';

      Object.entries(FIGURES).forEach(([id, { draw, side, pitch, yaw, spin }]) => {
        // Looked up each frame: sections lazy-load and swap on mode change
        const rect = document.getElementById(id)?.getBoundingClientRect();
        if (!rect) return;
        const top = rect.top - paneTop + target - smooth;
        const bottom = top + rect.height;
        let p = clamp01((H - top) / (H + rect.height));
        let drawn = ease(clamp01(Math.min((0.9 * H - top) / (0.65 * H), (bottom - 0.2 * H) / (0.6 * H))));
        if (reduce.matches) {
          p = 0.5;
          drawn = top < H / 2 && bottom >= H / 2 ? 1 : 0;
        }
        if (!drawn) return;

        const turn = yaw + spin * p;
        const [sinT, cosT, sinP, cosP] = [Math.sin(turn), Math.cos(turn), Math.sin(pitch), Math.cos(pitch)];
        const cx = W * side;
        const cy = H * (0.54 + (0.5 - p) * 0.3);
        d += toPath(draw(p, counts[id]), drawn, ([x, y, z]) => {
          const px = x * cosT - y * sinT;
          const py = (x * sinT + y * cosT) * cosP + z * sinP;
          return `${(cx + px * size).toFixed(1)} ${(cy - py * size).toFixed(1)}`;
        });
      });

      if (d !== shown) path.setAttribute('d', d);
      shown = d;
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    pane.addEventListener('scroll', schedule, { passive: true });
    reduce.addEventListener('change', schedule);
    // Lazy sections and mode switches mount without a scroll event
    const observer = new MutationObserver(schedule);
    observer.observe(pane, { childList: true, subtree: true });
    const resizer = new ResizeObserver(schedule);
    resizer.observe(pane);
    return () => {
      cancelAnimationFrame(frame);
      pane.removeEventListener('scroll', schedule);
      reduce.removeEventListener('change', schedule);
      observer.disconnect();
      resizer.disconnect();
    };
  }, [counts]);

  return (
    <svg className="backdrop-figures" aria-hidden="true">
      <path ref={pathRef} />
    </svg>
  );
}
