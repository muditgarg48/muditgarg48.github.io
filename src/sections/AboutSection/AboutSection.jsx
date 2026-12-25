import { Fragment, useState, useRef } from "react";
import { motion, AnimatePresence } from 'framer-motion';
import './AboutSection.css';
import { useSiteMode } from '../../context/SiteModeContext';

import SectionHeading from "../../components/SectionHeading/SectionHeading";
import RefreshIcon from "../../assets/svg/RefreshIcon";
import { FIGURE } from "../ExperienceSection/journeyUtils";
import { found } from "../../utils/achievements";

const AboutSection = ({ facts, about_me, freelance_about_me, forcedMode }) => {
    const { isFreelance: contextIsFreelance } = useSiteMode();
    const isFreelance = forcedMode ? (forcedMode === 'freelance') : contextIsFreelance;

    return (
        <div id="about-section">
            <div id="about-section-content">
                {isFreelance ? (
                    <FreelanceContent about_me={freelance_about_me} />
                ) : (
                    <RecruiterContent about_me={about_me} facts={facts} />
                )}
            </div>
        </div>
    );
};

// ==================== README (both modes) ====================

const host = (url) => url.replace(/^(https?:\/\/|mailto:)(www\.)?/, '').replace(/\/$/, '');

const Figures = ({ text }) => text.split(FIGURE).map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : <Fragment key={i}>{part}</Fragment>));

// "[1]" in a line points at its links by position; it becomes the link itself. Links nothing points at trail the line.
const Linked = ({ text, links = [] }) => {
    const used = new Set();
    const parts = text.split(/\[(\d+)\]/).map((part, i) => {
        if (i % 2 === 0) return <Figures key={i} text={part} />;
        const url = links[part - 1];
        if (!url) return `[${part}]`;
        used.add(url);
        return <Ref key={i} url={url} />;
    });
    const rest = links.filter((url) => !used.has(url));
    return <>{parts}{rest.map((url) => <Fragment key={url}> <Ref url={url} /></Fragment>)}</>;
};

const Ref = ({ url }) => (
    <a className="about-ref" href={url} target="_blank" rel="noreferrer">{host(url)}<span aria-hidden="true">&nbsp;↗</span></a>
);

// `$ cmd` over a block; the heading's real name is for screen readers
const Cmd = ({ cmd, label, as: Tag = 'h3' }) => (
    <Tag className="about-cmd">
        <span aria-hidden="true"><span className="about-cmd-prompt">$</span> {cmd}</span>
        <span className="about-sr">{label}</span>
    </Tag>
);

// plain: freelance mode, read by clients (design.md §18), so no `$ cat`, no file names
const Readme = ({ about, sectionName, plain }) => {
    const { intro_para, outer_para, portrait_link, my_quote, basic_info = [] } = about;
    // Small screens: the portrait waits off to the right, like the journey's globe. A swipe left (or the tab) slides it
    // in, a swipe right, the tab or a tap on the README slides it back. Vertical scrolling is left alone.
    const [portraitOpen, setPortraitOpen] = useState(false);
    const touchRef = useRef(null);
    const onTouchStart = (e) => { touchRef.current = [e.touches[0].clientX, e.touches[0].clientY]; };
    const onTouchEnd = (e) => {
        if (!touchRef.current) return;
        const dx = e.changedTouches[0].clientX - touchRef.current[0];
        const dy = e.changedTouches[0].clientY - touchRef.current[1];
        touchRef.current = null;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) setPortraitOpen(dx < 0);
    };

    return (
        <>
            <SectionHeading section_name={sectionName} />
            <div className={`about-readme${portraitOpen ? ' is-portrait-open' : ''}`} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
                <div className="about-prose" onClickCapture={(e) => { if (portraitOpen) { e.preventDefault(); e.stopPropagation(); setPortraitOpen(false); } }}>
                    {!plain && <Cmd cmd="cat README.md" label="Introduction" />}
                    <p className="about-lead"><Figures text={intro_para.trim()} /></p>
                    {my_quote && (
                        <blockquote className="about-quote">
                            <p>{my_quote}</p>
                        </blockquote>
                    )}
                    {outer_para && <p className="about-outro">{outer_para}</p>}
                </div>

                <figure className="about-portrait">
                    {!plain && <figcaption aria-hidden="true">portrait.jpg</figcaption>}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={portrait_link} alt="Portrait of Mudit Garg" loading="lazy" decoding="async" />
                </figure>

                {/* only on small screens */}
                <button
                    type="button"
                    className="about-peek"
                    aria-expanded={portraitOpen}
                    aria-label={portraitOpen ? (plain ? 'Back to the text' : 'Back to the README') : 'Show the portrait'}
                    onClick={() => setPortraitOpen(!portraitOpen)}
                >
                    <span aria-hidden="true">{plain ? (portraitOpen ? 'About' : 'Photo') : (portraitOpen ? 'README.md' : 'portrait.jpg')}</span>
                </button>

                {basic_info.length > 0 && (
                    <dl className="about-facts">
                        {basic_info.map(({ title, content, footer }) => (
                            <div key={title}>
                                <dt>{title}</dt>
                                <dd>
                                    {content}
                                    {footer && <span className="about-facts-note">{footer}</span>}
                                </dd>
                            </div>
                        ))}
                    </dl>
                )}
            </div>
        </>
    );
};

