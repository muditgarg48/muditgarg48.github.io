// ALFRED's rules: given what the chat is doing, where he should be and what he does there.
// One action at a time; walking is an action of its own. design.md §17 has the full table.
import { useEffect, useRef, useState } from 'react';
import { SPOTS, SPEED, TIMING, pickIdle } from './actions';

const rand = (min, max) => min + Math.random() * (max - min);

// What the chat's state asks of him. Only two places are fixed: the desk (input active) and where he sleeps.
const modeOf = (state, cheer) => {
  if (state === 'sleeping' || state === 'offline') return 'asleep'; // server down: asleep under the rule
  if (state === 'thinking') return 'pace';
  if (cheer) return 'cheer'; // an answer just landed
  if (state === 'ready' || state === 'typing') return 'desk'; // input active: at the left, laptop open
  if (state === 'sorry') return 'sulk';
  return 'free'; // anything goes: easter eggs, strolls, anywhere
};

// state: the chat's state (ChatWindow) · cheer: an answer just landed · activity: changes on every keystroke ·
// poke: changes on every click (a greeting) · walker: useWalker()
export const useBrain = ({ state, cheer, activity, poke, walker }) => {
  const mode = modeOf(state, cheer);
  const [action, setAction] = useState(mode === 'asleep' ? 'asleep' : 'stand');
  const [atDesk, setAtDesk] = useState(false);
  const [dozing, setDozing] = useState(false);
  const firstEgg = useRef(true);
  const handledPoke = useRef(poke);
  const greetUntil = useRef(0);
  const { walkTo, stopHere, msLeft, setFacing, xRef } = walker;

  // Dozing: nothing happening for a while (no change, keystroke or click), in the open or at the desk.
  // The last few seconds before it, a countdown (dozeAt: when he'll nod off; 0 when not counting).
  const canDoze = mode === 'free' || mode === 'desk';
  const [dozeAt, setDozeAt] = useState(0);
  useEffect(() => {
    const ms = mode === 'desk' ? TIMING.deskDoze : TIMING.idleDoze;
    const wake = setTimeout(() => {
      setDozing(false);
      setDozeAt(0);
    }, 0);
    const warn = canDoze ? setTimeout(() => setDozeAt(Date.now() + TIMING.countdown), ms - TIMING.countdown) : null;
    const doze = canDoze ? setTimeout(() => setDozing(true), ms) : null;
    return () => {
      clearTimeout(wake);
      clearTimeout(warn);
      clearTimeout(doze);
    };
  }, [mode, canDoze, poke, activity]);
  const isDozing = dozing && canDoze;

  useEffect(() => {
    const timers = [];
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const act = (name, ms, then) => {
      setAction(name);
      if (then) later(then, ms);
    };
    const walk = (target, speed, then) => {
      setAction('walk');
      later(then, walkTo(target, speed));
    };

    // Easter eggs, one after another, with standing about in between
    let last = null;
    const rest = () => act('stand', rand(...TIMING.rest), idle);
    const idle = () => {
      const next = pickIdle(last);
      last = next.name;
      if (next.name === 'walk') walk(rand(...SPOTS.range), SPEED.stroll, rest);
      else act(next.name, rand(...next.ms), rest);
    };

    const plan = () => {
      if (mode !== 'desk') setAtDesk(false);
      if (isDozing) {
        stopHere();
        act('doze');
        return;
      }
      switch (mode) {
        case 'asleep':
          stopHere();
          act('asleep');
          break;
        case 'desk': {
          const arrive = () => {
            setFacing(1);
            setAtDesk(true);
            act('desk');
          };
          // Already there or on his way (e.g. the text went from empty to typed): let that walk finish
          if (xRef.current === SPOTS.desk) {
            if (msLeft() > 0) setAction('walk');
            later(arrive, msLeft());
          } else walk(SPOTS.desk, SPEED.hurry, arrive);
          break;
        }
        case 'pace': {
          // Back and forth around where he is
          const centre = Math.min(0.7, Math.max(0.2, xRef.current));
          const stride = (to) => {
            act('pace');
            later(() => stride(to > centre ? centre - 0.12 : centre + 0.12), walkTo(to, SPEED.pace) + 350);
          };
          stride(centre + 0.12);
          break;
        }
        case 'cheer':
          stopHere();
          act('cheer');
          break;
        case 'sulk':
          stopHere();
          act('sulk');
          break;
        default:
          // The first idle moment always brings out the headphones, and quickly, so people notice there's more
          if (firstEgg.current) {
            act('stand', rand(...TIMING.firstEgg), () => {
              firstEgg.current = false;
              act('headphones', rand(7000, 10000), rest);
            });
          } else rest();
      }
    };

    // A click: whatever he's doing, he stops, tips his hat, then carries on
    const greeting = poke !== handledPoke.current;
    handledPoke.current = poke;
    const greetLeft = Math.max(0, greetUntil.current - Date.now());
    later(() => {
      if (greeting && mode !== 'asleep') {
        greetUntil.current = Date.now() + TIMING.greet;
        stopHere();
        act('greet', TIMING.greet, plan);
      } else if (greetLeft > 0) later(plan, greetLeft); // a greeting is under way: let it finish
      else plan();
    }, 0);

    return () => timers.forEach(clearTimeout);
  }, [mode, isDozing, poke, walkTo, stopHere, msLeft, setFacing, xRef]);

  return { action, atDesk, dozeAt: canDoze ? dozeAt : 0 };
};
