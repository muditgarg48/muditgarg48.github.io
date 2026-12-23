// What ALFRED wears in other universes (the 404's multiverse, design.md §19). Pixel art like sprites.js, in his own
// grid: he's 12 × 13, rows 0–3 his hat, 4–5 the top of his head, 6–7 his eyes (left eye cols 2–4, right 7–9),
// 8–11 his body, 12 his legs.
//   hat     replaces his top hat (it still lifts for a greeting)
//   layers  drawn over him: { rows, dx, dy }, dy counted from the top of his grid
// Characters beyond sprites.js's PART get their colour here (LogoAlfred.css .px-<part>); '#' paints in his body
// colour, 'h' in his hat's, 'w' in his tie's, 'o' in his binoculars' rims.
export const OUTFIT_PART = { a: 'light', c: 'gold', d: 'dark', i: 'whisker', m: 'mask', r: 'red', x: 'glint', z: 'shades' };

export const OUTFITS = {
  // A robot: an antenna with a blinking light
  robot: { hat: ['.....a......', '.....h......', '.....h......', '..hhhhhhhh..'] },

  // A monocle on a chain, over his right eye
  monocle: {
    layers: [{ rows: ['......ooooo.', '......o...o.', '......o...o.', '......ooooo.', '..........o.', '..........o.'], dy: 5 }],
  },

  // A site engineer's hard hat
  hardhat: { hat: ['............', '....cccc....', '...cccccc...', '.cccccccccc.'] },

  // An artist's beret, slouched to one side
  beret: { hat: ['............', '.....d......', '..ddddddd...', '.dddddddddd.'] },

  // A crown with red stones
  crown: { hat: ['............', '.c..c..c..c.', '.cccccccccc.', '.crccrccrcc.'] },

  // Sunglasses with a glint
  shades: { layers: [{ rows: ['.zxzzzzzxzz.', '..zzz..zzz..'], dy: 6 }] },

  // A superhero's eye mask, and a cape showing at his sides
  hero: {
    layers: [
      { rows: ['mm...mm...mm', 'mm...mm...mm'], dy: 6 },
      { rows: ['m..........m', 'm..........m', 'm..........m', 'm..........m'], dy: 8 },
    ],
  },

  // A graduation cap with a gold tassel
  graduate: { hat: ['............', 'dddddddddddd', '...dddddd.c.', '...dddddd.c.'] },

  // A cap, brim to the side
  cap: { hat: ['............', '...rrrrrr...', '..rrrrrrrr..', 'rrrrrrrrrr..'] },

  // A detective's fedora with a band
  fedora: { hat: ['...dddddd...', '..dddddddd..', '..dwwwwwwd..', 'dddddddddddd'] },

  // Not ALFRED at all: a cat. Ears where the hat was, whiskers, a tail curling up.
  cat: {
    hat: ['............', '............', '..#......#..', '..##....##..'],
    layers: [
      { rows: ['ii............ii'], dx: -2, dy: 7 },
      { rows: ['..#', '..#', '.#.', '#..'], dx: 11, dy: 8 },
    ],
  },

  // His evil twin, DERFLA: horns and a goatee
  twin: {
    hat: ['............', '.r........r.', '.rr......rr.', '..rr....rr..'],
    layers: [{ rows: ['.....dd.....', '.....dd.....'], dy: 8 }],
  },
};
