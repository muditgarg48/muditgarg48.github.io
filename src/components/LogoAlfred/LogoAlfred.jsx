"use client";

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { PART, COLS, ROWS, LEGS, draw } from '../../sections/ChatbotSection/ChatWindow/mascot/sprites';
import { TICK_MS, BLINKS, lookOf } from '../../sections/ChatbotSection/ChatWindow/mascot/actions';
import { composeLayers } from '../../sections/ChatbotSection/ChatWindow/mascot/compose';
import { useTicker, useFlicker, useSay, reducedMotion } from '../../sections/ChatbotSection/ChatWindow/mascot/hooks';
import { OUTFIT_PART } from './outfits';
import '../../sections/ChatbotSection/ChatWindow/mascot/mascot.css';
import '../WebsiteLogo/WebsiteLogo.css';
import './LogoAlfred.css';

// The "Mudit." logo, large, with ALFRED acting out little skits with its letters (scenes.js, design.md §19).
// Same butler as the chat (mascot/): same sprites, actions and palette, but played from a script instead of a brain.
//   scenes   the skits (scenes.js)
//   panic    he's flushed red, trembling, with a "!" over his head (and jumps whenever a parent has .is-glitch)
//   name     the logo's text (another universe's name, on the 404); its first letter and last are in accent
//   outfit   what he wears there (outfits.js), or another mascot altogether

const SPEED = 32; // walking pace, in his own pixels a second
const RUN = 3; // fast: true runs at three times that
const HOP_MS = 420;
const DOT_TOP = 0.2; // the dot's top, in em above the baseline; squashed, it's 40% of that
const pickScene = (scenes, previous) => {
  const pool = scenes.length > 1 ? scenes.filter((s) => s !== previous) : scenes;
  return pool[Math.floor(Math.random() * pool.length)];
};

