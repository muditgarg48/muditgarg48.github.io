"use client";

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import WebsiteLogo from '../../components/WebsiteLogo/WebsiteLogo';
import SectionHeading from '../../components/SectionHeading/SectionHeading';
import { StatusDot } from '../../components/Folder/Folder';
import { useSiteMode } from '../../context/SiteModeContext';
import { usePageReady } from '../../components/LoadingScreen/loadingStore';
import TestimonialsSection from '../TestimonialsSection/TestimonialsSection';
import './WorkDetail.css';

// The case-study page, /works/<id> (design.md §18.5): the Works folder opened, its sheets as sections, in plain words
// (clients get sent this page). Like an app's store page: the name and one line (the partnership, Mudit. | the client,
// faint beside them), the facts, then the screens; then Results beside What I did, Testimonials and the contact strip.

// "March 2026 - April 2026" + "May 2026 - Present" → "March 2026 – Present"
const overallTimeline = (phases) => {
    const spans = phases.map((phase) => phase.timeline?.split(/\s+[-–]\s+/)).filter(Boolean);
    if (spans.length === 0) return null;
    const start = spans[0][0];
    const end = spans.at(-1).at(-1);
    return start === end ? start : `${start} – ${end}`;
};

const PHASE_WORDS = { COMPLETED: 'Done', ACTIVE: 'Ongoing' };
const phaseWord = (status = '') => PHASE_WORDS[status] ?? status.charAt(0) + status.slice(1).toLowerCase();

// "99" + "/100" → "99/100"; "< 3" + "mins" → "< 3 mins"
const kpiValue = ({ metric_value = '', metric_suffix = '' }) =>
    `${metric_value}${/^[a-z]/i.test(metric_suffix) ? ' ' : ''}${metric_suffix}`;

// The partnership, as the page's watermark: the client's logo | Mudit's, like two companies on a joint project,
// faint and greyscale beside the opening's words (never behind them). The client's leads and holds; Mudit's,
// the supporting partner, fades away toward the page's edge. Decorative: the title names the work.
const PartnershipMark = ({ logo }) => (
    <span className="wd-watermark" aria-hidden="true">
        <span className="wd-watermark-mark">
            {/* eslint-disable-next-line @next/next/no-img-element -- static export, remote logo */}
            <img src={logo} alt="" />
            <span className="wd-watermark-rule" />
            <WebsiteLogo />
        </span>
    </span>
);

// The way back to all the work (the logo goes home too, but nobody guesses that): a back arrow top left, as in any app,
// and again at the end of the page, where a reader decides what next
const BackToWork = ({ children }) => (
    <Link href="/#works-section" className="wd-back">
        <span aria-hidden="true">←</span> {children}
    </Link>
);

// "https://www.tanukrit.com/" → "tanukrit.com"
const siteName = (url) => {
    try {
        return new URL(url).hostname.replace(/^www\./, '');
    } catch {
        return url;
    }
};

// A phase's proposal as a document on the desk: the folder's paper, its details blacked out and stamped (the published
// copies are redacted), opening the real thing when there is one
const Proposal = ({ proposal }) => {
    const open = proposal.status === 'available';
    const Doc = open ? 'a' : 'div';
    return (
        <Doc className="wd-doc" {...(open && { href: proposal.url, target: '_blank', rel: 'noopener noreferrer' })}>
            <span className="folder-stamp wd-doc-stamp" aria-hidden="true">Redacted</span>
            <span className="wd-doc-key">Proposal</span>
            <span className="wd-doc-title">{proposal.title}</span>
            <span className="folder-paper-lines is-redacted" aria-hidden="true" />
            {proposal.subtitle && <span className="wd-doc-sub">{proposal.subtitle}</span>}
            <span className="wd-doc-open">
                {open ? <>Open the proposal <span aria-hidden="true">↗</span></> : proposal.nda_message}
            </span>
        </Doc>
    );
};

