import { ease } from './paper';

// The note folded into a paper dart, the way it's really folded: (1) in half and open again, (2) both front corners to
// the centre crease, (3) the new slanted edges to it too, (4) in half, (5) the wings down, then up level.
// Every crease runs through the nose, so each half of the sheet is 8 facets fanned round it, and a facet's place is just
// the folds between it and the centre, one after the other. Each facet shows its own piece of the note, or of its back.

const FOLD_MS = 3300;
const MAX_LENGTH = 540;
const OVERLAP = 0.7; // px: facets run this far over their creases, or the page shows through the seams

const WING = 7; // deg off the centre crease: what's under it is the keel
// The creases of one half, from the centre out. The wing fold goes through every layer lying there by then, so it
// leaves four of them.
const CREASES = [0, WING, 22.5, 45 - WING, 45, 45 + WING, 67.5, 90 - WING, 90];
const foldsOf = ({ crease, half, wing, corner, edge }, side) => [half + (side > 0 ? crease : 0), -wing, edge, wing, corner, -wing, -edge, wing];
// Once folded, the facets lie in two stacks, keel and wing: how high each one is in its own
const LAYER = [0, 0, 3, 3, 2, 2, 1, 1];
const IS_WING = [false, true, true, false, false, true, true, false];

const rad = (deg) => (deg * Math.PI) / 180;
const deg = (radians) => (radians * 180) / Math.PI;
const mix = (a, b, x) => a + (b - a) * x;

const poseAt = (t) => ({
    crease: 165 * (ease(t, 250, 600) - ease(t, 600, 950)), // the near half over the other, and back
    half: 84 * ease(t, 2050, 2500),
    corner: 178 * ease(t, 950, 1450),
    edge: 177 * ease(t, 1450, 2000),
    wing: 150 * ease(t, 2450, 2850) - 56 * ease(t, 2850, 3250),
    tilt: mix(32 * ease(t, 0, 500), 42, ease(t, 1900, 3000)),
    turn: ease(t, 1900, 2900), // to its final heading
    away: ease(t, 0, 700), // from the note's place and size to the plane's
});
const spaceAt = (t) => 1 - ease(t, 2000, 3000);
const liveryOpacityAt = (t) => ease(t, 3000, 3250);

const div = (className, parent) => {
    const el = document.createElement('div');
    el.className = className;
    parent.append(el);
    return el;
};

// The flat note, measured from the nose: at the end of its longer side, the right or the top.
// side: 1 is the half nearer to us at the end, -1 the other
const sheetOf = (note) => {
    const width = note.offsetWidth;
    const height = note.offsetHeight;
    const isWide = width >= height;
    const length = isWide ? width : height;
    const halfWidth = (isWide ? height : width) / 2;
    const nose = isWide ? [width, halfWidth] : [halfWidth, 0];
    const at = (along, out, side) => (isWide ? [nose[0] - along, nose[1] + side * out] : [nose[0] + side * out, nose[1] + along]);
    const ray = (angle, side) => {
        const [x, y] = at(Math.cos(rad(angle)), Math.sin(rad(angle)), side);
        return [x - nose[0], y - nose[1]];
    };
    return { width, height, isWide, length, halfWidth, nose, at, ray };
};

const outlineOf = ({ length, halfWidth, at }, i, side) => {
    const [from, to] = [CREASES[i], CREASES[i + 1]];
    const backCorner = deg(Math.atan2(halfWidth, length));
    const whereRayEnds = (angle) => {
        const slope = Math.tan(rad(angle));
        return angle < 90 && slope * length <= halfWidth ? [length, slope * length] : [halfWidth / slope, halfWidth];
    };
    const movedOver = ([along, out], angle, by) => [along - by * Math.sin(rad(angle)), out + by * Math.cos(rad(angle))];
    return [
        movedOver([0, 0], from, -OVERLAP),
        movedOver(whereRayEnds(from), from, -OVERLAP),
        ...(from < backCorner && backCorner < to ? [[length, halfWidth]] : []),
        movedOver(whereRayEnds(to), to, OVERLAP),
        movedOver([0, 0], to, OVERLAP),
    ].map(([along, out]) => at(along, out, side));
};

const createFacet = (layer, note, sheet, i, side) => {
    const outline = outlineOf(sheet, i, side);
    const el = div('dibs-facet', layer);
    const clip = outline.map(([x, y]) => `${x.toFixed(2)}px ${y.toFixed(2)}px`).join(', ');
    el.style.cssText = `width: ${sheet.width}px; height: ${sheet.height}px; clip-path: polygon(${clip})`;

    const front = note.cloneNode(true); // what was typed and picked comes along
    front.querySelectorAll('[name]').forEach((field) => field.removeAttribute('name'));
    el.append(front);
    const back = div('dibs-facet-back', el);
    const shade = div('dibs-facet-shade', el);

    // Facets in one stack are compared at the same spot of it, so only their layers decide
    const [dx, dy] = sheet.ray((CREASES[i] + CREASES[i + 1]) / 2, side);
    const probe = new DOMPoint(sheet.nose[0] + dx * sheet.halfWidth, sheet.nose[1] + dy * sheet.halfWidth);
    return { side, i, outline, el, front, back, shade, probe };
};

