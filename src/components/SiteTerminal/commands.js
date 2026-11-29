// Terminal command interpretation: plain functions, no React, no DOM (design.md §12).
// The component only renders results and performs the returned action.

// The visitor is the guest on Mudit's machine
export const PS1 = 'guest@mudit:~$';

export const GITHUB = 'https://github.com/muditgarg48';
export const LINKEDIN = 'https://linkedin.com/in/muditgarg48';
export const MAIL = 'mailto:gargmu@tcd.ie';

// shortcut: current city is hard-coded, move to portfolio_data `geo` with the Journey globe (design.md §10)
const WHEREAMI = 'New Delhi, IN · 28.61°N 77.21°E';
// api.github.com/users/muditgarg48 created_at. Never changes, so no fetch (avoids rate limits).
const GITHUB_ACCOUNT_CREATED_AT = '2020-03-22T16:53:14Z';

// Whole months between an ISO date and now, as "6y 8m"
export function formatUptime(sinceIso, now = new Date()) {
    const since = new Date(sinceIso);
    if (Number.isNaN(since.getTime())) return null;
    let months = (now.getFullYear() - since.getFullYear()) * 12 + (now.getMonth() - since.getMonth());
    if (now.getDate() < since.getDate()) months -= 1;
    if (months < 0) return null;
    return `${Math.floor(months / 12)}y ${months % 12}m`;
}

// The `tree` listing: each row is a clickable shortcut for a command runCommand understands
export function buildTree({ navItems, isFreelance, treeCounts = {} }) {
    return [
        ...navItems.map(item => ({
            name: `${item.content.toLowerCase()}/`,
            meta: treeCounts[item.dest],
            command: `cd ${item.content.toLowerCase()}`,
        })),
        ...(isFreelance ? [] : [{ name: 'blogs/', meta: '↗', command: 'cd blogs' }]),
        isFreelance
            ? { name: 'whatsapp.lnk', meta: '↗', command: 'open whatsapp' }
            : { name: 'resume.pdf', meta: '↗', command: 'open resume.pdf' },
    ];
}

// Maps what the visitor typed to { output, action, tree? }. `tree: true` means "render the tree listing as the output".
// action: null | { type: 'scroll', id } | { type: 'route' | 'open', href } | { type: 'clear' | 'alfred' } | { type: 'mode', mode }
export function runCommand(raw, { navItems, ctaKey, ctaHref, uptime = formatUptime(GITHUB_ACCOUNT_CREATED_AT) }) {
    const input = raw.trim().toLowerCase().replace(/\s+/g, ' ');
    if (!input) return { output: '', action: null };

    const target = input
        .replace(/^(cd|open|cat|ls|ssh|git clone|mail|mode)\s+/, '')
        .replace(/^(~\/mudit\/|\.\/)/, '')
        .replace(/\/$/, '');

    const section = navItems.find(item => item.content.toLowerCase() === target);
    if (section) return { output: `→ ./${target}`, action: { type: 'scroll', id: section.dest } };

    const links = {
        [ctaKey]: ctaHref,
        [`${ctaKey}.pdf`]: ctaHref,
        github: GITHUB,
        linkedin: LINKEDIN,
        mudit: MAIL,
        mail: MAIL,
    };
    if (links[target]) return { output: `opening ${target}…`, action: { type: 'open', href: links[target] } };

    switch (target) {
        case 'help':
            return {
                output: `try: tree ${navItems.map(item => item.content.toLowerCase()).join(' ')} blogs ${ctaKey} alfred recruiter freelance uptime whereami clear`,
                action: null,
            };
        case 'tree':
            return { output: '', action: null, tree: true };
        case 'alfred':
            return { output: 'waking alfred…', action: { type: 'alfred' } };
        case 'recruiter':
        case 'freelance':
            return { output: `→ ${target} mode`, action: { type: 'mode', mode: target } };
        case 'blogs':
            return { output: '→ /blogs', action: { type: 'route', href: '/blogs' } };
        case 'whoami':
            return { output: "guest. you're on mudit's machine, try help", action: null };
        case 'whereami':
            return { output: WHEREAMI, action: null };
        case 'uptime':
            return { output: uptime ? `${uptime} since first commit` : 'uptime unavailable', action: null };
        case 'clear':
            return { output: '', action: { type: 'clear' } };
        case 'sudo':
        case 'sudo su':
            return { output: 'nice try.', action: null };
        default:
            return { output: `command not found: ${input}. try help`, action: null };
    }
}