import { Fragment, useState, useRef } from "react";
import { motion, AnimatePresence } from 'framer-motion';
import './AboutSection.css';
import { useSiteMode } from '../../context/SiteModeContext';

import SectionHeading from "../../components/SectionHeading/SectionHeading";
import RefreshIcon from "../../assets/svg/RefreshIcon";
import { FIGURE } from "../ExperienceSection/journeyUtils";

const AboutSection = ({ facts, about_me, freelance_about_me, freelance_services, forcedMode }) => {
    const { isFreelance: contextIsFreelance } = useSiteMode();
    const isFreelance = forcedMode ? (forcedMode === 'freelance') : contextIsFreelance;

    return (
        <div id="about-section">
            <div id="about-section-content">
                {isFreelance ? (
                    <FreelanceContent about_me={freelance_about_me} services={freelance_services} />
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
    const next = () => setIndex((i) => (facts.length < 2 ? i : (i + 1 + Math.floor(Math.random() * (facts.length - 1))) % facts.length));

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

// Clients read this (design.md §18): the same README, in plain words, then services
const FreelanceContent = ({ about_me, services }) => {
    if (!about_me) {
        return null;
    }

    // Credentials read as the README's facts row: what over the value, where it's from as the note
    const credentials = (about_me.credentials ?? []).map(({ title, value, institution }) => ({ title, content: value, footer: institution }));

    return (
        <>
            <Readme about={{ ...about_me, basic_info: credentials }} sectionName="ABOUT ME" plain />
            {services?.length > 0 && <Services services={services} />}
        </>
    );
};

// A list of services; the chosen one shows its headline, what it is and what it covers (a checklist)
const Services = ({ services }) => {
    const [active, setActive] = useState(0);
    const listRef = useRef(null);
    const service = services[active];

    // tablist keys: arrows (either axis, since the list goes sideways on small screens), Home, End
    const onKeyDown = (e) => {
        const last = services.length - 1;
        const next = { ArrowDown: active + 1, ArrowRight: active + 1, ArrowUp: active - 1, ArrowLeft: active - 1, Home: 0, End: last }[e.key];
        if (next === undefined) return;
        e.preventDefault();
        const index = (next + services.length) % services.length;
        setActive(index);
        listRef.current?.children[index]?.focus();
    };

    return (
        <section className="about-block" aria-labelledby="about-services-title">
            <h3 className="about-cmd" id="about-services-title">SERVICES</h3>
            <div className="about-services">
                <div className="about-services-list" role="tablist" aria-orientation="vertical" ref={listRef} onKeyDown={onKeyDown}>
                    {services.map((item, i) => (
                        <button
                            key={item.id}
                            type="button"
                            role="tab"
                            id={`service-tab-${item.id}`}
                            aria-selected={i === active}
                            aria-controls="about-service-panel"
                            tabIndex={i === active ? 0 : -1}
                            className={`about-services-tab${i === active ? ' is-active' : ''}`}
                            onClick={() => setActive(i)}
                        >
                            {item.title}
                        </button>
                    ))}
                </div>

                <div className="about-service" role="tabpanel" id="about-service-panel" aria-labelledby={`service-tab-${service.id}`}>
                    <AnimatePresence mode="wait" initial={false}>
                        <motion.div
                            key={service.id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                        >
                            <h4 className="about-service-title">{service.subtitle}</h4>
                            <p className="about-service-desc">{service.description}</p>
                            {service.examples?.length > 0 && (
                                <ul className="about-service-examples" aria-label="For example">
                                    {service.examples.map((example) => <li key={example}>{example}</li>)}
                                </ul>
                            )}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>
        </section>
    );
};

export default AboutSection;