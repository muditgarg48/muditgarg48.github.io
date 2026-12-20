"use client";

import { useEffect, useState } from 'react';
import { SITE_SCROLL_ID } from '../../hooks/sitePane';
import './StatusLine.css';

// Cursor position in page coordinates, bottom-left of the site pane (design.md §7)
export default function StatusLine() {
  const [coords, setCoords] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const pane = document.getElementById(SITE_SCROLL_ID);
    if (!pane) return undefined;

    let frame = 0;
    let clientX = 0;
    let clientY = 0;

    const update = () => {
      frame = 0;
      const rect = pane.getBoundingClientRect();
      setCoords({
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
      <span>{coords.x}</span>
      <span>{coords.y.toLocaleString('en')}</span>
    </div>
  );
}
