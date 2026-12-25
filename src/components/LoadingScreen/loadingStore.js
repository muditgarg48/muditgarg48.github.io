"use client";

import { useEffect } from "react";

// Whether the site is loading, for the one loading screen (LoadingOverlay, in the root layout). It's loading while
// any hold is open or a navigation is under way. Nothing else shows a loading screen of its own.

let holds = 1; // the first load: open until the page has hydrated (LoadingOverlay releases it)
let bootReleased = false;
let navigating = false;
let navigationTimer = 0;
const listeners = new Set();

const emit = () => listeners.forEach((listener) => listener());

export const isLoading = () => holds > 0 || navigating;

export const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

// Open a hold; the returned function closes it (once)
export const hold = () => {
  holds += 1;
  emit();
  let open = true;
  return () => {
    if (!open) return;
    open = false;
    holds -= 1;
    emit();
  };
};

export const releaseBoot = () => {
  if (bootReleased) return;
  bootReleased = true;
  holds -= 1;
  emit();
};

// Every page calls this: the first load is done once the page itself has hydrated. Only the page can tell: it lands
// after the layout (streamed, or its code still on the way), so the overlay alone would let go too early.
export const usePageReady = () => useEffect(releaseBoot, []);

export const setNavigating = (value) => {
  clearTimeout(navigationTimer);
  // a navigation that never lands (blocked, failed) doesn't keep the screen up forever
  if (value) navigationTimer = setTimeout(() => setNavigating(false), 15000);
  if (navigating === value) return;
  navigating = value;
  emit();
};

// For anything that loads: the loading screen stays up while `active` is true
export const useLoadingHold = (active = true) => {
  useEffect(() => (active ? hold() : undefined), [active]);
};
