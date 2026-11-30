// Pure helpers for the certificate cabinet (design.md §14). No React, no DOM.

export const CERT_DOCS = 'https://muditgarg48.github.io/portfolio_data/documents/certifications/';

export const certKey = (cert) => cert.cert_id || cert.file_name;
export const certUrl = (cert) => `${CERT_DOCS}${encodeURIComponent(cert.file_name)}`;
export const certYear = (cert) => String(cert.date ?? '').slice(0, 4) || 'undated';
// The platform it came through comes first in the data ("Coursera", "Google")
export const certIssuer = (cert) => [].concat(cert.issuing_auth ?? [])[0] || 'unknown';
export const certType = (cert) => [].concat(cert.cat ?? [])[0] || 'other';

// Each drawer files the same certificates by a different key
export const DRAWERS = [
    { id: 'year', label: 'year', key: certYear },
    { id: 'issuer', label: 'issuer', key: certIssuer },
    { id: 'type', label: 'type', key: certType },
];

const newestFirst = (a, b) => String(b.date ?? '').localeCompare(String(a.date ?? ''));

// [{ label, items }]. Years newest first; issuers and types biggest group first, then A–Z. Keys match ignoring case
// ("Linkedin Learning" = "LinkedIn Learning"), and the group keeps the first spelling it saw.
export function groupCertificates(certs, drawer) {
    const groups = new Map();
    for (const cert of [...certs].sort(newestFirst)) {
        const label = drawer.key(cert);
        const id = label.toLowerCase();
        if (!groups.has(id)) groups.set(id, { label, items: [] });
        groups.get(id).items.push(cert);
    }
    const list = [...groups.values()];
    return drawer.id === 'year'
        ? list.sort((a, b) => b.label.localeCompare(a.label))
        : list.sort((a, b) => b.items.length - a.items.length || a.label.localeCompare(b.label));
}

// How far right a folder's tab reaches, 0 (front, leftmost) → 1 (as far right as fits). index 0 is the back folder.
// Steps of 0.2, shrinking so a big group still fits. The CSS maps it between a minimum tab width and the stack's edge.
export function tabPosition(index, count) {
    if (count <= 1) return 0;
    const step = Math.min(0.2, 1 / (count - 1));
    return Math.round((count - 1 - index) * step * 1000) / 1000;
}

export function matchesSearch(cert, term) {
    const q = term.trim().toLowerCase();
    if (!q) return true;
    return [cert.name, ...[].concat(cert.issuing_auth ?? []), ...[].concat(cert.topics ?? []), ...[].concat(cert.cat ?? [])]
        .some((value) => String(value).toLowerCase().includes(q));
}

// "2024-07-23" → "jul 2024"
export function shortDate(date) {
    const d = new Date(date);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' }).toLowerCase();
}