// The backdrop's line drawings (design.md §5). Each takes p (0-1, how far its section has scrolled through) and
// n (the section's real count) and returns lines of [x, y, z] points, roughly within -1..1.
const TAU = Math.PI * 2;

const list = (n, at) => Array.from({ length: n }, (_, i) => at(i));
const curve = (steps, at) => list(steps + 1, (i) => at(i / steps));
// Same "random" number for the same i, so a drawing never reshuffles between frames
const hash = (i) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

// A cutting mat with blocks growing out of it
const blocks = (p) => {
  const cells = 10;
  const size = 2 / cells;
  const mat = list(cells + 1, (i) => i * size - 1).flatMap((v) => [
    [[-1, v, 0], [1, v, 0]],
    [[v, -1, 0], [v, 1, 0]],
  ]);
  const grown = list(16, (i) => {
    const x = Math.floor(hash(i) * cells) * size - 1;
    const y = Math.floor(hash(i + 50) * cells) * size - 1;
    const z = 0.12 + 0.28 * hash(i + 90) * (1 + Math.sin(p * TAU + i));
    const corners = [[x, y], [x + size, y], [x + size, y + size], [x, y + size]];
    return [
      ...corners.map(([a, b]) => [[a, b, 0], [a, b, z]]),
      [...corners, corners[0]].map(([a, b]) => [a, b, z]),
    ];
  }).flat();
  return [...mat, ...grown];
};

// A fingerprint
const fingerprint = (p) => list(18, (k) => {
  const r = (k + 1) / 18;
  return curve(72, (t) => {
    const a = t * TAU;
    const ridge = r * (1 + 0.13 * Math.sin(2 * a + k * 0.28 + p * 5) + 0.07 * Math.sin(3 * a - k * 0.35));
    return [ridge * 0.78 * Math.cos(a), ridge * Math.sin(a), 0];
  });
});

const FOLDER = [[-0.8, -0.6], [-0.8, 0.72], [-0.2, 0.72], [-0.1, 0.6], [0.8, 0.6], [0.8, -0.6], [-0.8, -0.6]];
const SHEET = [[-0.7, -0.5], [-0.7, 0.5], [0.7, 0.5], [0.7, -0.5], [-0.7, -0.5]];
const stack = (p, layers) => layers.map((outline, k) => {
  const z = (layers.length > 1 ? k / (layers.length - 1) - 0.5 : 0) * (0.5 + 1.3 * p);
  return outline.map(([x, y]) => [x, y, z]);
});

// A stack of folders lifting apart, one per project
const folders = (p, n) => stack(p, list(n, () => FOLDER));

// The same for client work, where there are few: each folder comes with the sheets inside it
const caseFiles = (p, n) => stack(p, list(n * 7, (k) => (k % 7 ? SHEET : FOLDER)));

// The engraved rosette printed on certificates, one strand per certificate
const rosette = (p, n) => list(n, (k) => curve(144, (t) => {
  const a = t * TAU;
  const r = 0.62 + (0.12 + 0.26 * p) * Math.cos(6 * a + (k / n) * TAU);
  return [r * Math.cos(a), r * Math.sin(a), 0];
}));

// A gyroscope, one ring per service
const gyroscope = (p, n) => list(n, (k) => {
  const r = 1 - (0.7 * k) / n;
  const tilt = k * 0.7 + p * (2 + k * 0.5);
  const point = (a, w) => {
    const y = r * Math.sin(a);
    return [r * Math.cos(a), y * Math.cos(tilt) - w * Math.sin(tilt), y * Math.sin(tilt) + w * Math.cos(tilt)];
  };
  return [
    ...[-0.05, 0.05].map((w) => curve(60, (t) => point(t * TAU, w))),
    ...list(30, (i) => [point((i / 30) * TAU, -0.05), point((i / 30) * TAU, 0.05)]),
  ];
}).flat();

// Voices carrying: rings spreading from one point per testimonial
const ripples = (p, n) => list(n, (k) => {
  const a = (k / n) * TAU + 0.6;
  return list(9, (i) => {
    const r = ((i + 1) / 9) * (0.3 + 0.4 * p);
    return curve(48, (t) => [
      0.5 * Math.cos(a) + r * Math.cos(t * TAU),
      0.5 * Math.sin(a) + r * Math.sin(t * TAU),
      0,
    ]);
  });
}).flat();

// A spiral staircase rising out of a flat plan, one tread per step of the process
const staircase = (p, n) => list(n, (k) => {
  const from = (k / n) * TAU;
  const span = TAU / n;
  const z = ((k + 1) / n) * 1.3 * p - 0.65 * p;
  const tread = (h) => [
    ...curve(10, (t) => [Math.cos(from + t * span), Math.sin(from + t * span), h]),
    ...curve(6, (t) => [0.25 * Math.cos(from + (1 - t) * span), 0.25 * Math.sin(from + (1 - t) * span), h]),
    [Math.cos(from), Math.sin(from), h],
  ];
  const top = tread(z);
  const bottom = tread(z - 0.12);
  return [top, bottom, ...[0, 10, 11, 17].map((i) => [top[i], bottom[i]])];
}).flat();

// Section id -> its drawing. side: where it sits across the page (0-1); pitch and yaw: how it's turned, in radians;
// spin: how far it turns while its section scrolls through.
// The skill graph, journey and blog wall have a showpiece of their own, so nothing is drawn behind them.
export const FIGURES = {
  'welcome-section': { draw: blocks, side: 0.7, pitch: 1, yaw: 0.3, spin: 1.2 },
  'about-section': { draw: fingerprint, side: 0.24, pitch: 0, yaw: -0.2, spin: 0.5 },
  'projects-section': { draw: folders, side: 0.76, pitch: 1.05, yaw: 0.4, spin: 0.9 },
  'certificates-section': { draw: rosette, side: 0.24, pitch: 0, yaw: 0, spin: 1 },
  'services-section': { draw: gyroscope, side: 0.26, pitch: 0.4, yaw: 0, spin: 1 },
  'works-section': { draw: caseFiles, side: 0.76, pitch: 1.05, yaw: 0.4, spin: 0.9 },
  'testimonials-section': { draw: ripples, side: 0.28, pitch: 0, yaw: 0, spin: 0.6 },
  'process-section': { draw: staircase, side: 0.74, pitch: 1, yaw: 0, spin: 1.4 },
};
