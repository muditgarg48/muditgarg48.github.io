"use client";

import './WelcomeSection.css';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { TypeAnimation } from 'react-type-animation';
import { useSiteMode } from '../../context/SiteModeContext';
import SiteTerminal from '../../components/SiteTerminal/SiteTerminal';
import { GITHUB, LINKEDIN, MAIL } from '../../components/SiteTerminal/commands';
import { found } from '../../utils/achievements';
// Decorator names (no punctuation or spaces); typed after a static "@"
import HELLOS from '../../assets/data/differentHellos.json';

// Hero = @Hello decorator over the <MUDIT GARG /> name, rotating role, links as commands; terminal beside it on wide screens (design.md §12)

const TITLE_INTERVAL_MS = 3000;

const WelcomeSection = ({ welcome_data, freelance_welcome_data, terminal, titles = [], forcedMode }) => {
    const { isFreelance: contextIsFreelance } = useSiteMode();
    const isFreelance = forcedMode ? (forcedMode === 'freelance') : contextIsFreelance;
    const reduceMotion = useReducedMotion();

    const { ctaLink } = (isFreelance ? freelance_welcome_data : welcome_data) || {};

    // Roles held (journey data), one at a time
    const [titleIndex, setTitleIndex] = useState(0);
    useEffect(() => {
        if (titles.length < 2) return undefined;
        const id = setInterval(() => setTitleIndex(i => (i + 1) % titles.length), TITLE_INTERVAL_MS);
        return () => clearInterval(id);
    }, [titles.length]);
    const title = titles[titleIndex % titles.length];

    const commands = [
        { cmd: isFreelance ? 'open whatsapp' : 'open resume.pdf', href: ctaLink, contact: isFreelance ? 'whatsapp' : 'resume' },
        { cmd: 'git clone github', href: GITHUB, contact: 'github' },
        { cmd: 'ssh linkedin', href: LINKEDIN, contact: 'linkedin' },
        { cmd: 'mail mudit', href: MAIL, contact: 'email' },
    ];

    const [greeted, setGreeted] = useState(false);
    // Derived, not stored: reduceMotion can flip after the first render
    const isTyped = reduceMotion || greeted;

    // The rest of the hero appears once the first "Hello!" is typed, then the hellos keep cycling
    const helloSequence = HELLOS.flatMap((hello, i) =>
        i === 0 ? [hello, () => setGreeted(true), 1000] : [hello, 1000]
    );

    const reveal = (step) => ({
        initial: { opacity: 0 },
        animate: isTyped ? { opacity: 1 } : { opacity: 0 },
        transition: { duration: 0.25, delay: isTyped ? step * 0.09 : 0 },
    });

    return (
        <div id="welcome-section">
            <div className="welcome-content">
                <div className="hero-main">
                    <p className="hero-line" aria-hidden="true">
                        <span className="hero-hello">@</span>
                        {reduceMotion ? (
                            <span className="hero-hello">{HELLOS[0]}</span>
                        ) : (
                            <TypeAnimation
                                sequence={helloSequence}
                                speed={50}
                                repeat={Infinity}
                                cursor={false}
                                className="hero-hello"
                            />
                        )}
                        <span className="hero-cursor" aria-hidden="true" />
                    </p>

                    {/* The name as a self-closing tag: <MUDIT GARG /> (brackets hidden from screen readers) */}
                    <motion.h1 className="hero-name" {...reveal(0)}>
                        <span><span className="hero-tag" aria-hidden="true">&lt;</span>Mudit</span>{' '}
                        <span>Garg<span className="hero-tag hero-tag-close" aria-hidden="true">/&gt;</span></span>
                    </motion.h1>

                    <motion.p className="hero-role" {...reveal(1)}>
                        <span className="hero-role-comment" aria-hidden="true">{'// '}</span>
                        <AnimatePresence mode="wait" initial={false}>
                            <motion.span
                                key={title}
                                initial={{ opacity: 0, y: '0.5em' }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: '-0.5em' }}
                                transition={{ duration: 0.3 }}
                                className="hero-role-title"
                            >
                                {title}
                            </motion.span>
                        </AnimatePresence>
                    </motion.p>

                    <motion.nav className="hero-cmds" aria-label="Links" {...reveal(2)}>
                        {commands.map(({ cmd, href, contact }) => (
                            <a
                                key={cmd}
                                href={href}
                                className="hero-cmd"
                                onClick={() => found('contacts', contact)}
                                {...(href?.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noreferrer' })}
                            >
                                <span className="hero-cmd-prompt" aria-hidden="true">&gt;</span>
                                <span>{cmd}</span>
                                <span className="hero-cmd-arrow" aria-hidden="true">↗</span>
                            </a>
                        ))}
                    </motion.nav>
                </div>

                <motion.div className="hero-terminal" {...reveal(3)}>
                    {/* Opens on `help`, not `tree`: the section rail already lists the sections */}
                    <SiteTerminal {...terminal} initialCommand="help" />
                </motion.div>
            </div>
        </div>
    );
}

export default WelcomeSection;