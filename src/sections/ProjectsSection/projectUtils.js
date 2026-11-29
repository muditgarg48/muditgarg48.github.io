// Pure helpers for the project folders (design.md §13). No React, no DOM.

const BUILDING = 'COMING SOON';

export const isBuilding = (project) => project.speciality === BUILDING;
export const isFeatured = (project) => Boolean(project.speciality) && !isBuilding(project);

// The project's short name, used in links (#projects/<slug>) and paths: the part before any ":" subtitle,
// or a dotted acronym inside it, since that's what people type ("Meet A.L.F.R.E.D." → "alfred", "RaDAR: Resume…" → "radar").
// A leading "Project" is dropped: every entry is one ("Project Hive" → "hive").
export function toSlug(name = '') {
    const base = name.split(':')[0].trim().replace(/^project\s+/i, '');
    const acronym = base.match(/\b(?:[A-Za-z]\.){2,}/)?.[0];
    return (acronym || base).toLowerCase()
        .replace(/\./g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

// "#projects/<slug>" ↔ slug. A project's window is open exactly when the URL says so.
export const PROJECT_HASH_PREFIX = '#projects/';
export const projectHash = (slug) => `${PROJECT_HASH_PREFIX}${encodeURIComponent(slug)}`;
export function slugFromHash(hash = '') {
    return hash.startsWith(PROJECT_HASH_PREFIX) ? decodeURIComponent(hash.slice(PROJECT_HASH_PREFIX.length)) || null : null;
}

// "active" (< 1 month), "recent" (< 6 months), "archived" (> 1 year), else null
export function activity(lastUpdatedAt, now = new Date()) {
    if (!lastUpdatedAt) return null;
    const date = new Date(lastUpdatedAt);
    if (Number.isNaN(date.getTime()) || date > now) return null;
    const monthsAgo = (n) => {
        const d = new Date(now);
        d.setMonth(d.getMonth() - n);
        return d;
    };
    if (date >= monthsAgo(1)) return 'active';
    if (date >= monthsAgo(6)) return 'recent';
    if (date <= monthsAgo(12)) return 'archived';
    return null;
}

// The status dot's state: building, else how recently the repo moved (active / recent / archived; null in between or undated)
export const projectStatus = (project) => (isBuilding(project) ? 'building' : activity(project.repoLastUpdatedAt));

// The repo lookup failing with 404/private/access means the repo isn't public
export function isPrivateRepo(project) {
    const { github, repoLastUpdatedError } = project;
    if (!github?.repo_owner || !github?.repo_name || !repoLastUpdatedError) return false;
    return /404|not found|private|access/i.test(String(repoLastUpdatedError));
}

// Featured first, then building, then the rest; `then` breaks ties inside each group
const rank = (project) => (isFeatured(project) ? 0 : isBuilding(project) ? 1 : 2);
export const featuredFirst = (then) => (a, b) => rank(a) - rank(b) || then(a, b);

// Undated (unknown or private) projects sort after dated ones, either direction
export function byDate(direction) {
    return (a, b) => {
        const dateA = a.repoLastUpdatedAt ? new Date(a.repoLastUpdatedAt).getTime() : null;
        const dateB = b.repoLastUpdatedAt ? new Date(b.repoLastUpdatedAt).getTime() : null;
        if (dateA === null) return dateB === null ? 0 : 1;
        if (dateB === null) return -1;
        return direction === 'newest' ? dateB - dateA : dateA - dateB;
    };
}