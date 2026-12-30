import { memo, useEffect, useRef, useState } from 'react';
import { PART, PX, COLS, ROWS, EYES, LEGS, both, draw, laptopRows } from '../../sections/ChatbotSection/ChatWindow/mascot/sprites';
import { TICK_MS, TIMING, lookOf } from '../../sections/ChatbotSection/ChatWindow/mascot/actions';
import { composeLayers } from '../../sections/ChatbotSection/ChatWindow/mascot/compose';
import { useTicker, useFlicker, useLaptop, reducedMotion } from '../../sections/ChatbotSection/ChatWindow/mascot/hooks';
import { useBotStatus } from '../../hooks/useBotStatus';
import { ALFRED_SAYS, GET_UP_MS, SAY_MS } from '../../utils/alfredSays';
import '../../sections/ChatbotSection/ChatWindow/mascot/mascot.css';
import './FloatingButton.css';

// His front door at the screen edge: the chat panel, which slides in from there, is his home.
// 8 × 16 pixels: from the right, a doorway (lit while he's awake) under a lintel with its left jamb (the screen edge is
// the other jamb), then 3 columns of wall, where the door lies when it's wide open
const DOOR_COLS = 5; // jamb + doorway
const WALL_COLS = 3;
const DOOR_W = WALL_COLS + DOOR_COLS;
const DOOR_ROWS = 16;
// The door's face, w columns wide: two panels and the knob
const leafRows = (w) => {
  const rail = 'l'.repeat(w);
  const panel = Array(5).fill(`l${'p'.repeat(w - 2)}l`);
  return [rail, ...panel, rail, `k${'l'.repeat(w - 1)}`, rail, ...panel, rail];
};
// Over the doorway the door looks narrower the further it's swung out towards us; wide open, it's back on the wall
const LEAF = { shut: 4, ajar: 3 };
const doorway = (lit, wideOpen) => [
  `${'.'.repeat(WALL_COLS)}fffff`,
  ...leafRows(WALL_COLS).map((row) => `${wideOpen ? row : '...'}f${(lit ? 'w' : 'i').repeat(DOOR_COLS - 1)}`),
];
// Exported for the receipt easter egg, where the same door stands on his floor
export const DOOR_PART = { f: 'frame', i: 'inside', l: 'leaf', p: 'panel', k: 'knob', w: 'light' };
// While the chat is open he's home: door wide open, lights on
export const HOME_DOOR = doorway(true, true);

// Where he stands: [px from the screen edge to his left side, lean (deg, pivoting on his feet)]. Leaning, he hides
// behind the half-open door, which covers the doorway's right 9px, and leans out round its free edge
const HIDING = [9, 18]; // a bad hider: never quite straightens up, so his hat and a corner of his head stay out
const POSES = {
  hide: HIDING,
  peek: [12, 25], // one eye round the door
  sleep: HIDING, // server down: dozing where he hides, his laptop left open on the doorstep
  wake: HIDING, // server up: he shuts the laptop...
  stow: HIDING, // ...and it slides away down
  in: [DOOR_COLS * PX, 0], // standing in the doorway, door wide open
  home: [DOOR_COLS * PX, 0], // ...and inside, door shut
};
// Anything else is one of the chat butler's actions (actions.js), done out in front of the door; the mug held over the doorway
const OUT_X = 48;
const LAPTOP = { sleep: 3, wake: 1, stow: 1 }; // its stage (sprites.js laptopRows) in each; gone otherwise
const BUSY = new Set(['wake', 'stow', 'in', 'home']); // set pieces a hover doesn't interrupt

// Server up after a doze: shut the laptop, stow it, then out for a hat tip and a hello
const GET_UP = [['wake', GET_UP_MS / 2], ['stow', GET_UP_MS / 2]];
const WAKE_UP = [...GET_UP, ['greet', TIMING.hello]];
// Something to say (alfredSays): out in front of the door, hat tipped, for as long as his speech bubble's up
const SPEAK = [['greet', SAY_MS]];
// Back from the chat (the ribbon remounts as it closes): the door opens and there he is
const COME_OUT = [['home', 250], ['in', 400]];
// Off to the chat: into the doorway, door shut; the panel opens after (GO_HOME_MS)
const GO_HOME = [['in', 350], ['home', 60000]];
const GO_HOME_MS = 700;

