"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import LogoAlfred from "../LogoAlfred/LogoAlfred";
import { LOST_SCENES } from "../LogoAlfred/scenes";
import { OUTFITS } from "../LogoAlfred/outfits";
import { reducedMotion } from "../../sections/ChatbotSection/ChatWindow/mascot/hooks";
import { found } from "../../utils/achievements";
import { usePageReady } from "../LoadingScreen/loadingStore";
import { play, soundBlocked } from "../../utils/sound";
import "../SectionHeading/SectionHeading.css";
import "./NotFoundScreen.css";

const noSubscribe = () => () => {};
const REDIRECT_S = 10;

// Home after REDIRECT_S seconds, counting down on the page; "Stay here" stops it (a timed move must be stoppable)
const useRedirectHome = () => {
  const router = useRouter();
  const [left, setLeft] = useState(REDIRECT_S);
  const [stayed, setStayed] = useState(false);
  useEffect(() => {
    if (stayed) return undefined;
    if (left === 0) {
      router.replace("/");
      return undefined;
    }
    const id = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [left, stayed, router]);
  return { left, stayed, stay: () => setStayed(true) };
};

// The universes the whole page glitches between (NotFoundScreen.css .universe-<name>); "home" is this site's own
// look, one among the rest. Each can dress ALFRED (outfits.js), or swap him and the logo's name for its own, and
// says it in its own voice: a heading and a line short enough to read in the second or two it lasts.
// lang: the line's language, when it isn't English. The logo's font never changes, so it stays recognisable.
const UNIVERSES = {
  home: { title: "You aren't supposed to be here", line: "This page doesn't exist." },
  terminal: { outfit: OUTFITS.robot, title: "ERROR 404: PAGE NOT FOUND", line: "> press any key to go home_" },
  newspaper: { outfit: OUTFITS.monocle, title: "Page vanishes, experts baffled", line: "Our reporters are on the scene." },
  blueprint: { outfit: OUTFITS.hardhat, title: "Not in the plans", line: "Section 404 was left blank." },
  sketch: { outfit: OUTFITS.beret, title: "Oops, I erased this page", line: "Back to the first draft?" },
  poster: { outfit: OUTFITS.crown, title: "One night only: nothing", line: "Sold out. There's no page." },
  negative: { title: "Still developing…", line: "Nothing on this negative." },
  mirror: { title: "Wrong side of the mirror", line: "Only reflections over here." },
  "upside-down": { title: "Wrong way up", line: "Not down here either." },
  vaporwave: { outfit: OUTFITS.shades, title: "ＬＯＳＴ　ＩＮ　ＴＨＥ　ＶＯＩＤ", line: "ページが見つかりません", lang: "ja" },
  comic: { outfit: OUTFITS.hero, title: "Ka-blam! Page gone!", line: "Meanwhile, back at home…" },
  receipt: { title: "Item not found", line: "Total: 0 pages. Thank you!" },
  chalkboard: { outfit: OUTFITS.graduate, title: "Wrong classroom", line: "Class dismissed. Go home." },
  nineties: { outfit: OUTFITS.cap, title: "Under construction", line: "Sign the guestbook on your way out." },
  noir: { outfit: OUTFITS.fedora, title: "The page was gone", line: "No leads. No witnesses." },
  neon: { outfit: OUTFITS.shades, title: "Open 24/7", line: "Except this page." },
  blur: { title: "Can't quite see it", line: "Maybe it was never here." },
  wireframe: { title: "Not built yet", line: "Just the outline of a page." },
  // another site's cat, not ALFRED
  cat: { name: "Meowdit.", outfit: OUTFITS.cat, title: "Meow 404", line: "The cat knocked this page off the table." },
  // the evil twin: Mudit backwards, and DERFLA
  twin: { name: "Tidum.", outfit: OUTFITS.twin, title: "You found the other site", line: "Turn back. The real Mudit's that way." },
};
const STAY_MS = [1200, 2600]; // time in one universe before the next jump
const GLITCH_MS = 300; // one jump: slices and colour split; the universe swaps a third of the way in

const between = ([min, max]) => min + Math.random() * (max - min);

// Sound on, but arrived without a click (typed or pasted the address): the browser keeps the glitches silent until
// the first tap, so say so; gone on that tap. Not shown under reduced motion, where nothing glitches.
const useSoundHint = () => {
  const [hint, setHint] = useState(false);
  useEffect(() => {
    if (reducedMotion()) return undefined;
    const check = setTimeout(() => setHint(soundBlocked()), 800);
    const hide = () => {
      clearTimeout(check);
      setHint(false);
    };
    window.addEventListener("pointerdown", hide);
    window.addEventListener("keydown", hide);
    return () => {
      clearTimeout(check);
      window.removeEventListener("pointerdown", hide);
      window.removeEventListener("keydown", hide);
    };
  }, []);
  return hint;
};

// Starts at home, then jumps to any other universe at random, never the same one twice in a row
const useMultiverse = () => {
  const [universe, setUniverse] = useState("home");
  const [glitching, setGlitching] = useState(false);
  useEffect(() => {
    if (reducedMotion()) return undefined;
    let id;
    let current = "home";
    const jump = () => {
      const others = Object.keys(UNIVERSES).filter((u) => u !== current);
      current = others[Math.floor(Math.random() * others.length)];
      setGlitching(true);
      play("glitch");
      id = setTimeout(() => {
        setUniverse(current);
        id = setTimeout(() => {
          setGlitching(false);
          id = setTimeout(jump, between(STAY_MS));
        }, (GLITCH_MS * 2) / 3);
      }, GLITCH_MS / 3);
    };
    id = setTimeout(jump, between(STAY_MS));
    return () => clearTimeout(id);
  }, []);
  return { universe, glitching };
};

// The 404 (design.md §19): the whole page keeps glitching into other universes and ALFRED panics.
// The text is a section heading like every other (path label + heading), in plain words for both modes;
// the path is the one the visitor actually typed.
const NotFoundScreen = () => {
  usePageReady();
  // Read in the browser: on the static export every unknown URL is served the same 404.html
  const path = useSyncExternalStore(noSubscribe, () => window.location.pathname, () => "/")
    .split("/").filter(Boolean);
  const { left, stayed, stay } = useRedirectHome();
  const { universe, glitching } = useMultiverse();
  const soundHint = useSoundHint();
  const { name, outfit, title, line, lang } = UNIVERSES[universe];
  useEffect(() => found("universes", universe, Object.keys(UNIVERSES).length), [universe]);

  return (
    <main className={`not-found universe-${universe}${glitching ? " is-glitch" : ""}`}>
      <LogoAlfred scenes={LOST_SCENES} panic name={name} outfit={outfit} />
      <div className="section-heading">
        <span className="section-path" aria-hidden="true">
          404 · ~/mudit{path.slice(0, -1).map((p) => `/${p}`)}
          {path.length > 0 && <span className="section-path-leaf">/{path.at(-1)}</span>}
        </span>
        <h1 id="heading">{title}</h1>
      </div>
      <p className="not-found-text" lang={lang}>{line}</p>
      <Link href="/" className="not-found-home">
        <span aria-hidden="true">←</span> Back home
      </Link>
      {!stayed && (
        <p className="not-found-redirect">
          Taking you there in <span className="not-found-count">{left}s</span> ·{" "}
          <button type="button" onClick={stay}>Stay here</button>
        </p>
      )}
      {soundHint && <p className="not-found-redirect">Tap anywhere for sound</p>}
    </main>
  );
};

export default NotFoundScreen;