const LogoAlfred = ({ scenes, panic = false, name = 'Mudit.', outfit = null }) => {
  const stageRef = useRef(null);
  const logoRef = useRef(null);
  const baseRef = useRef(null);
  const letterRefs = useRef([]);
  const chars = [...name];

  const [geo, setGeo] = useState(null);
  const geoRef = useRef(null); // the script reads this, so a re-measure (a new name) doesn't restart the skit
  const [letters, setLetters] = useState({});
  const [move, setMove] = useState({ x: 0, y: 0, ms: 0, hop: false, n: 0 });
  const [pose, setPose] = useState({ action: 'stand', bulb: false, n: 0 });
  const [facing, setFacing] = useState(-1);
  const [said, say] = useSay();

  // Where the letters and the baseline are, in px from the stage's left and bottom.
  // Re-measured on resize, when the logo font arrives (it changes the letters' widths) and when the name changes.
  useLayoutEffect(() => {
    const measure = () => {
      if (!stageRef.current) return; // the font can finish loading after he's gone (the 404's redirect)
      const stage = stageRef.current.getBoundingClientRect();
      const font = parseFloat(getComputedStyle(logoRef.current).fontSize);
      const boxes = letterRefs.current.slice(0, [...name].length).map((el) => el.getBoundingClientRect());
      const baseline = baseRef.current.getBoundingClientRect().bottom;
      setGeo(geoRef.current = {
        px: Math.max(2, Math.round(font / 20)), // whole screen px per sprite pixel, so his pixels stay crisp
        floor: stage.bottom - baseline,
        dotBase: baseline - boxes.at(-1).top, // the dot squashes down onto the baseline
        centres: boxes.map((b) => b.left - stage.left + b.width / 2),
        first: boxes[0].left - stage.left,
        last: boxes.at(-1).right - stage.left,
        dot: font * DOT_TOP,
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stageRef.current);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [name]);

  // The script
  const ready = geo !== null;
  useEffect(() => {
    if (!ready) return undefined;
    const spot = (to) => {
      const g = geoRef.current;
      const w = COLS * g.px;
      return to === 'before' ? g.first - w * 1.15 : to === 'after' ? g.last + w * 0.35 : g.centres[to] - w / 2;
    };

    if (reducedMotion()) {
      // The state still shows, without the skit
      const id = setTimeout(() => {
        setMove((m) => ({ ...m, x: spot('after'), y: 0, ms: 0 }));
        setLetters(scenes[0].still ?? {});
      }, 0);
      return () => clearTimeout(id);
    }

    let alive = true;
    let x = null;
    const timers = new Set();
    const sleep = (ms) => new Promise((resolve) => {
      const id = setTimeout(() => {
        timers.delete(id);
        resolve();
      }, ms);
      timers.add(id);
    });

    const go = async (to, { hop = false, top = false, fast = false } = {}) => {
      const g = geoRef.current;
      const target = spot(to);
      const y = top ? g.dot * 0.4 : 0;
      if (x === null) x = target; // first frame: already there
      const ms = hop ? HOP_MS : (Math.abs(target - x) / (SPEED * (fast ? RUN : 1) * g.px)) * 1000;
      if (Math.abs(target - x) > 1) setFacing(target > x ? 1 : -1);
      x = target;
      setMove((m) => ({ x: target, y, ms, hop, n: m.n + 1 }));
      if (ms < 30) return;
      setPose((p) => ({ action: hop ? 'hop' : 'walk', bulb: false, n: p.n + 1 }));
      await sleep(ms);
    };

    (async () => {
      let scene;
      while (alive) {
        scene = pickScene(scenes, scene);
        await go(scene.start);
        setLetters(scene.letters ?? {});
        for (const step of scene.steps) {
          if (!alive) return;
          if (step.leave) setLetters((l) => ({ ...l, ...step.leave }));
          if (step.to !== undefined) await go(step.to, step);
          if (step.set) setLetters((l) => ({ ...l, ...step.set }));
          setPose((p) => ({ action: step.do ?? 'stand', bulb: !!step.bulb, n: p.n + 1 }));
          if (step.say) say(step.say);
          await sleep(step.ms ?? 0);
        }
      }
    })();

    return () => {
      alive = false;
      timers.forEach(clearTimeout);
    };
  }, [ready, scenes, say]);

  const { action } = pose;
  const walking = action === 'walk';
  const tick = useTicker(action in TICK_MS, TICK_MS[action] ?? 1000, pose.n);
  const stride = useTicker(walking, 150, move.n) % 2;
  const blink = useFlicker(BLINKS.has(action), 2500, 5500, 140);
  const look = lookOf(action, { facing, blink, glance: false, tick, hasText: false, atDesk: false });

  const layers = composeLayers({
    eyes: look.eyes,
    legs: action === 'hop' ? LEGS.together : walking ? (stride ? LEGS.together : LEGS.spread) : LEGS.stand,
    hatLift: look.hatLift,
    headphones: look.headphones,
    cup: look.cup,
    binoculars: look.binoculars,
    bulb: pose.bulb,
  });
  // The outfit: its hat in place of his (composeLayers puts the hat first), the rest over him
  if (outfit?.hat) layers[0] = { ...layers[0], rows: outfit.hat };
  if (outfit?.layers) layers.push(...outfit.layers);
  const d = draw(layers);
  const up = (walking && stride) || look.bob;

  return (
    <div className="logo-alfred" ref={stageRef}>
      <div className="website_logo" ref={logoRef} role="img" aria-label={name}>
        {chars.map((ch, i) => (
          <span
            key={i}
            ref={(el) => { letterRefs.current[i] = el; }}
            className={`logo-letter is-${letters[i] ?? 'on'}${i === 0 || i === chars.length - 1 ? ' highlight_text' : ''}${ch === '.' ? ' logo-dot' : ''}`}
            style={ch === '.' && geo ? { transformOrigin: `50% ${geo.dotBase}px` } : undefined}
            aria-hidden="true"
          >
            {ch}
          </span>
        ))}
        <span className="logo-baseline" ref={baseRef} aria-hidden="true" />
      </div>

      {geo && (
        <div
          className={`alfred-sprite logo-alfred-sprite is-${action}${up ? ' is-up' : ''}${move.hop ? ' is-hop' : ''}${panic ? ' is-panic' : ''}`}
          style={{
            '--px': geo.px,
            '--dur': `${move.ms}ms`,
            left: move.x,
            bottom: geo.floor + move.y,
          }}
          aria-hidden="true"
        >
          {panic && <span className="logo-alfred-alarm">!</span>}
          {look.notes && (
            <>
              <span className="alfred-sprite-note">♪</span>
              <span className="alfred-sprite-note is-second">♫</span>
            </>
          )}
          {said && <span key={said.n} className="alfred-sprite-say">{said.text}</span>}
          <svg key={move.hop ? move.n : 'still'} width={COLS * geo.px} height={ROWS * geo.px} viewBox={`0 0 ${COLS} ${ROWS}`} shapeRendering="crispEdges">
            {Object.entries(d).map(([ch, path]) => <path key={ch} className={`px-${PART[ch] ?? OUTFIT_PART[ch]}`} d={path} />)}
          </svg>
        </div>
      )}
    </div>
  );
};

export default LogoAlfred;
