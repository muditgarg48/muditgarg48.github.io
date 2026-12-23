"use client";

import { useEffect, useState } from "react";
import LogoAlfred from "../LogoAlfred/LogoAlfred";
import { LOADER_SCENES } from "../LogoAlfred/scenes";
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

export default LoadingScreen;
