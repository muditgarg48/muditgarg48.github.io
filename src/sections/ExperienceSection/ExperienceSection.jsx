import { useState, useMemo, useRef, useEffect, useId, Fragment } from "react";
import { AnimatePresence } from 'framer-motion';
import './ExperienceSection.css';
import SectionHeading from '../../components/SectionHeading/SectionHeading';
import FolderWindow from '../../components/FolderWindow/FolderWindow';
import TestimonialNotes from '../../components/TestimonialNotes/TestimonialNotes';
import JourneyTrail from './JourneyTrail';
import KindIcon, { KIND } from './KindIcon';
import { buildJourney, entryLeaf, FIGURE } from './journeyUtils';

const list = (value) => [].concat(value ?? []);
const TAGS_SHOWN = 6;
const count = (n, word) => n > 0 && `${n} ${word}${n === 1 ? '' : 's'}`;

// The numbers in a line, set apart so a skim catches them
const Figures = ({ text }) => text.split(FIGURE).map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : <Fragment key={i}>{part}</Fragment>));

const dates = (entry) => `${entry.start || 'until'}${entry.start ? ' – ' : ' '}${entry.end}`;

// What the log shows of an entry, and what only its window has
function split(entry) {
    const desc = list(entry.desc);
    // a coursework list is a transcript, not something done: window only
    const points = entry.kind === 'study' ? desc.filter((line) => !/^relevant coursework/i.test(line)) : desc;
    const tech = list(entry.tech);
    const testimonials = count(list(entry.testimonials).length, 'testimonial');
    // expanded: what the window adds; collapsed: what the window holds
    const more = [desc.length > points.length && 'coursework', tech.length > TAGS_SHOWN && `+${tech.length - TAGS_SHOWN} tech`, testimonials].filter(Boolean);
    const summary = [count(points.length, 'point'), tech.length > 0 && `${tech.length} tech`, testimonials].filter(Boolean);
    return { points, tags: tech.slice(0, TAGS_SHOWN), more, summary };
}

// An entry's testimonials as the freelance notes (components/TestimonialNotes), stamped with the entry's logo
const notesOf = (entry, testimonials) => testimonials.filter((t) => t.testimonial?.trim()).map((t, i) => {
    const name = typeof t.by === 'string' ? t.by : t.by?.name;
    return {
        key: `${i}-${name}`,
        quote: t.testimonial,
        name,
        role: [t.by?.role, entry.name].filter(Boolean).join(' · '),
        logo: entry.logo,
        links: list(t.links).map((l) => ({ href: l.link, label: l.title || 'Link', external: true })),
    };
});

// The whole entry: ~/mudit/journey/dublin.ie/general-motors
const EntryWindow = ({ row, origin, onClose }) => {
    const { entry, where, team } = row;
    const titleId = useId();
    const mode = entry.mode?.toLowerCase();
    const desc = list(entry.desc);
    const tech = list(entry.tech);
    const testimonials = list(entry.testimonials);

    return (
        <FolderWindow
            root={`~/mudit/journey/${where?.host ?? '*'}/`}
            leaf={entryLeaf(entry)}
            labelledBy={titleId}
            origin={origin}
            onClose={onClose}
            closeLabel={`Close ${entry.title}`}
            watermark={entry.logo}
        >
            <header className="journey-window-head">
                <p className="journey-muted">
                    {[KIND[entry.kind].label, mode && (team ? `${mode}, team in ${team.name.toLowerCase()}` : mode)].filter(Boolean).join(' · ')}
                </p>
                <div className="journey-window-titlerow">
                    <h2 id={titleId} className="journey-window-title">{entry.title}</h2>
                    <p className="journey-muted">{dates(entry)}</p>
                </div>
                <p className="journey-window-org">
                    {entry.website
                        ? <a href={entry.website} target="_blank" rel="noreferrer">{entry.name} ↗</a>
                        : entry.name}
                    {entry.location && <span className="journey-muted"> · {entry.location}</span>}
                </p>
            </header>
            {desc.length > 0 && <ul className="journey-desc">{desc.map((line) => <li key={line}><Figures text={line} /></li>)}</ul>}
            {tech.length > 0 && <ul className="journey-tags">{tech.map((t) => <li key={t}>{t}</li>)}</ul>}
            {testimonials.length > 0 && <TestimonialNotes className="journey-notes" notes={notesOf(entry, testimonials)} />}
        </FolderWindow>
    );
};

