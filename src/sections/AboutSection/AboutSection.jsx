import { Fragment, useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from 'framer-motion';
import './AboutSection.css';
import { useSiteMode } from '../../context/SiteModeContext';

import SectionHeading from "../../components/SectionHeading/SectionHeading";
import AnimatedIcon from "../../components/AnimatedIcon/AnimatedIcon";
import GraduationIcon from "../../assets/svg/GraduationIcon";
import IndustryIcon from "../../assets/svg/IndustryIcon";
import PerformanceIcon from "../../assets/svg/PerformanceIcon";
import RobotIcon from "../../assets/svg/RobotIcon";
import WebIcon from "../../assets/svg/WebIcon";
import MobileIcon from "../../assets/svg/MobileIcon";
import AIIcon from "../../assets/svg/AIIcon";
import BackendIcon from "../../assets/svg/BackendIcon";
import InfoIcon from "../../assets/svg/InfoIcon";
import RefreshIcon from "../../assets/svg/RefreshIcon";
import LightbulbIcon from "../../assets/svg/LightbulbIcon";
import LayersIcon from "../../assets/svg/LayersIcon";

import services_offered_icon from "../../assets/icons/freelance/services_offered.json";
import credentials_icon from "../../assets/icons/freelance/credentials.json";
import { getSitePaneWidth } from "../../hooks/sitePane";
import { FIGURE } from "../ExperienceSection/journeyUtils";

function scrollActiveTabIntoView(tabsContainer) {
    if (!tabsContainer || getSitePaneWidth() > 800) return;
    const activeTab = tabsContainer.querySelector('.skill-tab-item.active');
    if (!activeTab) return;
    const left = activeTab.offsetLeft - tabsContainer.clientWidth / 2 + activeTab.clientWidth / 2;
    tabsContainer.scrollTo({ left, behavior: 'smooth' });
}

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

const Readme = ({ about, sectionName }) => {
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
                    <Cmd cmd="cat README.md" label="Introduction" />
                    <p className="about-lead"><Figures text={intro_para.trim()} /></p>
                    {my_quote && (
                        <blockquote className="about-quote">
                            <p>{my_quote}</p>
                        </blockquote>
                    )}
                    {outer_para && <p className="about-outro">{outer_para}</p>}
                </div>

                <figure className="about-portrait">
                    <figcaption aria-hidden="true">portrait.jpg</figcaption>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={portrait_link} alt="Portrait of Mudit Garg" loading="lazy" decoding="async" />
                </figure>

                {/* only on small screens */}
                <button
                    type="button"
                    className="about-peek"
                    aria-expanded={portraitOpen}
                    aria-label={portraitOpen ? 'Back to the README' : 'Show the portrait'}
                    onClick={() => setPortraitOpen(!portraitOpen)}
                >
                    <span aria-hidden="true">{portraitOpen ? 'README.md' : 'portrait.jpg'}</span>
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

const FreelanceContent = ({ about_me, services }) => {
    if (!about_me) {
        return null;
    }

    return (
        <>
            <Readme about={about_me} sectionName="ABOUT ME" />

            <div className="freelance-about-extras">
                <CredentialsSection credentials={about_me.credentials} />
                {services && services.length > 0 && <ServicesSection services={services} />}
            </div>
        </>
    );
};

const CredentialsSection = ({ credentials }) => {
    if (!credentials || credentials.length === 0) return null;

    const CredIcon = ({ type }) => {
        const size = 32;
        switch (type) {
            case 'graduation': return <GraduationIcon size={size} />;
            case 'industry': return <IndustryIcon size={size} />;
            case 'performance': return <PerformanceIcon size={size} />;
            case 'robot': return <RobotIcon size={size} />;
            default: return null;
        }
    };

    return (
        <section className="credentials-wrapper" aria-label="Professional Credentials and Education">
             <h3 className="about-subheading">
                <AnimatedIcon icon={credentials_icon} link="" icon_size={24} />
                EXPERT CREDENTIALS
            </h3>
            <div className="credentials-grid">
                {credentials.map((cred) => (
                    <div key={cred.id} className="credential-card">
                        <div className="credential-header">
                            <div className="credential-icon-box">
                                <CredIcon type={cred.icon} />
                            </div>
                            <span className="credential-tag">{cred.tag}</span>
                        </div>
                        <div className="credential-body">
                            <h4 className="credential-value">{cred.value}</h4>
                            <p className="credential-institution">{cred.institution}</p>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
};

const ServicesSection = ({ services }) => {
    const [activeService, setActiveService] = useState(services[0]?.id || '');

    const currentService = services.find(s => s.id === activeService) || services[0];
    const tabsRef = useRef(null);

    useEffect(() => {
        scrollActiveTabIntoView(tabsRef.current);
    }, [activeService]);

    const ServiceIcon = ({ type }) => {
        const size = 24;
        switch (type) {
            case 'web': return <WebIcon size={size} />;
            case 'mobile': return <MobileIcon size={size} />;
            case 'ai': return <AIIcon size={size} />;
            case 'backend': return <BackendIcon size={size} />;
            case 'lightbulb': return <LightbulbIcon size={size} />;
            case 'layers': return <LayersIcon size={size} />;
            default: return <InfoIcon size={size} />;
        }
    };

    return (
        <section id="skills-section-wrapper" className="services-wrapper" aria-label="Freelance Services Offered">
             <h3 className="about-subheading">
                <AnimatedIcon icon={services_offered_icon} link="" icon_size={24} />
                SERVICES OFFERED
            </h3>
            <div id="skills-layout-container">
                <div className="skills-vertical-tabs" ref={tabsRef}>
                    {services.map((service) => (
                        <div
                            key={service.id}
                            className={`skill-tab-item ${activeService === service.id ? 'active' : ''}`}
                            onClick={() => setActiveCategory ? setActiveCategory(service.id) : setActiveService(service.id)}
                            role="button"
                            tabIndex={0}
                        >
                            <span>{service.title}</span>
                            {activeService === service.id && (
                                <motion.div layoutId="service-tab-indicator" className="skill-tab-indicator" />
                            )}
                        </div>
                    ))}
                </div>

                <div className="skills-content-panel service-panel">
                    <AnimatePresence mode="popLayout">
                        <motion.div
                            key={activeService}
                            initial={{ opacity: 0, x: 10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -10 }}
                            transition={{ duration: 0.2 }}
                            className="service-detail"
                        >
                            <div className="service-header">
                                <div className="service-icon-box">
                                    <ServiceIcon type={currentService.icon} />
                                </div>
                                <div className="service-titles">
                                    <h4>{currentService.subtitle}</h4>
                                </div>
                            </div>
                            <p className="service-description">{currentService.description}</p>
                            <div className="service-examples">
                                <h5>What I can assist with:</h5>
                                <div className="skills-grid">
                                    {currentService.examples.map((example, i) => (
                                        <div key={i} className="skill-minimal-pill service-pill">
                                            <span className="skill-pill-name">{example}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>
        </section>
    );
};

export default AboutSection;