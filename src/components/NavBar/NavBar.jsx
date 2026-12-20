"use client";

import { useState, useEffect, useRef } from "react";
import './NavBar.css';
import AnimatedIcon from "../AnimatedIcon/AnimatedIcon";
import { Link as ScrollLink } from "react-scroll";
import Link from "next/link";
import { Twirl as Hamburger } from 'hamburger-react';
import { motion, AnimatePresence } from 'framer-motion';
import WebsiteLogo from "../WebsiteLogo/WebsiteLogo";
import redirect_icon from "../../assets/icons/recruiter/redirect.json";
import { useSiteMode } from "../../context/SiteModeContext";
import { SITE_SCROLL_ID, useSitePaneWidth } from "../../hooks/sitePane";
import { RECRUITER_NAV_ITEMS, FREELANCE_NAV_ITEMS, NAV_MOBILE_BREAKPOINT } from "../../config/navItems";
import SiteTerminal from "../SiteTerminal/SiteTerminal";

export { SITE_SCROLL_ID };

// True while most of the hero is on screen: the hero's terminal does the nav's job there
const useInHero = () => {
    const [inHero, setInHero] = useState(true);

    useEffect(() => {
        const pane = document.getElementById(SITE_SCROLL_ID);
        if (!pane) return undefined;
        let frame = 0;
        // Hero is looked up each time: it remounts on mode switch
        const sync = () => {
            frame = 0;
            const hero = document.getElementById('welcome-section');
            setInHero(Boolean(hero) && pane.scrollTop < hero.offsetHeight * 0.6);
        };
        const schedule = () => {
            if (!frame) frame = requestAnimationFrame(sync);
        };
        schedule();
        pane.addEventListener('scroll', schedule, { passive: true });
        return () => {
            cancelAnimationFrame(frame);
            pane.removeEventListener('scroll', schedule);
        };
    }, []);

    return inHero;
};

// Nav items read as paths relative to the logo, matching the section eyebrows (design.md §6)
// The ">" prompt shows on hover/focus/active, as if that path is the command being run
const NavPathPrefix = () => (
    <span className="nav-path-prefix" aria-hidden="true">
        <span className="nav-prompt">&gt;</span>./
    </span>
);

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

const DesktopNavBar = () => {
    const { isFreelance } = useSiteMode();
    const navItems = isFreelance ? FREELANCE_NAV_ITEMS : RECRUITER_NAV_ITEMS;
    const linksClass = useInHero() ? 'nav-hidden' : '';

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
                <div id="navlist-full" className={linksClass}>
                    {navItems.map(item => (
                        <DesktopNavItem
                            key={item.content}
                            content={item.content}
                            dest={item.dest}
                        />
                    ))}
                </div>
                {!isFreelance && (
                    <div id="blog-nav-item-container" className={linksClass}>
                        <DesktopBlogItem />
                    </div>
                )}
                <div id="mode-toggle-desktop-container">
                    <ModeToggle />
                </div>
            </div>
        </div>
    );
};

const DesktopNavItem = ({ content, dest }) => (
    <ScrollLink
        to={dest}
        className="navlistItem"
        activeClass="activeTab"
        containerId={SITE_SCROLL_ID}
        spy={true}
        smooth={true}
        duration={500}
    >
        <NavPathPrefix />
        {content.toLowerCase()}
    </ScrollLink>
);

const DesktopBlogItem = () => (
    <Link href="/blogs" className="blogNavItem">
        <NavPathPrefix />
        blogs
        <AnimatedIcon icon={redirect_icon} class_name="nocss" icon_size={14} />
    </Link>
);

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

        const recruiterSections = ['skills-section', 'experience-section', 'projects-section', 'certificates-section'];
        const freelanceSections = ['works-section', 'process-section', 'testimonials-section', 'about-section'];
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