// Roles one after another at the same organisation (Gravitad: two roles) are two stops on one stretch of road
const sameOrg = (a, b) => Boolean(a && b && a.entry.kind === b.entry.kind && a.entry.name === b.entry.name);

// The dotted detour from this role's commit to the next (older) one at the same organisation: out to the right of
// the graph and back. Both dots sit at --dot-y in their rows, so it spans exactly this row's height. Lane units across.
const Detour = ({ from, to }) => {
    const out = Math.max(from, to) + 1.3;
    return (
        <svg className="log-detour" viewBox={`0 0 ${out + 0.2} 100`} preserveAspectRatio="none" style={{ '--w': out + 0.2 }}>
            <path
                d={`M${from + 0.5} 0 C${out} 0 ${out} 0 ${out} 18 L${out} 82 C${out} 100 ${out} 100 ${to + 0.5} 100`}
                vectorEffect="non-scaling-stroke"
            />
        </svg>
    );
};

// One entry in the log: its commit on the graph | what was done. Only the latest is open; the rest are a heading and
// a `cat` into their window. Roles at one organisation share a detour, and only the last shows the logo.
const Row = ({ row, index, open, detourTo, showLogo, active, onActive, onOpen }) => {
    const { entry, where, team } = row;
    const { points, tags, more, summary } = split(entry);
    const kind = KIND[entry.kind];
    const mode = entry.kind === 'work' && entry.mode?.toLowerCase();
    const note = open ? more : summary;

    return (
        <li
            className={`log-row is-${entry.kind}${active ? ' is-active' : ''}${open ? '' : ' is-closed'}`}
            data-index={index}
            onPointerEnter={() => onActive(index)}
            onFocus={() => onActive(index)}
        >
            {showLogo && entry.logo && (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="log-logo" src={entry.logo} alt="" loading="lazy" decoding="async" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            )}
            <div className="log-graph" aria-hidden="true">
                {row.segs.map((seg) => (
                    <span key={`${seg.lane}${seg.kind}`} className={`log-seg is-${seg.kind}`} style={{ '--at': seg.lane }} />
                ))}
                {detourTo != null && <Detour from={row.lane} to={detourTo} />}
                <span className="log-dot" style={{ '--at': row.lane }} />
            </div>

            <div className="log-body">
                {/* what kind on the left, when and where on the right; they stack when there's no room */}
                <div className="log-head">
                    <p className="log-kind">
                        <KindIcon kind={entry.kind} />
                        {[kind.label, mode].filter(Boolean).join(' · ')}
                    </p>
                    <p className="log-when">
                        <span className="log-dates">{dates(entry)}</span>{' '}
                        <span className="log-where">
                            {/* no geo: work with no single place (clients anywhere) */}
                            · {where ? where.host : 'anywhere'}
                            {team && <span className="log-team"> ⇢ {team.host}</span>}
                        </span>
                    </p>
                </div>
                <h3 className="log-title">{entry.title}</h3>
                <p className="log-org">
                    {entry.website ? <a href={entry.website} target="_blank" rel="noreferrer">{entry.name}<span aria-hidden="true"> ↗</span></a> : entry.name}
                </p>
                {open && points.length > 0 && (
                    <ul className="log-points">
                        {points.map((line) => <li key={line}><Figures text={line} /></li>)}
                    </ul>
                )}
                {open && tags.length > 0 && <ul className="journey-tags log-tags">{tags.map((t) => <li key={t}>{t}</li>)}</ul>}
                {(!open || more.length > 0) && (
                    <p className="log-more">
                        <button type="button" className="log-cat" onClick={(e) => onOpen(row, e.currentTarget.getBoundingClientRect())}>
                            <span className="log-cat-prompt" aria-hidden="true">&gt;</span>
                            cat {entryLeaf(entry)}
                        </button>
                        {note.length > 0 && <span className="journey-muted">{note.join(' · ')}</span>}
                    </p>
                )}
            </div>
        </li>
    );
};

