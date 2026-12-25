"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import LogoAlfred from "../LogoAlfred/LogoAlfred";
import { LOADER_SCENES } from "../LogoAlfred/scenes";
import { isLoading, releaseBoot, setNavigating, subscribe } from "./loadingStore";
import "./LoadingScreen.css";

// Real time since this screen appeared, not made-up progress messages (design.md §1: real data, never fake)
const Elapsed = () => {
  const [secs, setSecs] = useState(0);
  useEffect(() => {
    const start = Date.now();
    const id = setInterval(() => setSecs((Date.now() - start) / 1000), 100);
    return () => clearInterval(id);
  }, []);
  return <span className="loading-elapsed">{secs.toFixed(1)}s</span>;
};

const LoadingScreen = () => (
  <div id="loading-screen" role="status" aria-label="Loading">
    <div className="blueprint-grid loading-pulse" aria-hidden="true" />
    <div className="blueprint-grid loading-pulse loading-pulse-late" aria-hidden="true" />
    <LogoAlfred scenes={LOADER_SCENES} />
    <p className="loading-meta" aria-hidden="true">
      loading <span className="loading-path">~/mudit</span> · <Elapsed />
    </p>
  </div>
);

// The fade out's length, as in LoadingScreen.css (.loading-overlay)
const FADE_OUT_MS = 400;

// "/blogs/" and "/blogs" are the same page
const pathOf = (url) => url.pathname.replace(/\/$/, "") || "/";

/*
 * The site's one loading screen (design.md §1), mounted once in the root layout so it never remounts between pages:
 * up on the first load until the page has hydrated, from the click on any link to another page until it lands, and
 * while anything holds it (useLoadingHold: the blog wall fetching its posts, a route still on its way). It fades in
 * and out (a transition, so a fade reverses smoothly if loading resumes halfway); the screen inside is mounted only
 * while it shows, so its timer and ALFRED start fresh each time and nothing runs while it's hidden.
 */
export const LoadingOverlay = () => {
  const loading = useSyncExternalStore(subscribe, isLoading, () => true);
  const [screenMounted, setScreenMounted] = useState(true);
  const pathname = usePathname();

  // Mount the screen again as soon as loading starts (adjusting state during render, React's pattern for this)
  if (loading && !screenMounted) setScreenMounted(true);

  // Let the screen inside go once the fade out is over. A timer, not transitionend: when a heavy page blocks the main
  // thread the browser can skip the fade entirely, and then no transitionend ever comes.
  useEffect(() => {
    if (loading) return undefined;
    const timer = setTimeout(() => setScreenMounted(false), FADE_OUT_MS + 100);
    return () => clearTimeout(timer);
  }, [loading]);

  // The first load ends when the page calls usePageReady; this lets go anyway if a page never does
  useEffect(() => {
    const timer = setTimeout(releaseBoot, 10000);
    return () => clearTimeout(timer);
  }, []);

  // A navigation has landed once the path changes
  useEffect(() => setNavigating(false), [pathname]);

  // Any click on a link to another page of the site starts a navigation; so do back and forward
  useEffect(() => {
    const onClick = (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest?.("a[href]");
      if (!link || (link.target && link.target !== "_self") || link.hasAttribute("download")) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      // the same page (a #section on it): nothing to load
      if (pathOf(url) === pathOf(window.location) && url.search === window.location.search) return;
      setNavigating(true);
    };
    let lastPath = pathOf(window.location);
    const onPopState = () => {
      if (pathOf(window.location) !== lastPath) setNavigating(true);
      lastPath = pathOf(window.location);
    };
    document.addEventListener("click", onClick);
    window.addEventListener("popstate", onPopState);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("popstate", onPopState);
    };
  }, []);

  return (
    <div className={`loading-overlay${loading ? " is-visible" : ""}`} aria-hidden={!loading}>
      {screenMounted && <LoadingScreen />}
    </div>
  );
};

export default LoadingScreen;
