"use client";

import { useState } from 'react';
import FooterScene from '../BlogsSection/FooterScene';
import { useSitePaneWidth } from '../../hooks/sitePane';
import { workshop, desk, studio, tinted, DESK_W, ROWS, FPS } from './scenes';
import './FreelanceEnding.css';

// The freelance page's end, right under About me (the recruiter page ends on the blog wall's city).
// Wide panes get the desk and the workshop side by side as one scene; narrow ones get tabs between the two.
const WIDE = 1000; // site-pane px
const ENDINGS = {
    studio: { caption: 'Where all of the above happens. Nothing leaves unchecked.', scene: studio, minCols: 140, toHtml: tinted, wide: true },
    workshop: { caption: 'Now you know me. Nothing leaves my workshop unchecked.', scene: workshop, wide: false },
    desk: { caption: 'Where all of the above happens. ALFRED supervises.', scene: desk, minCols: DESK_W, toHtml: tinted, wide: false },
};

const FreelanceEnding = () => {
    const wide = useSitePaneWidth() >= WIDE;
    const tabs = Object.keys(ENDINGS).filter((name) => ENDINGS[name].wide === wide);
    const [chosen, setPick] = useState(null);
    const pick = tabs.includes(chosen) ? chosen : tabs[0];
    const { caption, scene, minCols, toHtml } = ENDINGS[pick];

    return (
        <section className="freelance-ending" aria-label="Thanks for reading">
            {tabs.length > 1 && (
                <div className="ending-picker">
                    {tabs.map((name) => (
                        <button key={name} type="button" className={name === pick ? 'is-on' : undefined} aria-pressed={name === pick} onClick={() => setPick(name)}>{name}</button>
                    ))}
                </div>
            )}
            <p className="ending-caption">{caption}</p>
            <FooterScene scene={scene} rows={ROWS} fps={FPS} minCols={minCols} toHtml={toHtml} />
        </section>
    );
};

export default FreelanceEnding;
