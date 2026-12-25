// ALFRED's actions: what each one looks like, the idle easter-egg pool, and every timing in one place.
// He does exactly one action at a time; walking is an action too, so nothing else plays while he moves.
import { EYES, SAD, both } from './sprites';

// Where he can be, as a share of the rule (0 = left end, 1 = right end)
export const SPOTS = {
  start: 0.78, // where he sleeps under the rule and pops up, in from the edge so his hello fits
  desk: 0, // over the prompt's `>`, whenever the input is active
  range: [0.05, 0.85], // anywhere he strolls to (stops short of the right so props never clip)
};

export const SPEED = { stroll: 40, hurry: 110, pace: 55 }; // px per second

export const TIMING = {
  firstEgg: [5000, 10000], // the first idle moment always brings out the headphones, quickly, so people notice
  rest: [2500, 5000], // standing about between idle actions
  idleDoze: 90000, // nothing happening for this long: he dozes off where he is
  deskDoze: 30000, // at the input with no keystroke for this long: laptop shut, dozes at the desk
  countdown: 3000, // before either doze, a 3.0 → 0 countdown over his head
  greet: 1300, // a hat tip
  cheer: 1600, // the hop after an answer
  bulb: 1100, // the lightbulb above his head
  hello: 1800, // a line beside him: "hello!" once he's up, or a WAKE_LINE
  warp: 900, // rising out of (or sinking into) the rule, a pixel row at a time (ChatWindow.css .alfred-warp)
};

// What he says when woken from a doze, one at random
export const WAKE_LINES = ["i'm here!", "i'm up!", 'at your service.'];

// The idle pool. Picked at random by weight, never the same twice in a row.
const IDLE_ACTIONS = [
  { name: 'walk', weight: 3 }, // stroll somewhere else on the rule
  { name: 'headphones', weight: 3, ms: [7000, 11000] }, // on go the headphones, head bobbing, notes drifting up
  { name: 'laptop', weight: 2, ms: [6000, 10000] }, // tinkering on his laptop
  { name: 'tea', weight: 2, ms: [6000, 9000] }, // a cup of tea, steam rising, the odd sip
  { name: 'look', weight: 2, ms: [2500, 4000] }, // looking left and right
  { name: 'spy', weight: 2, ms: [6000, 9000] }, // huge binoculars, googly pupils scanning the dock
];

export const SHENANIGANS = IDLE_ACTIONS.map((a) => a.name).filter((name) => name !== 'walk');

// Where the pupils point through the binoculars, beat by beat (column in each lens: 0 left · 2 centre · 4 right)
const SPY_SCAN = [2, 0, 0, 2, 4, 4, 2, 2];

export const pickIdle = (previous) => {
  const pool = IDLE_ACTIONS.filter((a) => a.name !== previous);
  let roll = Math.random() * pool.reduce((sum, a) => sum + a.weight, 0);
  return pool.find((a) => (roll -= a.weight) < 0) ?? pool[0];
};

// Actions that animate on a beat, and how fast
export const TICK_MS = { headphones: 400, tea: 600, look: 800, spy: 450, greet: 90 };

// Rows the hat rises, frame by frame, in a greeting
const HAT_TIP = [1, 2, 3, 4, 5, 5, 5, 5, 4, 3, 2, 1, 0];

// Actions where he blinks now and then
export const BLINKS = new Set(['stand', 'look', 'desk', 'laptop', 'tea']);

// Actions where his eyes sometimes flick to the input / away from the screen
export const GLANCES = new Set(['desk', 'laptop']);

// What an action looks like this frame.
// ctx: facing (-1 | 1), blink, glance, tick (beats since the action began), hasText (the input has text), atDesk
export const lookOf = (action, { facing, blink, glance, tick, hasText, atDesk }) => {
  const sip = action === 'tea' && tick % 6 >= 4;

  const eyes = (() => {
    if (action === 'sulk') return SAD;
    if (blink && BLINKS.has(action) && !sip) return both(EYES.closed);
    switch (action) {
      case 'asleep':
      case 'doze':
        return both(EYES.closed);
      case 'greet':
      case 'cheer':
      case 'headphones': // blissful
        return both(EYES.happy);
      case 'walk':
        return both(facing > 0 ? EYES.right : EYES.left);
      case 'pace':
        return both(facing > 0 ? EYES.upRight : EYES.upLeft);
      case 'desk': // watching the input while it's empty; at his screen while you type, glancing down now and then
        return both(hasText && !glance ? EYES.right : EYES.down);
      case 'laptop':
        return both(glance ? EYES.open : EYES.right);
      case 'tea':
        return both(sip ? EYES.closed : EYES.open);
      case 'look':
        return both(tick % 2 ? EYES.left : EYES.right);
      default:
        return both(EYES.open);
    }
  })();

  // Laptop: open (blank) at the desk, shut if he dozes there, open for tinkering; text only while something's typed
  // (a hat tip at the desk keeps the laptop where it is)
  const laptop = action === 'desk' || action === 'laptop' || (action === 'greet' && atDesk) ? 3
    : action === 'doze' && atDesk ? 1
    : 0;
  const typing = (action === 'desk' && hasText) || action === 'laptop';

  return {
    eyes,
    laptop,
    typing,
    hatLift: action === 'greet' ? HAT_TIP[Math.min(tick, HAT_TIP.length - 1)] : 0,
    headphones: action === 'headphones',
    notes: action === 'headphones',
    bob: action === 'headphones' && tick % 2 === 1,
    cup: action === 'tea' ? { sip, steam: tick % 2 } : null,
    binoculars: action === 'spy' ? { pupil: SPY_SCAN[tick % SPY_SCAN.length] } : null,
    zzz: action === 'asleep' || action === 'doze',
  };
};
