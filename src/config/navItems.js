// Sections per site mode, shared by the navbar and the site terminal
export const RECRUITER_NAV_ITEMS = [
    { content: "ABOUT", dest: "about-section" },
    // Hyphenated: it's also the navbar path and the terminal's `cd skill-graph`, matching SectionHeading's slug
    { content: "SKILL-GRAPH", dest: "skills-section" },
    { content: "JOURNEY", dest: "experience-section" },
    { content: "PROJECTS", dest: "projects-section" },
    { content: "CERTIFICATES", dest: "certificates-section" },
];

export const FREELANCE_NAV_ITEMS = [
    { content: "WORKS", dest: "works-section" },
    { content: "ABOUT", dest: "about-section" },
    { content: "SERVICES", dest: "services-section" },
    { content: "PROCESS", dest: "process-section" },
    { content: "TESTIMONIALS", dest: "testimonials-section" },
];

// Below this site-pane width the navbar collapses to a hamburger and the hero terminal hides.
// Keep in sync with the 920px container query in WelcomeSection.css.
export const NAV_MOBILE_BREAKPOINT = 920;