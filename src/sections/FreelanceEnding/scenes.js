// ASCII scenes for the end of the freelance page, shaped like BlogsSection/skyline.js: (cols) => (seconds) => text.
// TEMPORARY: two of the candidates in the ending picker (FreelanceEnding.jsx); the one not picked gets deleted.

import { composeLayers } from '../ChatbotSection/ChatWindow/mascot/compose';
import { EYES, LEGS, COLS, both } from '../ChatbotSection/ChatWindow/mascot/sprites';

export const ROWS = 14;
export const FPS = 10;

const grid = (cols) => Array.from({ length: ROWS }, () => Array(cols).fill(' '));
const put = (g, r, c, str) => {
    if (r < 0 || r >= g.length) return;
    for (let i = 0; i < str.length; i++) {
        const x = c + i;
        if (x >= 0 && x < g[r].length) g[r][x] = str[i];
    }
};
const text = (g) => g.map((row) => row.join('')).join('\n');

// ---- The workshop: boxes ride a belt out of the workshop, through a quality check; one in five drops into the redo pile

const BELT = 11; // the belt's row: the desk's top is on it too, so side by side they line up
const SPEED = 4; // columns a second
const GAP = 11; // columns from one box to the next
const BOX = [' ___ ', '| ? |', '|___|'];
const PASSED = [' ___ ', '|ok!|', '|___|'];
const WONKY = [' _,_ ', '| ? /', '|___\\'];
// Solid where it's built (like the skyline's towers): the wall, the scanner, the belt, its legs, the bin.
// The boxes stay outlines, so what moves reads against what doesn't.
const WALL = ['▄▄▄▄▄▄▄▄▄▄', '█WORKSHOP█', '██████████', '██████████', '██████████', '██████████', '██████████', '██████████'];

export function workshop(cols) {
    const sx = Math.max(16, Math.floor(cols * 0.55)); // a box's left column when it's right under the scanner
    const gc = sx + 2; // the scanner's centre

    return (t) => {
        const g = grid(cols);
        const run = t * SPEED;

        // Boxes, left to right; `id` stays with a box as it travels, so whether it fails doesn't flicker
        const boxes = [];
        for (let k = -1; k * GAP < cols + GAP; k++) {
            const x = (run % GAP) + k * GAP;
            const id = k - Math.floor(run / GAP);
            boxes.push({ x: Math.floor(x), bad: ((id % 5) + 5) % 5 === 2 });
        }

        const under = boxes.find((b) => Math.abs(b.x - sx) <= 1);
        const dropping = boxes.some((b) => b.bad && b.x >= sx - 1 && b.x < sx + 7);

        // Scanner
        put(g, 1, gc - 7, '▄'.repeat(15));
        put(g, 2, gc - 7, '█QUALITY CHECK█');
        put(g, 3, gc - 7, `█    ${under ? (under.bad ? 'NOPE!' : ' OK! ') : ' ... '}    █`);
        put(g, 4, gc - 7, '▀'.repeat(15));
        put(g, 5, gc - 1, '███');
        put(g, 6, gc - 2, '▀███▀');
        if (under) put(g, 7, gc - 1, '\\|/');

        // Belt, level with the desk's top (row BELT): solid slats with gaps sliding along with the boxes; the trapdoor
        // under the scanner opens for a wonky one. Legs and bin stand on the scene's bottom edge, no ground line.
        for (let c = 0; c < cols; c++) g[BELT][c] = (c - Math.floor(run)) % 4 === 0 ? '▄' : '█';
        if (dropping) put(g, BELT, sx, '▄   ▄');
        for (let c = 6; c < cols; c += 16) {
            if (c > sx - 5 && c < sx + 22) continue; // keep the legs out of the redo pile
            put(g, 12, c, '██');
            put(g, 13, c, '██');
        }

        // The redo pile, under the trapdoor
        put(g, 12, sx - 2, '█ ~ ~ ~ █');
        put(g, 13, sx - 2, '█▄▄▄▄▄▄▄█');
        put(g, 13, sx + 9, 'the redo pile');

        for (const b of boxes) {
            if (b.bad && b.x > sx) {
                // falls straight down through the trapdoor, gone once it's in the pile
                const drop = Math.floor((b.x - sx) / 1.5);
                if (drop < 3) (WONKY).forEach((line, i) => put(g, BELT - 3 + drop + i, sx, line));
                continue;
            }
            const art = b.x > sx ? PASSED : b.bad ? WONKY : BOX;
            art.forEach((line, i) => put(g, BELT - 3 + i, b.x, line));
        }

        // Boxes come out from behind the workshop's wall
        WALL.forEach((line, i) => put(g, 3 + i, 0, line));
        if (cols > 70) put(g, 6, cols - 19, 'off to clients -->');

        return text(g);
    };
}

// ---- The desk: a monitor ticking off a website's checklist, a mug of chai steaming, ALFRED supervising

