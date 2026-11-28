"use client";

import { useEffect, useState } from 'react';
import { SITE_SCROLL_ID } from '../../hooks/sitePane';
import './StatusLine.css';

const ROOT_PATH = '~/mudit';

// Live readout of where the visitor is on the "filesystem" (design.md §7)
export default function StatusLine() {
  const [status, setStatus] = useState({ path: ROOT_PATH, pct: 0, x: 0, y: 0 });

  useEffect(() => {
    const pane = document.getElementById(SITE_SCROLL_ID);
    if (!pane) return undefined;

    let frame = 0;
    let clientX = 0;
    let clientY = 0;

    const update = () => {
      frame = 0;
      const rect = pane.getBoundingClientRect();
      const line = rect.top + pane.clientHeight * 0.4;

      // Headings are queried each frame: sections lazy-load and swap on mode change
      let path = ROOT_PATH;
      for (const heading of pane.querySelectorAll('.section-heading')) {
        if (heading.getBoundingClientRect().top > line) break;
        path = heading.dataset.path;
      }

      const max = pane.scrollHeight - pane.clientHeight;
      setStatus({
        path,
        pct: max > 0 ? Math.round((pane.scrollTop / max) * 100) : 0,
        x: Math.max(0, Math.round(clientX - rect.left)),
        y: Math.max(0, Math.round(clientY - rect.top + pane.scrollTop)),
      });
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    const onPointerMove = (event) => {
      clientX = event.clientX;
      clientY = event.clientY;
      schedule();
    };

    update();
    pane.addEventListener('scroll', schedule, { passive: true });
    pane.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      pane.removeEventListener('scroll', schedule);
      pane.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return (
    <div className="status-line" aria-hidden="true">
      <span className="status-dot" />
      <span className="status-path">{status.path}</span>
      <span className="status-coords">
        x {status.x} y {status.y.toLocaleString('en')}
      </span>
      <span className="status-pct">{status.pct}%</span>
    </div>
  );
}
