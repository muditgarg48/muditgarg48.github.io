// Pure helpers for the Journey log (design.md §10). No React, no DOM.
// Everything comes from the experience and education files: what happened, and where (each entry's `geo`).

// "Sept '21" → sortable time. Missing start = before everything, "Present" = after everything.
export function parseDate(value) {
    if (!value) return -Infinity;
    if (value.toLowerCase() === 'present') return Infinity;
    const match = value.match(/([a-zA-Z]+)\s*'(\d{2})/);
    if (!match) return 0;
    const month = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'].indexOf(match[1].slice(0, 3).toLowerCase());
    return Date.UTC(2000 + Number(match[2]), Math.max(month, 0));
}

const asEntry = (from) => (e) => ({
    ...e,
    from,
    ...(from === 'experience'
        ? { kind: 'work', title: e.role, key: `work:${e.name}:${e.start}` }
        : { kind: 'study', title: e.major ? `${e.degree} in ${e.major}` : e.degree, key: `study:${e.name}:${e.start}` }),
});

const hasPoint = (p) => typeof p?.lat === 'number' && typeof p?.lng === 'number';

// The two entry files → the log and its trail. Each entry says where you were in its own `geo` (and `team_geo` when a
// remote team sat elsewhere); the journey's order is the entries' start dates. Nothing about places lives in code.
//   rows    every entry, newest first, each with `where` (the city you were in), `team` (a remote team's city),
//           `step` (its place in the journey, oldest 0), its git-graph `lane` and the line `segs` through its row
//   lanes   how many lanes the graph needs
//   cities  the cities on the trail; legs  the moves between them, in order (`remote` legs were never travelled)
//   km      distance actually travelled (remote legs left out)
export function buildJourney(experience = [], education = []) {
    const all = [...experience.map(asEntry('experience')), ...education.map(asEntry('education'))];
    const cities = {}; // by host: entries in one city share it, so the map draws it once
    const city = (geo) => {
        if (!hasPoint(geo) || !geo.host) return null; // a missing or broken geo leaves the entry without a place
        return (cities[geo.host] ??= { id: geo.host, name: geo.city ?? geo.host, host: geo.host, lat: geo.lat, lng: geo.lng });
    };

    // Walk the entries oldest first. A move to a new city is a leg; a remote team elsewhere is a link, not a move.
    const legs = [];
    const at = new Map(); // entry key → { step, where, team }
    let here = null;
    [...all].sort((a, b) => parseDate(a.start) - parseDate(b.start)).forEach((entry, step) => {
        const where = city(entry.geo);
        const team = city(entry.team_geo);
        if (where && here && where !== here) legs.push({ from: here, to: where, remote: false, step });
        if (team && team !== (where ?? here)) legs.push({ from: where ?? here ?? team, to: team, remote: true, step });
        if (where) here = where;
        at.set(entry.key, { step, where, team: team && team !== where ? team : null });
    });

    const rows = all
        .map((entry) => ({ entry, ...at.get(entry.key) }))
        .sort((a, b) => parseDate(b.entry.start) - parseDate(a.entry.start) || b.step - a.step);
    const lanes = layoutGraph(rows);

    const km = legs.filter((l) => !l.remote).reduce((sum, l) => sum + distanceKm(l.from, l.to), 0);
    return { rows, lanes, cities: Object.values(cities), legs, km };
}

// git log --graph for a life: each entry is a commit at its start. An entry still running when later ones start is
// a branch alongside them, forking off the main line at the newest row it overlaps and ending at its own row.
// Sets row.lane and row.segs ([{ lane, kind: 'full' | 'top' | 'bottom' | 'fork' }]); returns the lane count.
function layoutGraph(rows) {
    const spans = rows.map((row, i) => {
        const end = parseDate(row.entry.end);
        let top = i;
        while (top > 0 && parseDate(rows[top - 1].entry.start) < end) top--;
        return { top, bottom: i };
    });
    const taken = []; // per lane: spans already in it
    rows.forEach((row, i) => {
        const span = spans[i];
        let lane = 0;
        while (taken[lane]?.some((s) => s.top <= span.bottom && span.top <= s.bottom)) lane++;
        (taken[lane] ??= []).push(span);
        row.lane = lane;
        row.segs = [];
    });
    // the main line runs through every row
    rows.forEach((row, i) => {
        if (rows.length < 2) return;
        row.segs.push({ lane: 0, kind: i === 0 ? 'bottom' : i === rows.length - 1 ? 'top' : 'full' });
    });
    rows.forEach((row, i) => {
        if (!row.lane) return;
        const { top } = spans[i];
        rows[top].segs.push({ lane: row.lane, kind: 'fork' });
        for (let r = top + 1; r < i; r++) rows[r].segs.push({ lane: row.lane, kind: 'full' });
        row.segs.push({ lane: row.lane, kind: 'top' });
    });
    return Math.max(1, taken.length);
}

const slug = (text = '') => text.toLowerCase().replace(/\./g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// The entry's file in the window path: "general-motors", "trinity-college-dublin/bai" (the degree's short form tells
// two degrees at one place apart)
export function entryLeaf(entry) {
    const short = entry.kind === 'study' && entry.degree?.match(/\(([^)]+)\)/)?.[1];
    return short ? `${slug(entry.name)}/${slug(short)}` : slug(entry.name);
}

// 53.35°N 6.26°W
export const formatCoord = ({ lat, lng }, digits = 2) =>
    `${Math.abs(lat).toFixed(digits)}°${lat >= 0 ? 'N' : 'S'} ${Math.abs(lng).toFixed(digits)}°${lng >= 0 ? 'E' : 'W'}`;

export function distanceKm(a, b) {
    const rad = Math.PI / 180;
    const h = Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lng - a.lng) * rad) / 2) ** 2;
    return 2 * 6371 * Math.asin(Math.sqrt(h));
}