// ALFRED from his own sprite (the chat's mascot), two pixel rows per text row in half blocks, in his own colours:
// body blue, hat and tie in ink, eyes left as paper. Bottom-aligned, 8 text rows: room for his hat lifted 2 pixels.
// A cell is coded as one private-use character, U+E000 + top * 3 + bottom (0 paper · 1 ink · 2 body); `tinted`
// turns the text into coloured spans for the <pre>.
const COLOUR = { '#': 2, h: 1, w: 1 }; // sprite character → colour; anything else drawn ('e') is paper
const TINT_BASE = 0xe000;
const alfred = (opts) => {
    const px = new Map();
    composeLayers({ legs: LEGS.stand, hatLift: 0, ...opts }).forEach(({ rows, dx = 0, dy = 0 }) => rows.forEach((row, y) => [...row].forEach((ch, x) => {
        if (ch !== '.') px.set(`${x + dx},${y + dy}`, COLOUR[ch] ?? 0);
    })));
    return Array.from({ length: 8 }, (_, i) => Array.from({ length: COLS }, (_, x) => {
        const top = px.get(`${x},${2 * i - 3}`) ?? 0;
        const bottom = px.get(`${x},${2 * i - 2}`) ?? 0;
        return top || bottom ? String.fromCharCode(TINT_BASE + top * 3 + bottom) : ' ';
    }).join(''));
};

const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const cell = (code) => {
    const top = Math.floor(code / 3);
    const bottom = code % 3;
    if (top === bottom) return `<span class="tint-${top}">█</span>`;
    if (!bottom) return `<span class="tint-${top}">▀</span>`;
    if (!top) return `<span class="tint-${bottom}">▄</span>`;
    return `<span class="tint-${top} tint-bg-${bottom}">▀</span>`; // two colours: top half drawn, bottom half the cell's background
};

// Scene text → HTML for FooterScene's `toHtml`: plain text escaped, ALFRED's coded cells coloured
export const tinted = (text) => escape(text).replace(/[\ue000-\ue008]/g, (ch) => cell(ch.charCodeAt(0) - TINT_BASE));

export const DESK_W = 60;
const LOOP = 12; // seconds: build, then a break, then again
const CHECKS = ['fast to load', 'fits every screen', 'tested twice'];

export function desk(cols) {
    const o = Math.floor((cols - DESK_W) / 2);
    const m = o + 14; // the monitor's left column

    return (t) => {
        const g = grid(cols);
        const s = t % LOOP;
        const pct = Math.min(100, Math.floor((s / 8) * 100));
        const blink = Math.floor(t * 2) % 2 === 0;
        const even = Math.floor(t * 1.5) % 2 === 0;

        // Sticky note on the wall
        put(g, 0, o, ".---------.");
        put(g, 1, o, '| rule #1:|');
        put(g, 2, o, '| test it |');
        put(g, 3, o, '| twice.  |');
        put(g, 4, o, "'---------'");

        // Chai, steaming: solid, like the skyline's towers, its label left as paper
        put(g, 5, o + 4, even ? ') (' : '( )');
        put(g, 6, o + 4, even ? '( )' : ') (');
        put(g, 7, o + 3, '▄▄▄▄▄▄');
        put(g, 8, o + 3, '█chai█▀█');
        put(g, 9, o + 3, '██████▄▀');
        put(g, 10, o + 3, '▀████▀');

        // The monitor: a solid bezel round the screen
        const row = (r, str) => put(g, r, m, `█ ${str.padEnd(26)} █`);
        put(g, 1, m, '▄'.repeat(30));
        row(2, pct < 100 ? `building your website${blink ? '_' : ' '}` : 'done. time for chai.');
        CHECKS.forEach((label, i) => row(3 + i, `[${pct >= (i + 1) * 30 ? 'x' : ' '}] ${label}`));
        row(7, ''); // keeps the bar off the bezel
        const filled = Math.round((pct / 100) * 16);
        row(6,`${'█'.repeat(filled)}${'░'.repeat(16 - filled)}  ${String(pct).padStart(3)}%`);
        put(g, 8, m, '▀'.repeat(30));
        put(g, 9, m + 13, '████');
        put(g, 10, m + 9, '▄▄▄▄████▄▄▄▄');

        // ALFRED on the desk: watches the screen (blinking now and then), tips his hat when it's done
        const done = pct === 100;
        const eyes = done ? EYES.happy : (t % 3.2) < 0.2 ? EYES.closed : EYES.left;
        alfred({ eyes: both(eyes), hatLift: done ? 2 : 0 }).forEach((line, i) => put(g, 3 + i, m + 33, line));
        if (done) put(g, 1, m + 33, 'ready, sir.');

        // The desk
        put(g, 11, o, '█'.repeat(DESK_W));
        put(g, 12, o + 2, '██');
        put(g, 13, o + 2, '██');
        put(g, 12, o + DESK_W - 4, '██');
        put(g, 13, o + DESK_W - 4, '██');

        return text(g);
    };
}

// ---- Both as one scene (wide screens): the desk where it's made, then the workshop it goes through

const SEAM = 4;

export function studio(cols) {
    const left = desk(DESK_W);
    const right = workshop(cols - DESK_W - SEAM);
    return (t) => {
        const b = right(t).split('\n');
        return left(t).split('\n').map((line, i) => line + ' '.repeat(SEAM) + b[i]).join('\n');
    };
}
