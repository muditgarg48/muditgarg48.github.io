"use client";

import { useEffect, useState, useSyncExternalStore } from 'react';
import { isSoundOn, setSoundOn, subscribeSound } from '../../utils/sound';
import './SoundToggle.css';

const HINT_KEY = 'sound-hint-seen';

// An SVG, not a ♪ character: the glyph comes from a fallback font and sits at a different height per device
const SpeakerIcon = ({ on }) => (
    <svg className="st-icon" viewBox="0 0 16 16" aria-hidden="true">
        {/* off: one slash through the whole speaker, with a gap cut around it so it reads over the solid body */}
        <mask id="st-slash-gap">
            <rect width="16" height="16" fill="#fff" />
            <path d="M1.5 1.5l13 13" stroke="#000" strokeWidth="4" />
        </mask>
        <g mask={on ? undefined : 'url(#st-slash-gap)'}>
            <path d="M2 6h3l4-3v10l-4-3H2z" fill="currentColor" />
            <path d="M11 5.5a3.5 3.5 0 0 1 0 5M12.8 3.6a6 6 0 0 1 0 8.8" />
        </g>
        {!on && <path d="M1.5 1.5l13 13" />}
    </svg>
);

const SoundToggle = () => {
    // Server snapshot is "off" so server and client markup match
    const soundOn = useSyncExternalStore(subscribeSound, isSoundOn, () => false);
    const [hint, setHint] = useState(false);

    const dismiss = () => {
        sessionStorage.setItem(HINT_KEY, '1');
        setHint(false);
    };

    // Once per browser session, nudge visitors who haven't turned sound on
    useEffect(() => {
        if (isSoundOn() || sessionStorage.getItem(HINT_KEY)) return undefined;
        const show = setTimeout(() => setHint(true), 1500);
        const hide = setTimeout(dismiss, 9500);
        return () => { clearTimeout(show); clearTimeout(hide); };
    }, []);

    const toggle = () => {
        setSoundOn(!soundOn);
        dismiss();
    };

    return (
        <span className="sound-toggle-wrap">
            <button
                type="button"
                className="sound-toggle"
                onClick={toggle}
                aria-pressed={soundOn}
                aria-label="Sound effects"
            >
                <SpeakerIcon on={soundOn} />
                <span>{soundOn ? 'on' : 'off'}</span>
            </button>
            {hint && (
                <button type="button" className="sound-hint" onClick={toggle}>
                    Turn on sound for the best experience
                </button>
            )}
        </span>
    );
};

export default SoundToggle;
