"use client";

import { useState, useEffect, useRef } from "react";
import './NavBar.css';
import { Link as ScrollLink } from "react-scroll";
import { Twirl as Hamburger } from 'hamburger-react';
import { motion, AnimatePresence } from 'framer-motion';
import WebsiteLogo from "../WebsiteLogo/WebsiteLogo";
import { useSiteMode } from "../../context/SiteModeContext";
import { SITE_SCROLL_ID, useSitePaneWidth } from "../../hooks/sitePane";
import { NAV_MOBILE_BREAKPOINT } from "../../config/navItems";
import SiteTerminal from "../SiteTerminal/SiteTerminal";

export { SITE_SCROLL_ID };

const ModeToggle = () => {
    const { isFreelance, toggleMode } = useSiteMode();

    return (
        <div className="mode-toggle" onClick={toggleMode} role="switch" aria-checked={isFreelance}>
            <motion.div
                className="mode-toggle-indicator"
                layout
                transition={{ type: "spring", stiffness: 500, damping: 35 }}
                style={{ left: isFreelance ? '50%' : '4px' }}
            />
            <span className={`mode-toggle-label ${!isFreelance ? 'active' : ''}`}>
                Recruiter
            </span>
            <span className={`mode-toggle-label ${isFreelance ? 'active' : ''}`}>
                Freelance
            </span>
        </div>
    );
};

const NavBar = ({ terminal }) => {
    const isMobile = useSitePaneWidth() < NAV_MOBILE_BREAKPOINT;
    return isMobile ? <MobileNavBar terminal={terminal} /> : <DesktopNavBar />;
};

// Sections live on the section rail and blogs is the last of them, so the bar is just the logo and the mode toggle
const DesktopNavBar = () => {
    return (
        <div className="navbar-sticky-slot">
            <div id="navbar">
                <ScrollLink
                    to="welcome-section"
                    className="desktop-logo-link"
                    containerId={SITE_SCROLL_ID}
                    smooth={true}
                    duration={500}
                >
                    <WebsiteLogo />
                </ScrollLink>
                <div id="mode-toggle-desktop-container">
                    <ModeToggle />
                </div>
            </div>
        </div>
    );
};

const MobileNavBar = ({ terminal }) => {
    const [isOpen, setIsOpen] = useState(false);
    const { primaryColor } = useSiteMode();

    return (
        <div className="navbar-sticky-slot">
            <div id="navbar">
                <ScrollLink
                    to="welcome-section"
                    containerId={SITE_SCROLL_ID}
                    smooth={true}
                    duration={500}
                    className="navbar-logo-link"
                    onClick={() => setIsOpen(false)}
                >
                    <WebsiteLogo />
                </ScrollLink>
                <div id="hamburger-icon">
                    <Hamburger
                        color={primaryColor}
                        toggled={isOpen}
                        toggle={setIsOpen}
                        rounded
                        size={22}
                    />
                </div>
                <AnimatePresence>
                    {isOpen && <FullScreenNav setIsOpen={setIsOpen} terminal={terminal} />}
                </AnimatePresence>
            </div>
        </div>
    );
};

// Narrow screens: the menu IS the site terminal (the hero has no room for it)
const FullScreenNav = ({ setIsOpen, terminal }) => {
    return (
        <motion.div
            id="fullscreen-nav"
            initial={{ y: "-100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "-100%", opacity: 0 }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
        >
            <div className="fullscreen-nav-body">
                <SiteTerminal
                    {...terminal}
                    className="fullscreen-terminal"
                    onAction={() => setIsOpen(false)}
                />
                <div className="fullscreen-nav-toggle-container">
                    <ModeToggle />
                </div>
            </div>
        </motion.div>
    );
};

export function useScrollToTopOnModeSwitch() {
    const { mode } = useSiteMode();
    const prevMode = useRef(mode);

    useEffect(() => {
        if (prevMode.current === mode) return;

        const recruiterSections = ['skills-section', 'experience-section', 'projects-section', 'certificates-section', 'blogs-section'];
        const freelanceSections = ['works-section', 'services-section', 'process-section', 'testimonials-section', 'about-section'];
        const removedSections = mode === 'freelance' ? recruiterSections : freelanceSections;

        const scroller = document.getElementById(SITE_SCROLL_ID);
        const viewportHeight = scroller?.clientHeight ?? window.innerHeight;
        const shouldScroll = removedSections.some(id => {
            const el = document.getElementById(id);
            if (!el) return false;
            const rect = el.getBoundingClientRect();
            return rect.top <= viewportHeight / 2 && rect.bottom >= 0;
        });

        if (shouldScroll) {
            (scroller ?? window).scrollTo({ top: 0, behavior: 'smooth' });
        }

        prevMode.current = mode;
    }, [mode]);
}

export default NavBar;