// Where one half's 8 facets are: each is folded along with every one before it
const placesOf = ({ nose, ray }, pose, side) => {
    const [ax, ay] = ray(0, side);
    const [bx, by] = ray(10, side);
    const towardsUs = Math.sign(ax * by - ay * bx);
    const place = new DOMMatrix().translate(...nose);
    return foldsOf(pose, side).map((fold, i) => {
        place.rotateAxisAngleSelf(...ray(CREASES[i], side), 0, towardsUs * fold);
        return place.translate(-nose[0], -nose[1]);
    });
};

const cameraAt = ({ isWide, length, at }, pose, start, end) => {
    const lens = new DOMMatrix();
    lens.m34 = -1 / 1600;
    const pivot = at(mix(length / 2, length * 0.55, pose.turn), 0, 1);
    return new DOMMatrix()
        .translate(mix(start.x, end.x, pose.away), mix(start.y, end.y, pose.away))
        .multiply(lens)
        .rotateAxisAngle(0, 0, 1, -16 * pose.turn)
        .rotateAxisAngle(1, 0, 0, pose.tilt)
        .rotateAxisAngle(0, 0, 1, isWide ? 0 : 90 * pose.turn)
        .scale(mix(start.scale, end.scale, pose.away))
        .translate(-pivot[0], -pivot[1]);
};

const finishedBox = (sheet, facets, scale) => {
    const pose = poseAt(FOLD_MS);
    const camera = cameraAt(sheet, pose, { x: 0, y: 0, scale }, { x: 0, y: 0, scale });
    const corners = facets.flatMap(({ side, i, outline }) => {
        const place = camera.multiply(placesOf(sheet, pose, side)[i]);
        return outline.map(([x, y]) => {
            const p = place.transformPoint(new DOMPoint(x, y));
            return [p.x / p.w, p.y / p.w];
        });
    });
    const [xs, ys] = [corners.map(([x]) => x), corners.map(([, y]) => y)];
    const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    return { height: bottom - top, centre: [(left + right) / 2, (top + bottom) / 2] };
};

// Shows the side that faces us, lit from over our left shoulder
const light = ({ front, back, shade }, { m31, m32, m33 }) => {
    const isFrontUp = m33 >= 0;
    const brightness = ((isFrontUp ? 1 : -1) * (-0.25 * m31 - 0.45 * m32 + 0.86 * m33)) / Math.hypot(m31, m32, m33) / 0.86;
    front.style.visibility = isFrontUp ? 'visible' : 'hidden';
    back.style.visibility = isFrontUp ? 'hidden' : 'visible';
    shade.style.opacity = Math.min(Math.max((1 - brightness) * 0.45, 0), 0.38);
};

// y: where down the note the plane ends up
export const createPlane = ({ stage, note, y }) => {
    const layer = stage.querySelector('.dibs-facets');
    const livery = stage.querySelector('.dibs-livery');
    const sheet = sheetOf(note);
    layer.replaceChildren();
    const facets = [1, -1].flatMap((side) => LAYER.map((_, i) => createFacet(layer, note, sheet, i, side)));

    const scale = Math.min(MAX_LENGTH, sheet.width * 0.92) / sheet.length;
    const { height, centre } = finishedBox(sheet, facets, scale);
    const end = { x: -centre[0], y: y - centre[1], scale };

    livery.style.setProperty('--sheet', `${sheet.length}px`);
    const [wx, wy] = sheet.ray((WING + 22.5) / 2, 1);
    const towardsNose = deg(Math.atan2(-wy, -wx));

    // start: where the flat sheet is at t = 0; the note's own place, or (replayed) the plane's
    const draw = (t, start = { x: 0, y: sheet.height / 2, scale: 1 }) => {
        const pose = poseAt(t);
        const camera = cameraAt(sheet, pose, start, end);
        const places = { 1: placesOf(sheet, pose, 1), '-1': placesOf(sheet, pose, -1) };
        facets
            .map((facet) => {
                const { side, i, el, probe } = facet;
                const place = camera.multiply(places[side][i]);
                const stack = camera.multiply(places[side][IS_WING[i] ? 1 : 0]);
                el.style.transform = place.toString();
                light(facet, place);
                return { el, depth: place.transformPoint(probe).z + LAYER[i] * 2 * Math.sign(stack.m33) };
            })
            .sort((a, b) => a.depth - b.depth)
            .forEach(({ el }, z) => { el.style.zIndex = z; });
        livery.style.opacity = liveryOpacityAt(t);
        livery.style.transform = camera.multiply(places[1][1]).translate(...sheet.nose).rotate(towardsNose).toString();
    };

    const flat = { x: 0, y, scale: Math.min(scale, height / sheet.height) };
    return { draw, height, flat, ms: FOLD_MS, spaceAt, sound: 'fold' };
};