// design.md §10: the journey as `git log --graph`. What was done leads; where it happened is the guiding light beside it.
const ExperienceSection = ({ experience_data, education_history }) => {
    const journey = useMemo(() => buildJourney(experience_data, education_history), [experience_data, education_history]);
    const [activeIndex, setActiveIndex] = useState(0);
    const [opened, setOpened] = useState(null); // { row, origin }
    const [mapOpen, setMapOpen] = useState(false); // small screens: the globe slid in over the log
    const logRef = useRef(null);
    const touchRef = useRef(null);

    // Small screens: a sideways swipe slides the globe in (left) or out (right); vertical scrolling is left alone
    const onTouchStart = (e) => { touchRef.current = [e.touches[0].clientX, e.touches[0].clientY]; };
    const onTouchEnd = (e) => {
        if (!touchRef.current) return;
        const dx = e.changedTouches[0].clientX - touchRef.current[0];
        const dy = e.changedTouches[0].clientY - touchRef.current[1];
        touchRef.current = null;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) setMapOpen(dx < 0);
    };

    // The entry crossing the middle of the screen is the one being read. Viewport root: the site pane isn't the
    // scroller in every layout, and a root that isn't an ancestor never fires.
    useEffect(() => {
        const rows = logRef.current?.querySelectorAll('.log-row');
        if (!rows?.length) return;
        const observer = new IntersectionObserver(
            (seen) => seen.forEach((e) => e.isIntersecting && setActiveIndex(Number(e.target.dataset.index))),
            { rootMargin: '-45% 0px -50% 0px' }
        );
        rows.forEach((row) => observer.observe(row));
        return () => observer.disconnect();
    }, [journey]);

    return (
        <div id="experience-section">
            <SectionHeading section_name="JOURNEY" />

            <div className={`journey${mapOpen ? ' is-map-open' : ''}`} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
                <div className="journey-log" onClickCapture={(e) => { if (mapOpen) { e.preventDefault(); e.stopPropagation(); setMapOpen(false); } }}>
                    <p className="journey-cmd" aria-hidden="true"><span>$</span> git log --graph</p>
                    <ol ref={logRef} className="log" style={{ '--lanes': journey.lanes }}>
                        {journey.rows.map((row, i, rows) => {
                            const next = rows[i + 1];
                            return (
                                <Row
                                    key={row.entry.key}
                                    row={row}
                                    index={i}
                                    open={i === 0}
                                    detourTo={sameOrg(row, next) ? next.lane : null}
                                    showLogo={!sameOrg(row, next)}
                                    active={i === activeIndex}
                                    onActive={setActiveIndex}
                                    onOpen={(r, rect) => setOpened({ row: r, origin: { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 } })}
                                />
                            );
                        })}
                    </ol>
                </div>
                <JourneyTrail journey={journey} active={journey.rows[activeIndex]} />
                <button
                    type="button"
                    className="journey-peek"
                    aria-expanded={mapOpen}
                    aria-label={mapOpen ? 'Back to the log' : 'Show where this happened'}
                    onClick={() => setMapOpen(!mapOpen)}
                >
                    <span aria-hidden="true">{mapOpen ? 'git log' : 'whereami'}</span>
                </button>
            </div>

            <AnimatePresence>
                {opened && <EntryWindow key={opened.row.entry.key} row={opened.row} origin={opened.origin} onClose={() => setOpened(null)} />}
            </AnimatePresence>
        </div>
    );
};

export default ExperienceSection;