// Idle routines, [action, ms] steps; he goes back into hiding after each
const ROUTINES = [
  [['peek', 1400]],
  [['peek', 300]],
  [['peek', 900], ['look', 3200]],
  [['peek', 700], ['headphones', 8000]],
  [['peek', 700], ['tea', 7000]],
  [['peek', 700], ['spy', 7000]],
];

// Layers of pixel rows (sprites.js draw) as an svg, w × h of his pixels; props may draw outside it
const PixelArt = ({ w, h, layers, part = PART, className, style }) => (
  <svg aria-hidden="true" className={className} style={style} width={w * PX} height={h * PX} viewBox={`0 0 ${w} ${h}`} overflow="visible" shapeRendering="crispEdges">
    {Object.entries(draw(layers)).map(([ch, path]) => <path key={ch} className={`px-${part[ch]}`} d={path} />)}
  </svg>
);

// ALFRED's butler, hiding badly behind his front door; asleep while the server is (useBotStatus)
const PeekingButler = ({ status, hover, leaving }) => {
  const awake = status === 'online';
  const [routineAction, setRoutineAction] = useState('hide');
  const [speaking, setSpeaking] = useState(0); // counts the lines, so a second one starts him over; 0: nothing to say
  const slept = useRef(false);
  const spoke = useRef(false);

  useEffect(() => {
    const speak = () => setSpeaking((n) => n + 1);
    window.addEventListener(ALFRED_SAYS, speak);
    return () => window.removeEventListener(ALFRED_SAYS, speak);
  }, []);

  useEffect(() => {
    if (!awake && !speaking) {
      slept.current = true;
      return undefined;
    }
    let id;
    const idle = () => {
      setRoutineAction('hide');
      if (reducedMotion()) return; // stays hiding (badly); hover still brings him out
      id = setTimeout(() => run(ROUTINES[Math.floor(Math.random() * ROUTINES.length)]), 3000 + Math.random() * 5000);
    };
    const run = ([[next, ms], ...rest], then = idle) => {
      setRoutineAction(next);
      id = setTimeout(() => (rest.length ? run(rest, then) : then()), ms);
    };
    if (leaving) {
      run(GO_HOME);
    } else if (speaking) {
      // Then back behind the door, or back to sleep if his server's still down
      run(awake ? SPEAK : [...GET_UP, ...SPEAK], () => {
        spoke.current = awake;
        setSpeaking(0);
      });
    } else if (spoke.current) {
      spoke.current = false;
      idle();
    } else if (slept.current) {
      slept.current = false;
      run(WAKE_UP);
    } else if (reducedMotion()) {
      idle();
    } else {
      run(COME_OUT);
    }
    return () => clearTimeout(id);
  }, [awake, leaving, speaking]);

  // Asleep, he sleeps through a hover; and a hover doesn't cut a set piece short
  const up = awake || speaking > 0;
  const action = !up ? 'sleep'
    : hover && !leaving && !BUSY.has(routineAction) ? 'greet'
    : routineAction;
  const tick = useTicker(action in TICK_MS, TICK_MS[action] ?? 1000, action);
  const blink = useFlicker(action !== 'hide', 2000, 4500, 140);
  const look = lookOf(action, { facing: -1, blink, glance: false, tick, hasText: false, atDesk: false });
  const laptop = useLaptop(LAPTOP[action] ?? 0, false);
  const [x, tilt] = POSES[action] ?? [OUT_X, 0];
  const leaf = action === 'home' ? LEAF.shut : tilt ? LEAF.ajar : 0; // over the doorway; 0: wide open, on the wall
  const saysHello = action === 'greet' && !hover && !speaking; // only the wake-up greet; a hover is just a hat tip

  return (
    <>
    {look.notes && (
      <span className="alfred-pet-notes" aria-hidden="true">
        <span className="alfred-pet-note">♪</span>
        <span className="alfred-pet-note is-second">♫</span>
      </span>
    )}
    {action === 'sleep' && <span className="alfred-pet-z" aria-hidden="true">z</span>}
    {saysHello && <span className="alfred-pet-say" aria-hidden="true">hello!</span>}
    <span className="alfred-pet" aria-hidden="true">
      {/* Back to front: doorway (and the door, when it's on the wall), him, the door over the doorway, the laptop */}
      {/* Lights on while he's up; while the server wakes they flicker, trying to come on; off if it's down */}
      <PixelArt
        className={`alfred-pet-door${up ? ' is-lit' : status === 'waiting' ? ' is-flickering' : ''}`}
        w={DOOR_W}
        h={DOOR_ROWS}
        layers={[{ rows: doorway(up || status !== 'offline', !leaf) }]}
        part={DOOR_PART}
      />
      <PixelArt
        className="alfred-pet-sprite"
        style={{ transform: `translate(${-x}px, ${look.bob ? -PX : 0}px) rotate(${-tilt}deg)` }}
        w={COLS}
        h={ROWS}
        layers={composeLayers({
          ...look,
          // Round the door he watches the page
          eyes: action === 'sleep' ? both(EYES.closed) : tilt ? both(EYES.left) : look.eyes,
          legs: LEGS.stand,
          laptop: 0,
        })}
      />
      {leaf > 0 && (
        <PixelArt
          className="alfred-pet-door"
          w={DOOR_W}
          h={DOOR_ROWS}
          layers={[{ rows: leafRows(leaf), dx: DOOR_W - leaf, dy: 1 }]}
          part={DOOR_PART}
        />
      )}
      {laptop.stage > 0 && (
        <PixelArt
          className={`alfred-pet-laptop${action === 'sleep' || action === 'wake' ? '' : ' is-away'}`}
          w={9}
          h={laptopRows(laptop.stage, 0).length}
          layers={[{ rows: laptopRows(laptop.stage, 0) }]}
        />
      )}
    </span>
    </>
  );
};