// The numbers that carry a line ("96.4%", "top 10", "200+", "60-80%"), so they can be set apart
export const FIGURE = /(top \d+%?|\d+(?:\.\d+)?(?:-\d+)?%|\d+\+)/gi;

// ===== The globe behind the log: land as dots =====
// The whole world at 1° on an equal-area grid: 180 rows from the north pole down, each with round(360·cos(lat)) cells
// from 180°W east, so dots stay evenly spaced on the sphere. Land from world-atlas land-50m (d3-geo geoContains); the
// mask is run lengths in base 36, alternating sea and land, starting with sea. 11,866 land dots.
const MASK_STEP = 1;
const MASK = '3l.1.11.2.2.4.13.4.1.5.1.1.16.1.1.2.1.8.a.1.1.1.y.5.1.8.8.1.c.1.s.1.1.3.1.2.1.a.6.2.g.1.x.2.1.1.3.a.7.1.i.1.u.1.1.1.1.1.1.4.2.b.k.1.7.3.w.3.1.1.1.3.5.a.j.2.4.1.1.6.6.2.o.1.8.1.8.a.k.1.7.6.z.2.6.1.1.3.6.a.l.1.5.1.1.7.1.3.1.1.4.1.q.5.2.3.1.4.6.a.n.1.4.1.1.g.3.2.a.1.h.1.1.4.5.5.5.b.n.2.3.k.2.5.g.2.e.3.2.1.1.7.5.8.j.1.c.2.1.s.d.8.2.3.1.1.1.5.3.1.2.1.1.4.5.b.f.4.a.4.1.x.1.2.1.1.4.j.2.1.5.2.1.1.2.3.6.9.g.8.2.1.2.9.1.13.4.l.1.7.1.2.1.1.1.3.4.8.j.a.2.1j.4.t.6.4.4.7.7.1.b.8.1.2.2.a.1.17.2.1.2.x.6.3.6.5.6.5.b.4.1.4.2.1m.6.10.2.1.1.3.6.5.8.3.b.5.1.1u.9.w.2.1.6.3.6.4.m.5.2.1x.8.x.4.1.2.1.3.1.8.4.m.5.2.1t.1.5.1.1.7.y.8.3.b.3.n.5.2.1t.3.5.6.1.3.9.1.p.8.4.c.1.o.6.2.3.1.1q.3.3.f.4.7.n.9.4.2.1.z.7.3.1.1.1p.2.1.3.1.l.2.8.1.1.l.8.5.1.2.u.1.5.2.1.3.2.1r.9.2.l.1.1.1.9.n.8.8.u.3.7.2.1.1.1.1.1.1p.a.3.k.1.e.p.6.8.w.1.6.2.1.1.3.1t.a.4.10.r.4.a.v.2.7.2.4.1t.b.4.12.t.1.d.t.1.1.2.a.1.1.1w.b.3.13.2.1.r.2.e.r.2.2.2.4.28.9.2.15.1.1.t.2.e.s.2.1.4.1.2b.1.1.8.1.1a.t.1.e.x.2.2.2f.8.1.1b.1.1.16.1.1.w.1.3.2h.1.1.1m.12.6.2.10.2j.1.2.1o.14.4.3.w.2p.1s.14.6.2.y.2n.2.1.1s.14.18.m.1.3.1.8.3.1m.1w.15.1.2.16.m.2.2.1.7.4.1n.1y.14.1.2.19.9.2.a.3.1.3.6.2.1q.4.1.1u.14.19.2.2.4.1.2.2.2.2.9.8.6.3.1o.5.3.1u.13.1a.9.4.1.1.2.3.7.a.5.3.1m.6.3.1x.13.1b.9.7.3.3.6.3.3.4.6.2.1.1.1k.28.12.1e.7.6.1.4.3.1.3.4.g.2.1g.1.5.9.1.20.13.1e.7.2.1.3.1.5.1.3.2.3.h.3.1f.2.1.2.1.a.2.21.12.1g.7.c.1.3.2.3.h.4.1e.6.3.8.2.24.10.1i.6.b.2.5.2.3.h.4.1i.4.2.7.2.26.11.1j.2.4.8.9.1.5.1.1.2.1.1x.4.2.6.3.28.11.1p.9.l.1w.5.3.3.6.29.10.1m.e.l.1x.6.1.3.2.1.1.2g.w.1n.g.k.20.4.1.2.3.2k.v.1o.k.5.3.9.21.8.1.2n.2.1.r.1p.m.4.5.7.22.8.1.2o.1.2.r.1q.o.1.2f.2z.1.2.f.3.2.5.2.1q.1e.2.1r.30.1.1.d.c.2.1p.14.1.c.2.1q.31.2.2.b.d.2.1o.15.2.c.3.1o.35.1.2.b.d.2.1o.16.2.d.6.1k.37.1.2.b.e.1.1n.19.2.d.7.6.1.1b.39.1.3.9.23.1a.2.d.3.2.9.1b.2.1.39.1.2.8.k.1.1i.1c.2.j.9.18.3.1.3f.7.d.1.1.2.1m.1d.3.j.9.15.29.1.1d.7.8.2.3.1.3.2.1k.1e.2.j.9.h.4.f.2.1.3q.8.6.3.9.3.1i.1e.3.h.e.d.5.d.3.1.2g.1.1b.8.5.3.e.3.1e.1f.3.g.e.c.8.b.3.2.3t.9.3.3.d.1.1.4.3.1.19.1f.4.e.g.a.a.b.3.1.3x.c.1x.1h.3.c.h.a.b.b.d.2.3p.a.1x.1h.3.a.k.8.c.2.1.a.c.2.3v.8.1t.1j.3.9.l.6.h.a.b.2.3x.9.l.1.16.1l.1.6.p.5.h.b.4d.6.1t.1l.1.4.r.5.i.a.c.1.42.4.1t.1n.a.1.k.5.h.2.2.7.b.2.2.1.41.2.b.1.2.1.1g.1m.6.2.o.4.i.1.4.5.d.1.2.1.42.2.8.9.2.1.1c.1l.1.6.p.4.i.1.5.3.b.1.2.1.46.2.3.1.3.e.1b.1s.p.2.1.1.o.1.g.1.2.1.44.4.1.h.1.1.1a.1r.q.1.2.1.h.2.o.2.47.1.2.j.1a.1q.u.2.h.1.o.2.4b.k.1a.e.1.19.v.1.j.1.f.1.4.1.1.3.4b.o.17.a.5.17.1g.2.d.3.4j.q.1l.2.1.13.1c.2.3.3.a.5.4j.r.1o.11.1e.2.2.3.9.4.4l.r.1p.10.1g.2.2.2.7.7.a.1.48.t.1o.y.1j.3.1.1.5.9.a.1.47.t.1o.y.1k.4.6.9.3.3.4.1.47.w.1l.x.1m.3.1.1.4.9.9.1.2.1.1.1.42.s.1.3.1.3.1i.x.1n.3.6.7.2.3.5.1.4.2.41.v.1.4.1j.v.1o.6.3.7.2.3.e.5.3u.16.1d.t.1q.4.9.1.4.2.4.1.3.1.2.b.3q.18.1d.s.1r.3.e.1.f.a.3p.19.1b.r.1t.1.e.1.h.8.5.1.3j.19.1b.r.1u.3.p.1.4.9.7.1.3g.18.1b.q.1w.5.q.9.3o.17.1c.q.21.1.4.1.1.2.3.2.d.3.3.2.3n.16.1d.q.26.1.4.1.m.2.a.1.3b.15.1d.r.2z.1.3m.13.1e.q.2g.1.1.1.9.1.3t.11.1f.q.8.1.27.6.5.1.3t.10.1e.r.8.2.25.6.6.2.3s.10.1d.s.7.2.22.1.2.6.6.3.3r.z.1d.s.5.3.20.c.5.4.k.1.37.w.1d.r.4.5.1z.e.3.4.w.1.2v.v.1d.o.6.6.1x.h.1.5.3s.t.1d.n.7.5.1x.n.3r.t.1e.l.8.5.1w.o.3q.s.1e.k.9.4.1t.t.e.1.38.r.1f.k.8.4.1r.v.f.1.37.q.1g.j.8.4.1p.y.3j.o.1i.j.8.4.1o.z.3i.l.1k.j.8.3.1o.10.3g.k.1l.g.b.1.1p.10.3e.j.1m.f.20.10.3d.j.1l.f.21.z.3a.k.1l.e.21.y.39.j.1m.d.20.y.38.j.1m.b.21.x.37.h.1o.a.21.w.37.g.1n.9.22.8.7.g.35.g.1n.8.21.7.9.2.1.b.35.b.1.3.1o.1.27.3.d.1.2.a.33.d.4f.a.j.1.2i.d.4e.8.31.d.4c.8.k.1.2e.c.4e.1.1.1.m.3.2b.9.52.3.2b.9.4y.1.1.1.2b.6.4e.2.i.3.2a.7.49.2.i.1.2b.5.49.1.h.2.28.7.4m.3.28.5.4k.3.26.6.4i.1.26.6.6j.6.6g.5.6c.4.69.2.5.2.5w.3.5z.2.1.1.5u.3.h.1.1a5.2.4c.1.47.1.5c.3.h.3.1.2.4.1.1.3.1n.2.18.4.9.n.1j.1.13.b.3.q.1.1.1a.4.10.a.3.t.17.3.n.1.1.2.4.d.1.u.13.2.1.2.h.o.1.v.r.1.7.1.1.2.e.o.1.u.q.4.1.1.1.4.c.1g.k.3.2.a.c.1d.e.j.b.1a.c.i.9.19.9.1.1.g.9.16.1.1.7.e.1.1.1.1.3.1.2.14.6.1.1.e.5.1.2.z.9.c.2.1.1.1.2.w.7.d.3.u.7.b.1.1.1.r.3.13.1.1.1.33';

// Every land cell's centre as a unit vector (x toward 0°E on the equator, z north), flat: [x, y, z, x, y, z, …]
export const LAND = (() => {
    const runs = MASK.split('.').map((run) => parseInt(run, 36));
    const out = [];
    let run = 0;
    let left = runs[0];
    let land = false;
    const rad = Math.PI / 180;
    for (let r = 0; r < 180 / MASK_STEP; r++) {
        const lat = 90 - (r + 0.5) * MASK_STEP;
        const cols = Math.max(1, Math.round((360 * Math.cos(lat * rad)) / MASK_STEP));
        for (let c = 0; c < cols; c++) {
            while (left === 0 && run < runs.length - 1) { left = runs[++run]; land = !land; }
            left--;
            if (!land) continue;
            const lng = -180 + ((c + 0.5) * 360) / cols;
            out.push(Math.cos(lat * rad) * Math.cos(lng * rad), Math.cos(lat * rad) * Math.sin(lng * rad), Math.sin(lat * rad));
        }
    }
    return new Float32Array(out);
})();

// Ease in, fast through the middle, ease out: every globe turn uses it
export const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