const WorkDetail = ({ initialProject: project = null, initialTestimonials: testimonials = [] }) => {
    usePageReady();
    const { setMode } = useSiteMode();
    const barRef = useRef(null);

    useEffect(() => {
        setMode?.('freelance');
    }, [setMode]);

    // The pinned bar's height, for what else sticks (Results) to stop under it
    useEffect(() => {
        const bar = barRef.current;
        if (!bar) return;
        const observer = new ResizeObserver(() => bar.parentElement.style.setProperty('--wd-bar-h', `${bar.offsetHeight}px`));
        observer.observe(bar);
        return () => observer.disconnect();
    }, [project]);

    if (!project) {
        return (
            <div className="work-detail-page">
                <div className="wd-column">
                    <header className="wd-hero">
                        <BackToWork>All work</BackToWork>
                        <h1 className="wd-name">Not found</h1>
                        <p className="wd-desc">This case study doesn&apos;t exist, or it has moved. All of my work is on the home page.</p>
                    </header>
                </div>
            </div>
        );
    }
    const { id, name, desc, status, deployment, gallery, tech_stack, primary_kpi_summary, kpi_wins, phases, cta_footer } = project;
    const base = `~/mudit/works/${id}`;
    const ongoing = phases.some((phase) => phase.status === 'ACTIVE');
    const when = overallTimeline(phases);

    return (
        <div className="work-detail-page">
            {/* Pinned while the case study scrolls by: the way back, where it sits, the name, the partnership mark faint
                beside them. A child of the page, not of the opening, so it stays pinned the whole way down. */}
            <header className="wd-bar" ref={barRef}>
                <div className="wd-column wd-intro">
                    {project.project_logo && <PartnershipMark logo={project.project_logo} />}
                    <BackToWork>All work</BackToWork>
                    <span className="section-path">
                        ~/mudit/works/<span className="section-path-leaf">{id}</span>
                    </span>
                    <h1 className="wd-name">{name}</h1>
                </div>
            </header>

            <div className="wd-column">
                {/* Like an app's store page: the name and one line, the facts, then the screens */}
                <div className="wd-hero is-under-bar">
                    {desc && <p className="wd-desc">{desc}</p>}

                    <dl className="wd-facts">
                        <div>
                            <dt>Status</dt>
                            <dd>
                                <StatusDot status={ongoing ? 'active' : status === 'LIVE' ? 'recent' : 'building'} />
                                {status === 'LIVE' ? 'Live' : phaseWord(status)}
                                {ongoing && <span className="wd-facts-note">Still working together</span>}
                            </dd>
                        </div>
                        {when && (
                            <div>
                                <dt>When</dt>
                                <dd>{when}</dd>
                            </div>
                        )}
                        {/* The live site as a fact, by its address: where it is, and the way there */}
                        {deployment && (
                            <div>
                                <dt>Website</dt>
                                <dd>
                                    <a className="wd-visit" href={deployment} target="_blank" rel="noopener noreferrer">
                                        {siteName(deployment)} <span aria-hidden="true">↗</span>
                                    </a>
                                </dd>
                            </div>
                        )}
                        {tech_stack.length > 0 && (
                            <div className="wd-facts-wide">
                                <dt>Built with</dt>
                                <dd>{tech_stack.join(' · ')}</dd>
                            </div>
                        )}
                    </dl>
                </div>

                {gallery.length > 0 && (
                    <ul className="wd-screens" aria-label="Screens">
                        {gallery.map((image, i) => (
                            <li key={image.url}>
                                <a className="wd-screen" href={image.url} target="_blank" rel="noopener noreferrer"
                                    aria-label={image.caption ? `${image.caption} (opens the full picture)` : `Screen ${i + 1} of ${name} (opens the full picture)`}>
                                    <span className="wd-screen-shot">
                                        {/* eslint-disable-next-line @next/next/no-img-element -- static export, remote screenshot */}
                                        <img src={image.url} alt="" loading={i === 0 ? 'eager' : 'lazy'} />
                                    </span>
                                    {image.caption && <span className="wd-screen-caption" aria-hidden="true">{image.caption}</span>}
                                </a>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            {/* Results and What I did share one space: the outcome on the left (it stays in view), how it got there on the right */}
            {(kpi_wins.length > 0 || phases.length > 0) && (
                <section className="wd-section">
                    <div className="wd-column wd-story">
                        {kpi_wins.length > 0 && (
                            <div className="wd-results" role="region" aria-label="Results">
                                <SectionHeading section_name="RESULTS" base={base} />
                                {primary_kpi_summary && <p className="wd-lead">{primary_kpi_summary}</p>}
                                <ul className="wd-readout">
                                    {kpi_wins.map((kpi) => (
                                        <li key={kpi.metric_title}>
                                            <p className="wd-kpi-title">{kpi.metric_title}</p>
                                            <p className="wd-kpi-value">{kpiValue(kpi)}</p>
                                            <dl className="wd-kpi-change">
                                                <dt>Before</dt>
                                                <dd>{kpi.before}</dd>
                                                <dt>After</dt>
                                                <dd>{kpi.after}</dd>
                                            </dl>
                                            {kpi.description && <p className="wd-kpi-desc">{kpi.description}</p>}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {phases.length > 0 && (
                            <div className="wd-did" role="region" aria-label="What I did">
                                <SectionHeading section_name="WHAT I DID" base={base} />
                                <ol className="wd-phases">
                                    {phases.map((phase, i) => (
                                        <li key={phase.title} className={`wd-phase${phase.status === 'ACTIVE' ? ' is-ongoing' : ''}`}>
                                            <span className="wd-phase-node" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                                            <div className="wd-phase-head">
                                                <h3 className="wd-phase-title">{phase.title}</h3>
                                                <p className="wd-phase-meta">
                                                    {phase.timeline}
                                                    {phase.status && (
                                                        <span className="wd-phase-status">
                                                            <StatusDot status={phase.status === 'ACTIVE' ? 'active' : 'recent'} />
                                                            {phaseWord(phase.status)}
                                                        </span>
                                                    )}
                                                </p>
                                            </div>
                                            {phase.details?.length > 0 && (
                                                <ul className="wd-phase-list">
                                                    {phase.details.map((detail) => <li key={detail}>{detail}</li>)}
                                                </ul>
                                            )}
                                            {phase.proposal && <Proposal proposal={phase.proposal} />}
                                        </li>
                                    ))}
                                </ol>
                            </div>
                        )}
                    </div>
                </section>
            )}

            {testimonials.length > 0 && (
                <TestimonialsSection testimonials={testimonials} caseStudy={project} base={base} />
            )}

            {/* The way out: a full-width strip like the recruiter page's blogs strip, to Mudit's WhatsApp */}
            {cta_footer?.button_link && (
                <a className="wd-cta" href={cta_footer.button_link} target="_blank" rel="noopener noreferrer">
                    <span className="wd-column wd-cta-inner">
                        <span className="wd-cta-text">
                            <span className="wd-cta-title">{cta_footer.title}</span>
                            {cta_footer.subtitle && <span className="wd-cta-sub">{cta_footer.subtitle}</span>}
                        </span>
                        <span className="wd-cta-go">
                            {cta_footer.button_text || 'Get in touch'} <span aria-hidden="true">↗</span>
                        </span>
                    </span>
                </a>
            )}

            <div className="wd-column wd-end">
                <BackToWork>See more of my work</BackToWork>
            </div>
        </div>
    );
};

export default WorkDetail;
