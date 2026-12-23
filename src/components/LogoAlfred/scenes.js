// ALFRED's little skits with the logo (design.md §19). Letters: 0 M · 1 u · 2 d · 3 i · 4 t · 5 .
//
// A scene: where he starts ('before' the M, 'after' the dot, or a letter's index), the letters' starting looks,
// then steps, played in order. A step:
//   to     walk there first (hop: true jumps instead; top: true lands on top of the dot)
//   leave  letter looks set as he sets off        set  letter looks set once he's there
//   do     his action (actions.js: look, spy, tea, headphones, greet, cheer, sulk…; default stand)
//   bulb   the lightbulb over his head            say  a line beside him
//   fast   run instead of walk
//   ms     how long he holds it
// Letter looks: on (normal) · dim · gone · drop (falls into place) · squash · spring (bounces back from a squash)
// still: the letters under reduced motion, when no scene plays

const ALL_DIM = { 0: 'dim', 1: 'dim', 2: 'dim', 3: 'dim', 4: 'dim', 5: 'dim' };

// The loading screen: one at random, then another, until the page is ready. Calm: the logo never glitches here.
export const LOADER_SCENES = [
  { // The dot's missing: he looks around, has an idea, and it drops into place
    start: 'after',
    letters: { 5: 'gone' },
    steps: [
      { do: 'look', ms: 1600 },
      { bulb: true, ms: 900 },
      { set: { 5: 'drop' }, ms: 700 },
      { do: 'cheer', ms: 900 },
      { do: 'greet', ms: 1300 },
    ],
  },
  { // Lights out: each letter lights up as he walks past it
    start: 'before',
    letters: ALL_DIM,
    steps: [
      ...[0, 1, 2, 3, 4, 5].map((i) => ({ to: i, set: { [i]: 'on' } })),
      { to: 'after', do: 'greet', ms: 1300 },
    ],
  },
  { // He hops on the dot and squashes it flat, blushes, hops off, and it springs back
    start: 'after',
    steps: [
      { ms: 500 },
      { to: 5, hop: true, top: true, set: { 5: 'squash' }, do: 'sulk', ms: 1100 },
      { to: 'after', hop: true, leave: { 5: 'spring' }, ms: 400 },
      { do: 'greet', ms: 1300 },
    ],
  },
  { // Binoculars on the visitor
    start: 'after',
    steps: [{ do: 'spy', ms: 2700 }, { do: 'greet', ms: 1300 }],
  },
  { // A tea break against the M, then some music
    start: 'before',
    steps: [{ do: 'tea', ms: 3600 }, { do: 'headphones', ms: 3200 }],
  },
];

// The 404 page: the logo keeps glitching through other universes (LogoAlfred glitchy) and he panics,
// running from one end to the other
export const LOST_SCENES = [
  {
    start: 'after',
    steps: [
      { do: 'look', say: 'uh oh…', ms: 1300 },
      { to: 'before', fast: true },
      { do: 'look', ms: 900 },
      { to: 'after', fast: true, say: 'wrong universe!' },
      { do: 'spy', ms: 1800 },
      { to: 'before', fast: true },
      { do: 'sulk', say: "we shouldn't be here", ms: 1500 },
      { to: 'after', fast: true },
    ],
  },
];
