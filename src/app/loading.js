"use client";

// Do not delete: Next.js special file, picked up by name (not imported anywhere).
// Rendered while a route is still on its way. It draws nothing itself: it holds the site's one loading screen
// (LoadingOverlay, in the layout) up until the page arrives, so there's never a blank screen or a second loader.
import { useLoadingHold } from "../components/LoadingScreen/loadingStore";

export default function Loading() {
  useLoadingHold();
  return null;
}
