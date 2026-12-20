import { useEffect, useLayoutEffect, useRef } from 'react';
import KindIcon from './KindIcon';
import { LAND, formatCoord, easeInOutCubic } from './journeyUtils';

const RAD = Math.PI / 180;
// '#00abf0' at an alpha, as rgba(): canvas doesn't take color-mix()
const fade = (hex, a) => {
    const n = parseInt(hex.replace('#', '').slice(0, 6), 16);
    return Number.isNaN(n) ? hex : `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};
const toVec = ({ lat, lng }) => [Math.cos(lat * RAD) * Math.cos(lng * RAD), Math.cos(lat * RAD) * Math.sin(lng * RAD), Math.sin(lat * RAD)];

// Points along the great circle from a to b, as unit vectors
function greatCircle(a, b, steps = 48) {
    const [va, vb] = [toVec(a), toVec(b)];
    const angle = Math.acos(Math.min(1, va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2]));
    return Array.from({ length: steps + 1 }, (_, s) => {
        const t = s / steps;
        const [wa, wb] = angle ? [Math.sin((1 - t) * angle) / Math.sin(angle), Math.sin(t * angle) / Math.sin(angle)] : [1 - t, t];
        return [0, 1, 2].map((k) => wa * va[k] + wb * vb[k]);
    });
}

const OVERVIEW = 0.6; // how far the globe shrinks to show the whole route

// Where the camera looks: the place itself, or between it and a remote team so both are in sight. Work with no place
// (clients anywhere) pulls back to the whole route instead. `out` shrinks the globe.
const focusOf = (row, cities) => {
    const where = row?.where;
    if (!where) {
        if (!row || !cities.length) return null;
        const mean = (k) => cities.reduce((sum, c) => sum + c[k], 0) / cities.length;
        return { lng: mean('lng'), lat: mean('lat'), out: OVERVIEW };
    }
    return row.team ? { lng: (where.lng + row.team.lng) / 2, lat: (where.lat + row.team.lat) / 2, out: 0 } : { lng: where.lng, lat: where.lat, out: 0 };
};

// design.md §10: the guiding light. A glimpse of the planet's edge, turned so the place of the entry being read faces
// you. Canvas, drawn only when something changes (a move, a resize): no frame loop at rest. It repeats the log, so
// it's hidden from screen readers.
const JourneyTrail = ({ journey, active }) => {
    const { cities, legs, km } = journey;
    const canvasRef = useRef(null);
    const pingRef = useRef(null);
    const pinsRef = useRef({}); // city id → its pin
    const viewRef = useRef(null); // { lng, lat, dip, out }
    const drawRef = useRef(() => {});

    const step = active?.step ?? -1;
    const where = active?.where;
    const team = active?.team;
    const focus = focusOf(active, cities);
    const lived = new Set(journey.rows.map((r) => r.where?.id).filter(Boolean)).size;
    const remote = legs.filter((l) => l.remote).length;
    const visited = new Set(journey.rows.filter((r) => r.where && r.step <= step).map((r) => r.where.id));
    // a pin shows what you did there: the entry being read, a remote team's work, else the latest entry there
    const kindAt = (city) =>
        city === where ? active.entry.kind : city === team ? 'work' : (journey.rows.find((r) => r.where === city)?.entry.kind ?? 'work');
    const stateOf = (city) => (city === where ? 'is-here' : city === team ? 'is-team' : visited.has(city.id) ? 'is-seen' : '');

    // Everything the frame needs, read fresh each draw (refreshed after each render, before the turn effect runs)
    useLayoutEffect(() => { drawRef.current = () => {
        const canvas = canvasRef.current;
        const view = viewRef.current;
        if (!canvas || !view) return;
        const ctx = canvas.getContext('2d');
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const [w, h] = [canvas.clientWidth, canvas.clientHeight];
        if (!w || !h) return;
        if (canvas.width !== Math.round(w * dpr)) canvas.width = Math.round(w * dpr);
        if (canvas.height !== Math.round(h * dpr)) canvas.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        const style = getComputedStyle(canvas);
        const color = (name) => style.getPropertyValue(name).trim();
        const [accent, muted] = [color('--font-primary-color'), color('--font-secondary-color')];

        // The globe's left edge just inside the canvas; the place sits a little past the middle, near the edge,
        // so the curve of the planet shows. A move pulls back (dip) as far as the distance needs.
        // where the edge and the place sit, as shares of the width, come from the CSS (they change with the layout)
        const limb = parseFloat(color('--limb')) || 0.05;
        const focusX = parseFloat(color('--focus-x')) || 0.5;
        const R = Math.max(h * 0.92, w * (1 - limb) * 1.05) * (1 - view.dip) * (1 - view.out);
        const GLOW = 16; // px of lit air past the edge, kept inside the canvas so it never gets cut
        const cx = Math.max(w * limb, GLOW + 4) + R;
        const cy = h * 0.5;
        const swing = Math.asin(Math.max(-0.95, Math.min(0.95, (w * focusX - cx) / R)));

        // rotation: turn the focus to face us (z by -lng, then y by lat), then swing it left of centre
        const [sl, cl, sp, cp, st, ct] = [Math.sin(view.lng * RAD), Math.cos(view.lng * RAD), Math.sin(view.lat * RAD), Math.cos(view.lat * RAD), Math.sin(swing), Math.cos(swing)];
        const project = (x, y, z) => {
            const x1 = x * cl + y * sl;
            const y1 = -x * sl + y * cl;
            const x2 = x1 * cp + z * sp;
            const z2 = -x1 * sp + z * cp;
            const depth = x2 * ct - y1 * st;
            const sx = x2 * st + y1 * ct;
            return [cx + R * sx, cy - R * z2, depth];
        };

        // night side of the planet, and the thin lit air along its edge
        const glow = ctx.createRadialGradient(cx, cy, R - 2, cx, cy, R + GLOW);
        glow.addColorStop(0, fade(accent, 0.28));
        glow.addColorStop(1, fade(accent, 0));
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(cx, cy, R + GLOW, 0, Math.PI * 2);
        ctx.fill();
        const body = ctx.createRadialGradient(cx - R * 0.9, cy, R * 0.1, cx, cy, R);
        body.addColorStop(0, color('--card-bg'));
        body.addColorStop(1, color('--bg-color'));
        ctx.fillStyle = body;
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = fade(accent, 0.4);
        ctx.lineWidth = 1;
        ctx.stroke();

        // land: a dot per cell, fainter and smaller as it turns away. Dots (and pins) come in only past the log's text
        // (--dots-from to --dots-full, shares of the width), so behind the entries only the planet's curved edge shows.
        const [dotsFrom, dotsFull] = [parseFloat(color('--dots-from')) || 0, parseFloat(color('--dots-full')) || 0];
        const revealAt = (x) => (dotsFull > dotsFrom ? Math.min(1, Math.max(0, (x / w - dotsFrom) / (dotsFull - dotsFrom))) : 1);
        ctx.fillStyle = muted;
        for (let i = 0; i < LAND.length; i += 3) {
            const [x, y, d] = project(LAND[i], LAND[i + 1], LAND[i + 2]);
            if (d <= 0.02 || x < -4 || x > w + 4 || y < -4 || y > h + 4) continue;
            const reveal = revealAt(x);
            if (!reveal) continue;
            const size = 0.8 + 1.4 * d;
            ctx.globalAlpha = (0.1 + 0.38 * d) * reveal;
            ctx.fillRect(x - size / 2, y - size / 2, size, size);
        }
        ctx.globalAlpha = 1;

        // legs, lit as the reading reaches them; a remote link is dashed and lit only while it's read
        for (const leg of legs) {
            const lit = leg.remote ? leg.step === step : leg.step <= step;
            ctx.strokeStyle = lit ? accent : fade(muted, 0.4);
            ctx.lineWidth = lit ? 1.75 : 1.25;
            ctx.setLineDash(leg.remote ? [3, 5] : []);
            ctx.beginPath();
            let pen = false;
            for (const v of greatCircle(leg.from, leg.to)) {
                const [x, y, d] = project(...v);
                if (d <= 0) { pen = false; continue; }
                if (pen) ctx.lineTo(x, y); else ctx.moveTo(x, y);
                pen = true;
            }
            ctx.stroke();
        }
        ctx.setLineDash([]);

        // cities: city lights on the canvas where you were; the pins (HTML, kind icons) are moved onto them
        let ping = null;
        for (const city of cities) {
            const pin = pinsRef.current[city.id];
            const [x, y, d] = project(...toVec(city));
            const reveal = revealAt(x);
            if (pin) pin.style.display = d <= 0.05 || !reveal ? 'none' : '';
            if (d <= 0.05 || !reveal) continue;
            const here = city === where;
            if (here || visited.has(city.id)) {
                const light = ctx.createRadialGradient(x, y, 0, x, y, here ? 34 : 18);
                light.addColorStop(0, fade(accent, (here ? 0.45 : 0.22) * reveal));
                light.addColorStop(1, fade(accent, 0));
                ctx.fillStyle = light;
                ctx.fillRect(x - 34, y - 34, 68, 68);
            }
            if (pin) {
                pin.style.translate = `${x}px ${y}px`;
                pin.style.opacity = reveal;
                // label to the right, unless another city sits just to the right (patiala.in over kanpur.in)
                pin.dataset.flip = cities.some((o) => {
                    if (o === city) return false;
                    const [ox, oy, od] = project(...toVec(o));
                    return od > 0 && ox > x && ox - x < 90 && Math.abs(oy - y) < 24;
                });
            }
            if (here) ping = [x, y];
        }
        if (pingRef.current) {
            pingRef.current.style.display = ping ? '' : 'none';
            if (ping) pingRef.current.style.translate = `${ping[0]}px ${ping[1]}px`;
        }
    }; });

    // Turn to the new focus: ease in, fast through the middle, ease out, pulling back on long moves
    const focusKey = focus ? `${focus.lng.toFixed(3)},${focus.lat.toFixed(3)},${focus.out}` : '';
    useEffect(() => {
        if (!focus) return;
        const from = viewRef.current;
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!from || reduce) {
            viewRef.current = { ...focus, dip: 0 };
            drawRef.current();
            return;
        }
        const dLng = ((focus.lng - from.lng + 540) % 360) - 180;
        const dLat = focus.lat - from.lat;
        const dOut = focus.out - from.out;
        const distance = Math.hypot(dLng, dLat);
        if (distance < 0.01 && !dOut) {
            drawRef.current();
            return;
        }
        const duration = Math.min(1600, 700 + distance * 12);
        // zooming out or in already shows the way: no extra pull-back then
        const dip = dOut ? 0 : Math.min(0.4, distance / 180);
        let raf;
        let start;
        const tick = (now) => {
            start ??= now;
            const t = Math.min(1, (now - start) / duration);
            const e = easeInOutCubic(t);
            viewRef.current = { lng: from.lng + dLng * e, lat: from.lat + dLat * e, dip: dip * Math.sin(Math.PI * t), out: from.out + dOut * e };
            drawRef.current();
            if (t < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [focusKey, step]);

    useEffect(() => {
        const observer = new ResizeObserver(() => drawRef.current());
        observer.observe(canvasRef.current);
        return () => observer.disconnect();
    }, []);

    return (
        <aside className="trail" aria-hidden="true">
            {/* pins and ping inside the globe's mask, so they fade at its edges with it */}
            <div className="trail-globe">
                <canvas ref={canvasRef} />
                <span ref={pingRef} className="trail-ping" />
                {cities.map((city) => (
                    <span key={city.id} ref={(el) => { pinsRef.current[city.id] = el; }} className={`trail-pin ${stateOf(city)}`} style={{ display: 'none' }}>
                        <span className="trail-pin-head"><KindIcon kind={kindAt(city)} size={11} /></span>
                        <span className="trail-pin-label">{city.host}</span>
                    </span>
                ))}
            </div>
            <div className="trail-head">
                <p className="trail-cmd"><span>$</span> whereami</p>
                <dl className="trail-readout">
                    <div><dt>loc</dt><dd>{where ? <><strong>{where.host}</strong> {formatCoord(where)}</> : <><strong>anywhere</strong> {active?.entry.mode?.toLowerCase()}</>}</dd></div>
                    {team && <div><dt>team</dt><dd><strong>{team.host}</strong> remote</dd></div>}
                </dl>
                <p className="trail-total">
                    {lived} {lived === 1 ? 'city' : 'cities'} · {Math.round(km).toLocaleString('en')} km travelled{remote > 0 && ` · ${remote} remote`}
                </p>
            </div>
        </aside>
    );
};

export default JourneyTrail;