const FloatingButton = ({ onClick, onPointerEnter, onFocus, isVisible = true, text = 'A.L.F.R.E.D.', hint, title }) => {
  const [hover, setHover] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const status = useBotStatus();
  const awake = status === 'online';
  const leaveTimer = useRef(0);
  useEffect(() => () => clearTimeout(leaveTimer.current), []);

  // The button goes before the pointer can leave it: without this, back from the chat he'd still think he's hovered
  const open = (e) => {
    setHover(false);
    onClick?.(e);
  };

  // Awake, he goes in and shuts the door before the chat opens; asleep (or reduced motion) it opens at once
  const handleClick = (e) => {
    if (!awake || reducedMotion()) {
      open(e);
      return;
    }
    if (leaving) return;
    setLeaving(true);
    leaveTimer.current = setTimeout(() => {
      setLeaving(false);
      open(e);
    }, GO_HOME_MS);
  };

  const buttonTitle = title || text;

  // His porch: the doorstep stays while the chat (his home) is open, with the front door wide open to visitors
  return (
    <div className="alfred-porch">
      <span className="alfred-step" aria-hidden="true" />
      {isVisible ? (
        <button
          type="button"
          className="alfred-ribbon"
          onClick={handleClick}
          onPointerEnter={(e) => {
            setHover(true);
            onPointerEnter?.(e);
          }}
          onPointerLeave={() => setHover(false)}
          onFocus={(e) => {
            setHover(true);
            onFocus?.(e);
          }}
          onBlur={() => setHover(false)}
          title={buttonTitle}
          aria-label={buttonTitle}
        >
          {hint && <span className="alfred-ribbon-hint" aria-hidden="true">{`// ${hint}`}</span>}
          {text && <span className="alfred-ribbon-label">{text}</span>}
          <PeekingButler status={status} hover={hover} leaving={leaving} />
        </button>
      ) : (
        <PixelArt className="alfred-home-door" w={DOOR_W} h={DOOR_ROWS} layers={[{ rows: HOME_DOOR }]} part={DOOR_PART} />
      )}
    </div>
  );
};

export default memo(FloatingButton);
