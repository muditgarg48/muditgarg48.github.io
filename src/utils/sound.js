// Tiny UI sounds, synthesized (Web Audio) but for the paper ones. Off until the visitor turns them on.
const KEY = 'sound';
let ctx = null;

export const isSoundOn = () => typeof window !== 'undefined' && localStorage.getItem(KEY) === 'on';

const listeners = new Set();

export const setSoundOn = (on) => {
    localStorage.setItem(KEY, on ? 'on' : 'off');
    listeners.forEach((fn) => fn());
};

// For useSyncExternalStore
export const subscribeSound = (fn) => {
    listeners.add(fn);
    return () => listeners.delete(fn);
};

// One enveloped oscillator: pitch glides from `from` to `to` Hz over `dur` seconds
const blip = (from, to, dur, type, vol, delay = 0) => {
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(to, t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur);
};

// A filtered burst of white noise (printer, static) around `freq` Hz
let noiseBuffer = null;
const noise = (dur, vol, freq, delay = 0) => {
    if (!noiseBuffer) {
        noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); // 1 s, reused
        const data = noiseBuffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    const t = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    src.buffer = noiseBuffer;
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(t);
    src.stop(t + dur);
};

// Paper can't be faked with noise, so these two are recordings ("Various Paper Sound Effects" by Luckius, CC0,
// opengameart.org/node/127323), fetched ahead: they have to start with the animation, and one plays when the network fails
const PAPER_VOLUME = 0.6; // 0 to 1
const paper = {};
export const loadPaperSounds = () => {
    if (!isSoundOn()) return;
    ctx ??= new AudioContext();
    ['fold', 'crumple'].forEach((name) => {
        paper[name] ??= fetch(`/sounds/${name}.mp3`).then((res) => res.arrayBuffer()).then((data) => ctx.decodeAudioData(data)).catch(() => null);
    });
};
const playPaper = async (name) => {
    loadPaperSounds(); // sound may have been turned on since
    const src = ctx.createBufferSource();
    const gain = ctx.createGain();
    gain.gain.value = PAPER_VOLUME;
    src.buffer = await paper[name];
    src.connect(gain).connect(ctx.destination);
    src.start();
};

const SOUNDS = {
    // Knob detent: a bright snap, then a low body thump
    clunk: () => {
        blip(2400, 1200, 0.012, 'square', 0.04);
        blip(180, 55, 0.09, 'triangle', 0.22, 0.004);
    },
    // Ruler ratchet: a tiny dry tick per notch
    tick: () => blip(1800, 1300, 0.018, 'triangle', 0.07),
    // ALFRED (square waves, to match his pixels). Poked: a two-step 8-bit chirp
    chirp: () => {
        blip(880, 1320, 0.06, 'square', 0.035);
        blip(1320, 1760, 0.07, 'square', 0.035, 0.07);
    },
    // Woken from a doze: a sleepy rising slide
    wake: () => blip(260, 880, 0.22, 'triangle', 0.12),
    // An answer landed and he hops: a quick major arpeggio
    cheer: () => [1047, 1319, 1568].forEach((f, i) => blip(f, f, 0.09, 'square', 0.03, i * 0.08)),
    // Achievement unlocked: a bright two-note bell, rising a fourth, left to ring a little
    unlock: () => {
        blip(988, 988, 0.35, 'triangle', 0.12);
        blip(1319, 1319, 0.6, 'triangle', 0.12, 0.11);
    },
    // Liking a post: a little upward pop
    pop: () => blip(500, 1100, 0.07, 'sine', 0.18),
    // The receipt printing: one chatter per print step (ReceiptEgg.css, 18 steps over 1.8 s), then the stamp at 2 s
    print: () => {
        for (let i = 0; i < 18; i++) noise(0.035, 0.18, i % 2 ? 3500 : 4200, i * 0.1);
        blip(150, 50, 0.12, 'triangle', 0.25, 2.12);
        noise(0.05, 0.2, 800, 2.12);
    },
    // The note folded into a plane, or crumpled, cut to the timing of plane.js and crumple.js
    fold: () => playPaper('fold'),
    crumple: () => playPaper('crumple'),
    // A jump between 404 universes: three stutters of static and a stray digital chirp, over the 300 ms glitch
    glitch: () => {
        [0, 0.05, 0.12].forEach((d) => noise(0.04, 0.15, 800 + Math.random() * 4000, d));
        const f = 300 + Math.random() * 1200;
        blip(f, f * 2, 0.04, 'square', 0.02, 0.08);
    },
};

// Sound is on but the browser hasn't let audio start yet (no click on this page so far)
export const soundBlocked = () => {
    if (!isSoundOn()) return false;
    ctx ??= new AudioContext();
    return ctx.state !== 'running';
};

export const play = (name) => {
    if (!SOUNDS[name] || !isSoundOn()) return;
    ctx ??= new AudioContext();
    if (ctx.state === 'running') {
        SOUNDS[name]?.();
        return;
    }
    // Until the browser allows audio (usually the first click on the page) resume() waits; a sound let through
    // only later, with that click, would be out of place: drop it
    const asked = performance.now();
    ctx.resume()
        .then(() => { if (performance.now() - asked < 200) SOUNDS[name]?.(); })
        .catch(() => {});
};
