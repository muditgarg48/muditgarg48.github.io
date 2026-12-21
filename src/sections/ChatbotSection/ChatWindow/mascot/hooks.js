// Small motion hooks for ALFRED's butler. None of them decide what he does (that's useBrain.js);
// they only move him, count beats, and play the little set pieces.
import { useCallback, useEffect, useRef, useState } from 'react';
import { COLS, PX, LAPTOP_TEXT_MAX } from './sprites';
import { TIMING } from './actions';

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Beats since `key` last changed, every `ms`, while active (0 otherwise, and under reduced motion)
export const useTicker = (active, ms, key) => {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!active || reducedMotion()) return undefined;
    const start = Date.now();
    const id = setInterval(() => setN(Math.floor((Date.now() - start) / ms)), ms / 2);
    return () => clearInterval(id);
  }, [active, ms, key]);
  return active ? n : 0;
};

// True for `on` ms every `min`–`max` ms while active: blinks, glances
export const useFlicker = (active, min, max, on) => {
  const [lit, setLit] = useState(false);
  useEffect(() => {
    if (!active) return undefined;
    let id;
    const next = () => {
      id = setTimeout(() => {
        setLit(true);
        id = setTimeout(() => {
          setLit(false);
          next();
        }, on);
      }, min + Math.random() * (max - min));
    };
    next();
    return () => clearTimeout(id);
  }, [active, min, max, on]);
  return active && lit;
};

// His position on the rule (0–1) and his legs. walkTo glides him there at `speed` px/s and returns the ms it takes.
export const useWalker = (start) => {
  const trackRef = useRef(null);
  const spriteRef = useRef(null);
  const xRef = useRef(start);
  const arriveAt = useRef(0);
  const stopTimer = useRef(0);
  const [x, setX] = useState(start);
  const [dur, setDur] = useState(0);
  const [walking, setWalking] = useState(false);
  const [facing, setFacing] = useState(-1);
  const [step, setStep] = useState(0);

  const walkTo = useCallback((target, speed) => {
    clearTimeout(stopTimer.current);
    const from = xRef.current;
    const width = (trackRef.current?.clientWidth ?? 300) - COLS * PX;
    const ms = reducedMotion() ? 0 : ((Math.abs(target - from) * width) / speed) * 1000;
    xRef.current = target;
    arriveAt.current = Date.now() + ms;
    if (Math.abs(target - from) > 0.01) setFacing(target > from ? 1 : -1);
    setDur(ms / 1000);
    setX(target);
    setWalking(ms > 50);
    stopTimer.current = setTimeout(() => setWalking(false), ms);
    return ms;
  }, []);

  // Stop exactly where he is, even mid-stride
  const stopHere = useCallback(() => {
    clearTimeout(stopTimer.current);
    const track = trackRef.current;
    const sprite = spriteRef.current;
    if (track && sprite) {
      const span = track.clientWidth - COLS * PX;
      const here = span > 0 ? (sprite.getBoundingClientRect().left - track.getBoundingClientRect().left) / span : xRef.current;
      xRef.current = Math.min(1, Math.max(0, here));
    }
    arriveAt.current = 0;
    setDur(0);
    setX(xRef.current);
    setWalking(false);
  }, []);

  // ms until the current walk ends (0 when standing)
  const msLeft = useCallback(() => Math.max(0, arriveAt.current - Date.now()), []);

  useEffect(() => () => clearTimeout(stopTimer.current), []);

  useEffect(() => {
    if (!walking) return undefined;
    const id = setInterval(() => setStep((s) => s ^ 1), 150);
    return () => clearInterval(id);
  }, [walking]);

  return { trackRef, spriteRef, xRef, x, dur, walking, facing, setFacing, step, walkTo, stopHere, msLeft };
};

// An answer landing (thinking → anything but an error): a hop, and a lightbulb for a moment
export const useCheer = (state) => {
  const [cheer, setCheer] = useState(false);
  const [bulb, setBulb] = useState(false);
  const prev = useRef(state);
  useEffect(() => {
    const was = prev.current;
    prev.current = state;
    if (was !== 'thinking' || state === 'sorry') return undefined;
    const timers = [
      setTimeout(() => {
        setCheer(true);
        setBulb(true);
      }, 0),
      setTimeout(() => setBulb(false), TIMING.bulb),
      setTimeout(() => setCheer(false), TIMING.cheer),
    ];
    return () => timers.forEach(clearTimeout);
  }, [state]);
  return { cheer, bulb };
};

// Seconds left until `at`, to a tenth, ticking every 100ms until 0. Kept in its own little component (Countdown)
// so only the number re-renders, not the whole butler.
export const useTenths = (at) => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (t >= at) clearInterval(id);
    }, 100);
    return () => clearInterval(id);
  }, [at]);
  return Math.max(0, Math.ceil((at - now) / 100) / 10);
};

// A line beside him for TIMING.hello ms. said: { text, n } (n restarts the fade-in for a new line) or null
export const useSay = () => {
  const [said, setSaid] = useState(null);
  const timer = useRef(0);
  const say = useCallback((text) => {
    clearTimeout(timer.current);
    setSaid((s) => ({ text, n: (s?.n ?? 0) + 1 }));
    timer.current = setTimeout(() => setSaid(null), TIMING.hello);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);
  return [said, say];
};

// The warp (CSS does the motion): when he goes from under the rule to up, onRisen() once he's fully out
export const useWarp = (under, onRisen) => {
  const was = useRef(under);
  useEffect(() => {
    const rising = was.current && !under;
    was.current = under;
    if (!rising) return undefined;
    const id = setTimeout(onRisen, reducedMotion() ? 0 : TIMING.warp);
    return () => clearTimeout(id);
  }, [under, onRisen]);
};

// The laptop steps one frame at a time toward `target` (0 none · 1 shut · 2 half · 3 open), so it never jumps.
// Text appears on its screen only while `typing`; otherwise the screen is blank.
export const useLaptop = (target, typing) => {
  const [stage, setStage] = useState(0);
  const [typed, setTyped] = useState(0);

  useEffect(() => {
    if (stage === target) return undefined;
    const opening = target > stage;
    const id = setTimeout(() => setStage(stage + (opening ? 1 : -1)), opening ? 110 : 70);
    return () => clearTimeout(id);
  }, [stage, target]);

  useEffect(() => {
    if (!typing || stage !== 3) return undefined;
    const id = setInterval(() => setTyped((n) => (n >= LAPTOP_TEXT_MAX + 2 ? 0 : n + 1)), 170);
    return () => clearInterval(id);
  }, [typing, stage]);

  return { stage, typed: typing ? typed : 0 };
};
