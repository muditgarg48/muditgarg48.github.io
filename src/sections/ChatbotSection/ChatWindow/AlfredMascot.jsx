import { useCallback, useEffect, useRef, useState, memo } from 'react';
import { PART, PX, COLS, ROWS, LEGS, draw } from './mascot/sprites';
import { SPOTS, TICK_MS, BLINKS, GLANCES, WAKE_LINES, SHENANIGANS, lookOf } from './mascot/actions';
import { composeLayers } from './mascot/compose';
import { useBrain } from './mascot/useBrain';
import { useWalker, useTicker, useFlicker, useCheer, useWarp, useLaptop, useTenths, useSay } from './mascot/hooks';
import { found, bump } from '../../../utils/achievements';
import { play } from '../../../utils/sound';
import './mascot/mascot.css';

// ALFRED's butler, walking the composer's top rule (design.md §17).
//   mascot/sprites.js  the pixel art
//   mascot/actions.js  what each action looks like, the idle pool, timings
//   mascot/useBrain.js the rules: where he is and what he does, from the chat's state
//   mascot/hooks.js    walking, beats, blinks, the warp, laptop
//   mascot/compose.js  one frame, as layers
//
// 5.0 → 4.9 → … → 0 over his head before he dozes; the 0 fades out (CSS)
const Countdown = ({ at }) => {
  const left = useTenths(at);
  return <span className={`alfred-sprite-count${left === 0 ? ' is-done' : ''}`}>{left === 0 ? '0' : left.toFixed(1)}</span>;
};

// state: sleeping · offline · thinking · ready (input focused, empty) · typing (focused, text) · sorry · idle
// activity: changes on every keystroke, so typing keeps him awake
const AlfredMascot = ({ state, activity }) => {
  const under = state === 'sleeping' || state === 'offline'; // server down: sunk under the rule, warp-pipe style
  const [poke, setPoke] = useState(0); // a click, or popping up: a hat tip
  const [said, say] = useSay(); // a line beside him: hello, or back from a doze

  const walker = useWalker(SPOTS.start);
  const { trackRef, spriteRef, x, dur, walking, step, facing } = walker;
  const { cheer, bulb } = useCheer(state);

  const onRisen = useCallback(() => {
    setPoke((p) => p + 1);
    say('hello!');
  }, [say]);
  useWarp(under, onRisen);

  const { action, atDesk, dozeAt } = useBrain({ state, cheer, activity, poke, walker });

  // Woken from a doze (a keystroke, a click, anything): he says so
  const lastAction = useRef(action);
  useEffect(() => {
    const woke = lastAction.current === 'doze' && action !== 'asleep';
    lastAction.current = action;
    if (!woke) return undefined;
    play('wake');
    const id = setTimeout(() => say(WAKE_LINES[Math.floor(Math.random() * WAKE_LINES.length)]), 0);
    return () => clearTimeout(id);
  }, [action, say]);

  useEffect(() => {
    if (cheer) play('cheer');
  }, [cheer]);

  useEffect(() => {
    if (SHENANIGANS.includes(action)) found('shenanigans', action);
    if (action === 'doze') found('doze', 'nap');
  }, [action]);

  const tick = useTicker(action in TICK_MS, TICK_MS[action] ?? 1000, `${action}:${poke}`);
  const blink = useFlicker(BLINKS.has(action), 2500, 5500, 140);
  const glance = useFlicker(GLANCES.has(action), 1800, 4000, 800);
  const look = lookOf(action, { facing, blink, glance, tick, hasText: state === 'typing', atDesk });
  const laptop = useLaptop(look.laptop, look.typing);

  const d = draw(composeLayers({
    eyes: look.eyes,
    legs: walking ? (step ? LEGS.together : LEGS.spread) : LEGS.stand,
    hatLift: look.hatLift,
    laptop: laptop.stage,
    typed: laptop.typed,
    headphones: look.headphones,
    cup: look.cup,
    binoculars: look.binoculars,
    bulb,
  }));

  const up = (walking && step) || look.bob;

  return (
    <div className="alfred-mascot" ref={trackRef} aria-hidden="true">
      <div
        ref={spriteRef}
        className={`alfred-sprite is-${action}${up ? ' is-up' : ''}${under ? ' is-under' : ''}`}
        style={{ '--x': x, '--dur': `${dur}s` }}
        // A click is only a greeting: keep focus where it was (the input, usually), or he'd leave his desk
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => {
          if (under) return;
          if (action !== 'doze') play('chirp'); // a doze plays the wake sound instead
          setPoke((p) => p + 1);
          bump('pokes');
        }}
      >
        {look.zzz && <span className="alfred-sprite-z">z</span>}
        {look.notes && (
          <>
            <span className="alfred-sprite-note">♪</span>
            <span className="alfred-sprite-note is-second">♫</span>
          </>
        )}
        {said && (
          // On the left half he speaks to his right (above the laptop), so the line never runs off the dock
          <span key={said.n} className={`alfred-sprite-say${x < 0.5 ? ' is-right' : ''}`}>{said.text}</span>
        )}
        {dozeAt > 0 && <Countdown key={dozeAt} at={dozeAt} />}
        <div className="alfred-warp">
          <svg width={COLS * PX} height={ROWS * PX} viewBox={`0 0 ${COLS} ${ROWS}`} shapeRendering="crispEdges">
            {Object.entries(d).map(([ch, path]) => <path key={ch} className={`px-${PART[ch]}`} d={path} />)}
          </svg>
        </div>
      </div>
    </div>
  );
};

export default memo(AlfredMascot);
