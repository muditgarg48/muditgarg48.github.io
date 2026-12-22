// The pixel art for ALFRED's butler and his props.
// Every sprite is rows of characters, one character per pixel; '.' is empty. PART names the colour each
// character is painted with (mascot.css: .px-<part>). Coordinates are in pixels of the butler's own grid:
// he is COLS × ROWS, and props sit around him (the svg doesn't clip, so negative or wide is fine).

export const PX = 3; // screen px per pixel
export const COLS = 12;
export const ROWS = 13;

export const PART = {
  '#': 'body', e: 'eye', h: 'hat', w: 'tie',
  l: 'lid', k: 'base', b: 'screen', s: 'text',
  p: 'band', q: 'cups',
  t: 'cup', v: 'steam',
  y: 'bulb', g: 'bulb-base',
  o: 'rim', n: 'glass', u: 'pupil', // pupil, not eye: paths paint in first-seen order, and eyes come before the glass
};

/* ── The butler ─────────────────────────────────────────── */

// Rows 0–3: the top hat (lifted for a greeting)
export const HAT = ['...hhhhhh...', '...hhhhhh...', '...h####h...', '.hhhhhhhhhh.'];

// Rows 4–12: head, eyes, body with bow tie, legs
const HEAD = ['..########..', '.##########.'];
const BODY = ['.##########.', '.###w##w###.', '.###wwww###.', '.###w##w###.'];

export const LEGS = { stand: '..##....##..', spread: '.##......##.', together: '...##..##...' };

// Each eye is 3 columns × 2 rows; '.' is face, 'e' is the eye
export const EYES = {
  open: ['.e.', '.e.'],
  left: ['e..', 'e..'],
  right: ['..e', '..e'],
  closed: ['...', 'eee'],
  down: ['...', '..e'],
  upLeft: ['e..', '...'],
  upRight: ['..e', '...'],
  happy: ['.e.', 'e.e'],
};
export const SAD = { L: ['e..', '.ee'], R: ['..e', 'ee.'] };
export const both = (eye) => ({ L: eye, R: eye });

const face = (eye) => eye.replace(/\./g, '#');

export const bodyRows = (eyes, legs) => [
  ...HEAD,
  ...[0, 1].map((i) => `.#${face(eyes.L[i])}##${face(eyes.R[i])}#.`),
  ...BODY,
  legs,
];

/* ── Props ──────────────────────────────────────────────── */

// Headphones: a band over the hat (row -1), ear cups over the sides of his head (rows 5–7)
export const HEADPHONES = [
  '..pppppppp..',
  '.p........p.',
  '.p........p.',
  '.p........p.',
  'p..........p',
  'p..........p',
  'qq........qq',
  'qq........qq',
  'qq........qq',
];

// A mug held at his right, handle towards him, and two frames of steam
export const CUP = ['.ttt', 'tttt', '.ttt'];
export const STEAM = [['..v.', '.v..'], ['.v..', '..v.']];

// The laptop, front view: 1 shut, 2 half open, 3 open. typed = how many "letters" are on screen (0 = blank).
const TEXT_MASKS = ['ss.ss', 's.sss', 'sss.s'];
export const LAPTOP_TEXT_MAX = 15;

export const laptopRows = (stage, typed) => {
  if (stage === 1) return ['.lllllll.', 'kkkkkkkkk'];
  if (stage === 2) return ['.lllllll.', '.lbbbbbl.', '.lllllll.', 'kkkkkkkkk'];
  const line = (i) => {
    const n = Math.max(0, Math.min(5, typed - i * 5));
    return `.l${(TEXT_MASKS[i].slice(0, n) + '.....'.slice(n)).replace(/\./g, 'b')}l.`;
  };
  return ['.lllllll.', line(0), line(1), line(2), '.lllllll.', 'kkkkkkkkk'];
};

// Comically oversized binoculars, wider than his head, held over his eyes (rows 4–9). Through the white glass,
// two huge googly pupils (2 × 2) that scan: `pupil` is their column inside each lens (0 left · 2 centre · 4 right).
export const binocularRows = (pupil) => {
  const glass = (withPupil) => `o${[...'nnnnnn'].map((c, i) => (withPupil && (i === pupil || i === pupil + 1) ? 'u' : c)).join('')}o`;
  const row = (withPupil) => glass(withPupil).repeat(2);
  return ['.oooooo..oooooo.', row(false), row(true), row(true), row(false), '.oooooo..oooooo.'];
};

// The idea: a bulb with rays
export const BULB = ['..yy..', '.yyyy.', 'yyyyyy', 'yyyyyy', '.yyyy.', '..gg..', '..gg..'];
export const BULB_RAYS = ['y......y', '........', '........', 'y......y'];

// His floor lamp, lit: by the chat's input, and by his computer in the receipt easter egg. 7 × 17, standing on its base.
export const LAMP = ['.yyyyy.', 'yyyyyyy', 'yyyyyyy', ...Array(13).fill('...k...'), '.kkkkk.'];

/* ── Drawing ────────────────────────────────────────────── */

// Layers → one svg path per colour, a unit square per pixel. Later layers paint over earlier ones.
export const draw = (layers) => {
  const d = {};
  layers.forEach(({ rows, dx = 0, dy = 0 }) => rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch !== '.') d[ch] = `${d[ch] ?? ''}M${x + dx} ${y + dy}h1v1h-1z`;
  })));
  return d;
};
