import { useEffect, useState, memo } from 'react';

// ALFRED's own spinner: he flicks through the shell's punctuation, as if running commands on Mudit's
// machine (the site's metaphor), then a verb with a light sweeping through it. Plain ASCII, so Geist Mono
// draws every frame at one width.
const GLYPHS = ['>', '$', '~', '/', '*', '#', '&', '|'];

// Real words, picked for a butler going through a filesystem
const VERBS = [
  'Buttling',        // to act as a butler
  'Valeting',
  'Cogitating',
  'Excogitating',    // to think something out in full
  'Lucubrating',     // to study laboriously, by lamplight
  'Cerebrating',
  'Ruminating',
  'Woolgathering',   // idle daydreaming
  'Fossicking',      // rummaging about for something
  'Ferreting',
  'Riffling',        // flicking through pages
  'Spelunking',
  'Grepping',
  'Collating',
  'Perusing',
  'Sleuthing',
  'Divining',
  'Burnishing',
  'Decanting',
  'Percolating',
  'Confabulating',   // to chat, informally
  'Marshalling',
  'Unspooling',
  'Concocting',
];

const pickVerb = (current) => {
  let next = current;
  while (next === current) next = VERBS[Math.floor(Math.random() * VERBS.length)];
  return next;
};

const ThinkingLine = () => {
  const [glyph, setGlyph] = useState(0);
  const [verb, setVerb] = useState(() => pickVerb());

  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const spin = still ? null : setInterval(() => setGlyph((i) => (i + 1) % GLYPHS.length), 140);
    const swap = setInterval(() => setVerb(pickVerb), 2800);
    return () => {
      clearInterval(spin);
      clearInterval(swap);
    };
  }, []);

  return (
    <p className="alfred-thinking">
      {/* One steady announcement; the spinning verbs would be noise to a screen reader */}
      <span className="alfred-sr-only">A.L.F.R.E.D. is thinking</span>
      <span className="alfred-thinking-glyph" aria-hidden="true">{GLYPHS[glyph]}</span>
      <span className="alfred-thinking-verb" aria-hidden="true">
        {[...`${verb}…`].map((ch, i) => (
          // The sweep is one animation, offset per letter
          <span key={`${verb}-${i}`} style={{ '--i': i }}>{ch}</span>
        ))}
      </span>
    </p>
  );
};

export default memo(ThinkingLine);
