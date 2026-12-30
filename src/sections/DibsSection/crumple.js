import { ease } from './paper';

// The redacted note scrunched into a paper ball, when it couldn't be sent. On a canvas: the note is painted once, cut into
// triangles, and each is moved, stretched and shaded to its place on the ball.

const CRUMPLE_MS = 1300;
const COLS = 13;
const ROWS = 11;
const MARGIN = 40; // px of canvas round the note, for the paper that buckles out over its edge
const OVERLAP = 1.2; // px, or the page shows through between the triangles
const LIGHT = [-0.4, -0.6, 0.69]; // from over our left shoulder

const squeezeAt = (t) => {
    const x = t / CRUMPLE_MS;
    return 0.35 * ease(x, 0, 0.32) + 0.4 * ease(x, 0.38, 0.66) + 0.25 * ease(x, 0.74, 1);
};
const spaceAt = (t) => 1 - ease(t, CRUMPLE_MS * 0.35, CRUMPLE_MS);

const wobble = (size) => (Math.random() - 0.5) * size;

/* ----- The note as it looks redacted (DibsSection.css), painted ----- */

const wordsIn = (note) => {
    const page = note.getBoundingClientRect();
    const texts = document.createTreeWalker(note, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    const words = [];
    while (texts.nextNode()) {
        const node = texts.currentNode;
        const parent = node.parentElement;
        const isUnderBar = parent.closest('.dibs-field, .dibs-options label');
        if (isUnderBar) continue;
        for (const { 0: word, index } of node.data.matchAll(/\S+/g)) {
            range.setStart(node, index);
            range.setEnd(node, index + word.length);
            const box = range.getBoundingClientRect();
            words.push({ word, x: box.left - page.left, top: box.top - page.top, style: getComputedStyle(parent), isBlurred: parent.closest('.dibs-letter') });
        }
    }
    return words;
};

const paintWord = (ctx, { word, x, top, style, isBlurred }, ink) => {
    ctx.save();
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    ctx.fillStyle = style.color;
    const y = top + ctx.measureText(word).fontBoundingBoxAscent;
    if (isBlurred) {
        // Only its shadow lands on the paper: the word itself is drawn out of sight
        const { a: scale } = ctx.getTransform();
        const away = 2 * ctx.canvas.width;
        Object.assign(ctx, { fillStyle: ink, shadowColor: ink, shadowBlur: 7 * scale, shadowOffsetX: away });
        ctx.fillText(word, x - away / scale, y);
    } else {
        ctx.fillText(word, x, y);
    }
    ctx.restore();
};

const paint = (note, scale, accentName) => {
    const page = note.getBoundingClientRect();
    const theme = getComputedStyle(note);
    const accent = theme.getPropertyValue(accentName);
    const ink = theme.getPropertyValue('--text-color');
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.canvas.width = page.width * scale;
    ctx.canvas.height = page.height * scale;
    ctx.scale(scale, scale);
    const fill = (box, colour, alpha = 1) => {
        ctx.globalAlpha = alpha;
        ctx.fillStyle = colour;
        ctx.fillRect(box.left - page.left, box.top - page.top, box.width, box.height);
        ctx.globalAlpha = 1;
    };

    fill(page, theme.backgroundColor);
    fill(note.querySelector('.dibs-go').getBoundingClientRect(), accent, 0.12);
    wordsIn(note).forEach((word) => paintWord(ctx, word, ink));
    note.querySelectorAll('.dibs-field, .dibs-options label').forEach((el) => [...el.getClientRects()].forEach((box) => fill(box, accent)));
    return ctx;
};

/* ----- The mesh it's cut into ----- */

// Each corner's place on the flat sheet and on the ball: the sheet's middle at the front, its edges gathered at the back
const cornerAt = (col, row, { width, height, radius, y }) => {
    const u = (col + (col % COLS ? wobble(0.7) : 0)) / COLS;
    const v = (row + (row % ROWS ? wobble(0.7) : 0)) / ROWS;
    const [dx, dy] = [2 * u - 1, 2 * v - 1];
    const reach = Math.max(Math.abs(dx), Math.abs(dy));
    const turn = Math.atan2(dy, dx);
    const r = radius * (0.88 + wobble(0.24));
    const out = r * Math.sin(reach * Math.PI);
    return {
        flat: [u * width, v * height, 0],
        ball: [width / 2 + out * Math.cos(turn), y + out * Math.sin(turn), r * Math.cos(reach * Math.PI)],
        buckle: [wobble(50), wobble(50), wobble(150)],
        lead: 1 + 1.5 * reach, // the edges come in first
    };
};

const placeOf = ({ flat, ball, buckle, lead }, squeeze) => {
    const k = 1 - (1 - squeeze) ** lead;
    const loose = Math.sin(Math.PI * k);
    return ball.map((to, axis) => flat[axis] * (1 - k) + to * k + buckle[axis] * loose);
};

const meshOf = (size) => {
    const corners = Array.from({ length: (COLS + 1) * (ROWS + 1) }, (_, n) => cornerAt(n % (COLS + 1), Math.floor(n / (COLS + 1)), size));
    const triangles = Array.from({ length: COLS * ROWS }, (_, n) => {
        const a = n + Math.floor(n / COLS);
        const [b, c, d] = [a + 1, a + COLS + 1, a + COLS + 2];
        return n % 2 ? [[a, b, c], [b, d, c]] : [[a, b, d], [a, d, c]];
    }).flat();
    return { corners, triangles };
};

/* ----- Drawing one triangle of it ----- */

const minus = (a, b) => a.map((value, axis) => value - b[axis]);

// How bright, next to the flat sheet
const brightnessOf = ([p, q, r]) => {
    const [ax, ay, az] = minus(q, p);
    const [bx, by, bz] = minus(r, p);
    const normal = [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];
    const towardsUs = Math.sign(normal[2]) || 1;
    const size = Math.hypot(...normal) || 1;
    return (towardsUs * normal.reduce((sum, value, axis) => sum + value * LIGHT[axis], 0)) / size - LIGHT[2];
};

const clipTo = (ctx, corners) => {
    const [mx, my] = [0, 1].map((axis) => corners.reduce((sum, corner) => sum + corner[axis], 0) / 3);
    ctx.beginPath();
    corners.forEach(([x, y]) => {
        const grow = 1 + OVERLAP / (Math.hypot(x - mx, y - my) || 1);
        ctx.lineTo(mx + (x - mx) * grow, my + (y - my) * grow);
    });
    ctx.clip();
};

// The one affine map that takes three points to three others
const stretch = (ctx, [f, g, h], [p, q, r]) => {
    const [[x1, y1], [x2, y2]] = [minus(g, f), minus(h, f)];
    const [[ax, ay], [bx, by]] = [minus(q, p), minus(r, p)];
    const area = x1 * y2 - x2 * y1;
    const [a, b] = [(ax * y2 - bx * y1) / area, (ay * y2 - by * y1) / area];
    const [c, d] = [(bx * x1 - ax * x2) / area, (by * x1 - ay * x2) / area];
    ctx.transform(a, b, c, d, p[0] - a * f[0] - c * f[1], p[1] - b * f[0] - d * f[1]);
};

const drawTriangle = (ctx, sheet, { width, height }, flat, now) => {
    const brightness = brightnessOf(now);
    ctx.save();
    clipTo(ctx, now);
    stretch(ctx, flat, now);
    ctx.drawImage(sheet, 0, 0, width, height);
    ctx.resetTransform();
    ctx.fillStyle = brightness < 0 ? `rgba(0, 0, 0, ${Math.min(-brightness * 0.6, 0.6)})` : `rgba(255, 255, 255, ${brightness * 0.5})`;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.restore();
};

// y: where down the note the ball ends up
export const createCrumple = ({ stage, note, y }) => {
    const width = note.offsetWidth;
    const height = note.offsetHeight;
    const radius = Math.min(82, width * 0.22);
    const scale = Math.min(window.devicePixelRatio, 2);
    const sheet = paint(note, scale, '--font-primary-color');
    const redSheet = paint(note, scale, '--error-color').canvas;
    const { corners, triangles } = meshOf({ width, height, radius, y });

    const canvas = stage.querySelector('.dibs-ball');
    canvas.width = (width + 2 * MARGIN) * scale;
    canvas.height = (height + 2 * MARGIN) * scale;
    canvas.style.width = `${width + 2 * MARGIN}px`;
    canvas.style.top = `${-MARGIN}px`;
    const ctx = canvas.getContext('2d');

    let redness = 0;
    const redden = (t) => {
        if (redness === 1) return;
        redness = ease(t, 0, CRUMPLE_MS / 3);
        sheet.globalAlpha = redness;
        sheet.drawImage(redSheet, 0, 0, width, height);
    };

    const draw = (t) => {
        redden(t);
        const squeeze = squeezeAt(t);
        const places = corners.map((corner) => placeOf(corner, squeeze));
        const depthOf = (triangle) => triangle.reduce((sum, n) => sum + places[n][2], 0);
        ctx.resetTransform();
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.setTransform(scale, 0, 0, scale, MARGIN * scale, MARGIN * scale);
        [...triangles]
            .sort((a, b) => depthOf(a) - depthOf(b))
            .forEach((triangle) => drawTriangle(ctx, sheet.canvas, { width, height }, triangle.map((n) => corners[n].flat), triangle.map((n) => places[n])));
    };

    return { draw, height: 2 * radius, ms: CRUMPLE_MS, spaceAt, sound: 'crumple' };
};