// ==================== RECRUITER MODE ====================

const RecruiterContent = ({ about_me, facts }) => (
    <>
        <Readme about={about_me} sectionName="ABOUT" />
        <Processes currently={about_me.currently} concluded={about_me.recently_concluded} />
        {facts?.length > 0 && <Fortune facts={facts} />}
    </>
);

// What's going on: `ps`, running first, then what recently exited
const Processes = ({ currently = [], concluded = [] }) => {
    const rows = [
        ...currently.map((item) => ({ ...item, state: 'running' })),
        ...concluded.map((item) => ({ ...item, state: 'exited' })),
    ];
    if (rows.length === 0) return null;

    return (
        <section className="about-block" aria-label="What I'm up to">
            <Cmd cmd="ps --all" label="Currently, and recently concluded" />
            <ol className="about-ps">
                {rows.map((item) => (
                    <li key={item.text} className={`about-ps-row is-${item.state}`}>
                        <p className="about-ps-head">
                            <span className="about-ps-dot" aria-hidden="true" />
                            {item.name && <span className="about-ps-name">{item.name}</span>}
                            <span className="about-ps-state">{item.state === 'running' ? 'running' : 'exited 0'}</span>
                        </p>
                        <p className="about-ps-text"><Linked text={item.text} links={item.links} /></p>
                    </li>
                ))}
            </ol>
        </section>
    );
};

// Did you know: one fact at a time, `fortune` draws another
const Fortune = ({ facts }) => {
    const [index, setIndex] = useState(0);
    const next = () => {
        const shown = facts.length < 2 ? index : (index + 1 + Math.floor(Math.random() * (facts.length - 1))) % facts.length;
        found('fortunes', index, facts.length);
        found('fortunes', shown, facts.length);
        setIndex(shown);
    };

    return (
        <section className="about-block" aria-label="Did you know">
            <div className="about-fortune-head">
                <Cmd cmd="fortune" label="Did you know" />
                <p className="about-fortune-more">
                    <button type="button" className="about-run" onClick={next}>
                        <span className="about-run-prompt" aria-hidden="true">&gt;</span>
                        <RefreshIcon size={14} className="about-run-icon" />
                        fortune<span className="about-sr"> (another fact)</span>
                    </button>
                    <span className="about-muted">{index + 1} of {facts.length}</span>
                </p>
            </div>
            <div className="about-fortune">
                <AnimatePresence mode="wait" initial={false}>
                    <motion.p
                        key={index}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        aria-live="polite"
                    >
                        {facts[index]}
                    </motion.p>
                </AnimatePresence>
            </div>
        </section>
    );
};

// ==================== FREELANCE MODE ====================

// Clients read this (design.md §18): the same README, in plain words (services are their own section)
const FreelanceContent = ({ about_me }) => {
    if (!about_me) {
        return null;
    }

    // Credentials read as the README's facts row: what over the value, where it's from as the note
    const credentials = (about_me.credentials ?? []).map(({ title, value, institution }) => ({ title, content: value, footer: institution }));

    return <Readme about={{ ...about_me, basic_info: credentials }} sectionName="ABOUT ME" plain />;
};

export default AboutSection;