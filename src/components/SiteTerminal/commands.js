// Terminal command interpretation: plain functions, no React, no DOM (design.md §12).
// The component only renders results and performs the returned action.

import { MODE_LABELS } from '../../config/siteMode';

// Mode commands by the toggle's words: "my story" or just "story", "your idea" or "idea"
const MODE_COMMANDS = Object.fromEntries(Object.entries(MODE_LABELS).flatMap(([mode, label]) => [
    [label, mode],
    [label.split(' ').at(-1), mode],
]));

// The visitor is the guest on Mudit's machine
export const PS1 = 'guest@mudit:~$';

export const GITHUB = 'https://github.com/muditgarg48';
export const LINKEDIN = 'https://linkedin.com/in/muditgarg48';
export const MAIL = 'mailto:gargmu@tcd.ie';

// shortcut: current city is hard-coded, move to portfolio_data `geo` with the Journey globe (design.md §10)
const WHEREAMI = 'New Delhi, IN · 28.61°N 77.21°E';
// api.github.com/users/muditgarg48 created_at. Never changes, so no fetch (avoids rate limits).
const GITHUB_ACCOUNT_CREATED_AT = '2020-03-22T16:53:14Z';

const ACTION_KINDS = { scroll: 'cd', mode: 'mode', open: 'open', alfred: 'alfred', clear: 'clear' };
const PLAIN_KINDS = ['help', 'tree', 'whoami', 'whereami', 'uptime', 'sudo'];

// Which of the achievement's TERMINAL_COMMANDS a run counts as, if any
export function commandKind(raw, { action, output = '' }) {
    if (action) return ACTION_KINDS[action.type] ?? null;
    const word = raw.trim().toLowerCase().split(/\s+/)[0];
    return PLAIN_KINDS.includes(word) && !output.startsWith('command not found') ? word : null;
}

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

// Projects by short name: the exact slug, else every slug that starts with the query or has it as a word
// ("hive" → project-hive, "candle" → candle-in-dark). Fuzzy only from 3 letters, so a stray letter opens nothing.
export function findProjects(query, projects) {
    const exact = projects.filter(project => project.slug === query);
    if (exact.length || query.length < 3) return exact;
    return projects.filter(project => project.slug.startsWith(query) || project.slug.split('-').includes(query));
}

// Maps what the visitor typed to { output, action, tree?, listing? }. `tree: true` means "render the tree listing as the output";
// `listing` is any other clickable listing ({ root, rows }, rows shaped like buildTree's).
// action: null | { type: 'scroll', id } | { type: 'route' | 'open', href } | { type: 'clear' | 'alfred' } | { type: 'mode', mode }
//       | { type: 'project', slug }
// projects: [{ slug, meta }], only offered where the site has a projects section (recruiter mode)
export function runCommand(raw, { navItems, ctaKey, ctaHref, projects = [], uptime = formatUptime(GITHUB_ACCOUNT_CREATED_AT) }) {
    const input = raw.trim().toLowerCase().replace(/\s+/g, ' ');
    if (!input) return { output: '', action: null };

    const verb = input.split(' ')[0];
    const target = input
        .replace(/^(cd|open|cat|ls|ssh|git clone|mail|mode)\s+/, '')
        .replace(/^(~\/mudit\/|\.\/)/, '')
        .replace(/\/$/, '');

    const hasProjects = projects.length > 0 && navItems.some(item => item.dest === 'projects-section');
    if (hasProjects && verb === 'ls' && target === 'projects') {
        return {
            output: '',
            action: null,
            listing: {
                root: '~/mudit/projects/',
                rows: projects.map(project => ({ name: `${project.slug}/`, meta: project.meta, command: `open ${project.slug}` })),
            },
        };
    }

    // Asking for a project explicitly beats a same-named command: "open alfred" is the project, bare "alfred" wakes the chatbot
    const projectQuery = target.replace(/^projects\//, '');
    if (hasProjects && (projectQuery !== target || ['open', 'cd', 'cat'].includes(verb))) {
        const exact = projects.find(project => project.slug === projectQuery);
        if (exact) return { output: `→ ~/mudit/projects/${exact.slug}`, action: { type: 'project', slug: exact.slug } };
    }

    if (MODE_COMMANDS[target]) {
        const mode = MODE_COMMANDS[target];
        return { output: `→ ${MODE_LABELS[mode]}`, action: { type: 'mode', mode } };
    }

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
                output: `try: tree ${navItems.map(item => item.content.toLowerCase()).join(' ')}${hasProjects ? ' ls projects open <project>' : ''} blogs ${ctaKey} alfred story idea uptime whereami clear`,
                action: null,
            };
        case 'tree':
            return { output: '', action: null, tree: true };
        case 'alfred':
            return { output: 'waking alfred…', action: { type: 'alfred' } };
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
        default: {
            // A project: "open radar", "cd projects/radar", "cat ~/mudit/projects/radar", or just "radar"
            const matches = hasProjects ? findProjects(projectQuery, projects) : [];
            if (matches.length === 1) {
                const { slug } = matches[0];
                return { output: `→ ~/mudit/projects/${slug}`, action: { type: 'project', slug } };
            }
            if (matches.length > 1) {
                return { output: `which one? ${matches.map(project => project.slug).join('  ')}`, action: null };
            }
            return { output: `command not found: ${input}. try help`, action: null };
        }
    }
}