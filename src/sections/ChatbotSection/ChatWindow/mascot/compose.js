// One frame of ALFRED: his body and whichever props are out, as layers in his own pixel grid (sprites.js).
import {
  HAT, bodyRows, HEADPHONES, CUP, STEAM, laptopRows, binocularRows, BULB, BULB_RAYS, COLS, ROWS,
} from './sprites';

export const composeLayers = ({ eyes, legs, hatLift, laptop, typed, headphones, cup, binoculars, bulb }) => {
  const layers = [
    // The hat rises and leans forward as it's tipped
    { rows: HAT, dy: -hatLift, dx: hatLift >= 3 ? 1 : 0 },
    { rows: bodyRows(eyes, legs), dy: 4 },
  ];

  if (headphones) layers.push({ rows: HEADPHONES, dy: -1 });

  // 16 wide against his 12: two columns past each side of his head, glass over his eyes
  if (binoculars) layers.push({ rows: binocularRows(binoculars.pupil), dx: -2, dy: 4 });

  if (cup) {
    // Held at his chest; raised to his face for a sip
    const dy = cup.sip ? 5 : 8;
    layers.push({ rows: CUP, dx: COLS, dy }, { rows: STEAM[cup.steam], dx: COLS, dy: dy - 2 });
  }

  if (laptop) {
    // Beside him, standing on the rule
    const rows = laptopRows(laptop, typed);
    layers.push({ rows, dx: COLS + 1, dy: ROWS - rows.length });
  }

  if (bulb) layers.push({ rows: BULB, dx: 3, dy: -9 }, { rows: BULB_RAYS, dx: 2, dy: -10 });

  return layers;
};
