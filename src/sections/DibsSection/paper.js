import { play as playSound } from '../../utils/sound';

// What the plane (plane.js) and the ball (crumple.js) share: turning the note into paper, and its space on the page.
// A paper is { draw(t), height, ms, spaceAt(t), sound }; spaceAt is how much of the note's space is still open, 1 to 0.

const GAP = 16; // px over and under the paper
const EDGE = 120; // px it stays away from the note's top and bottom

export const isStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const ease = (t, from, to) => {
    const x = Math.min(Math.max((t - from) / (to - from), 0), 1);
    return x * x * (3 - 2 * x);
};

const animate = (show, ms) => new Promise((resolve) => {
    const start = performance.now();
    const step = (now) => {
        const t = Math.min(Math.max(now - start, 0), ms);
        show(t);
        if (t < ms) requestAnimationFrame(step);
        else resolve();
    };
    requestAnimationFrame(step);
});

// The page scrolls by as much as the paper moves up, so on screen it stays put and everything else closes in on it
const setSpace = (stage, open, { rise, noteHeight, paperHeight }) => {
    const before = parseFloat(stage.style.getPropertyValue('--shift')) || 0;
    const shift = Math.round(rise * (open - 1)); // whole px: the browser rounds each scroll, which would add up to a drift
    const scroll = () => stage.closest('.site-pane')?.scrollBy({ top: shift - before, behavior: 'instant' });
    stage.style.setProperty('--shift', `${shift}px`);
    // Scroll before the page gets shorter (or after it gets taller), or its end would cut the scroll short
    if (shift < before) scroll();
    stage.style.height = `${paperHeight + (noteHeight - paperHeight) * open}px`;
    if (shift > before) scroll();
};

// On a phone the note is taller than the screen
const middleOfVisible = (note) => {
    const { top, bottom, height } = note.getBoundingClientRect();
    const middle = (Math.max(top, 0) + Math.min(bottom, window.innerHeight)) / 2 - top;
    return Math.min(Math.max(middle, EDGE), height - EDGE);
};

export const turnInto = async (createPaper, stage, note) => {
    const y = middleOfVisible(note);
    const paper = createPaper({ stage, note, y });
    const room = {
        rise: y - paper.height / 2 - GAP,
        noteHeight: note.offsetHeight,
        paperHeight: paper.height + 2 * GAP + stage.querySelector('.dibs-tryit').offsetHeight,
    };
    const show = (t) => {
        paper.draw(t);
        setSpace(stage, paper.spaceAt(t), room);
    };
    if (isStill()) {
        show(paper.ms);
    } else {
        show(0);
        playSound(paper.sound);
        await animate(show, paper.ms);
    }
    return { ...paper, room };
};

export const reopen = async (stage, { room }, ms) => {
    await animate((t) => setSpace(stage, t / ms, room), ms);
    stage.style.height = '';
};

export const replay = ({ draw, flat, ms, sound }) => {
    playSound(sound);
    return animate((t) => draw(t, flat), ms);
};
