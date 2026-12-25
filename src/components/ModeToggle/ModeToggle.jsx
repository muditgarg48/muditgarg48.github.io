"use client";

import { useSiteMode } from '../../context/SiteModeContext';
import { MODE_LABELS } from '../../config/siteMode';
import { play } from '../../utils/sound';
import './ModeToggle.css';

const OTHER = { recruiter: 'freelance', freelance: 'recruiter' };

// A selector knob, like an amp's channel switch: the two words either side, an LED over the live one,
// and the knob turning between two detents
const ModeToggle = () => {
    const { mode, toggleMode } = useSiteMode();

    return (
        <button
            type="button"
            className="mode-toggle"
            onClick={() => { play('clunk'); toggleMode(); }}
            aria-label={`Showing ${MODE_LABELS[mode]}. Switch to ${MODE_LABELS[OTHER[mode]]}`}
        >
            <span className={`mt-word${mode === 'recruiter' ? ' is-on' : ''}`}>{MODE_LABELS.recruiter}</span>
            <span className="mt-knob" aria-hidden="true"><span className="mt-knob-cap" /></span>
            <span className={`mt-word${mode === 'freelance' ? ' is-on' : ''}`}>{MODE_LABELS.freelance}</span>
        </button>
    );
};

export default ModeToggle;
