"use client";

import { useEffect } from 'react';

// Feeds the pointer position to the backdrop spotlight (body::after in globals.css)
export default function BackdropCursor() {
  useEffect(() => {
    const root = document.documentElement;
    let frame = 0;
    let x = -9999;
    let y = -9999;

    const paint = () => {
      frame = 0;
      root.style.setProperty('--cursor-x', `${x}px`);
      root.style.setProperty('--cursor-y', `${y}px`);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const onMove = (event) => {
      if (event.pointerType === 'touch') return;
      x = event.clientX;
      y = event.clientY;
      schedule();
    };
    // Pointer left the window: park the spotlight off-screen
    const onLeave = (event) => {
      if (event.relatedTarget) return;
      x = -9999;
      y = -9999;
      schedule();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerout', onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerout', onLeave);
    };
  }, []);

  return null;
}
