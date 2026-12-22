"use client";

import { useEffect, useRef, useState } from 'react';
import AlfredMascot from '../../sections/ChatbotSection/ChatWindow/AlfredMascot';
import { PX, LAMP, draw } from '../../sections/ChatbotSection/ChatWindow/mascot/sprites';
import { HOME_DOOR, DOOR_PART } from '../FloatingButton/FloatingButton';
import ShareIcon from '../../assets/svg/ShareIcon';
import { pictureOf, sharePicture } from '../../utils/sharePicture';
import { SITE_SCROLL_ID } from '../../hooks/sitePane';
import './ReceiptEgg.css';

// The easter egg at the very end of the page (both modes), for whoever presses the button they were told not to:
// the page slides away and a receipt for their visit prints, alone, with ALFRED pottering about below it
// (his idle life from the chat: strolls, headphones, laptop, tea, binoculars; a click tips his hat).

// Real things to compare a scroll with, shortest first (metres)
const LENGTHS = [[0.5, 'a cat'], [2, 'a front door'], [5.5, 'a giraffe'], [11, 'a bus'], [30, 'a blue whale']];

const s1 = (ms) => `${(ms / 1000).toFixed(1)} s`;

// Everything on the receipt is measured in the visitor's browser, on this visit: no made-up numbers.
// A line a browser can't measure (layout shifts aren't in every browser) is left off.
// Load time is the page's own load event, not the largest paint: that one keeps updating until the first input,
// so it can read far too long.
const useVisitReport = () => {
    const [report, setReport] = useState(null);

    useEffect(() => {
        // Buffered, so it includes everything since the page opened, not just since this mounted
        const types = PerformanceObserver.supportedEntryTypes ?? [];
        let cls = null;
        const observers = [];
        if (types.includes('layout-shift')) {
            cls = 0;
            const o = new PerformanceObserver((list) => {
                list.getEntries().forEach((e) => { if (!e.hadRecentInput) cls += e.value; });
            });
            o.observe({ type: 'layout-shift', buffered: true });
            observers.push(o);
        }

        // Taken now, before anything moves: how far down they'd scrolled to find the button
        const pane = document.getElementById(SITE_SCROLL_ID);
        const metres = pane ? ((pane.scrollTop + pane.clientHeight) / 96) * 0.0254 : 0;

        // Smoothness: frames the browser actually drew in one second
        let frames = 0;
        let raf = requestAnimationFrame(function count() { frames++; raf = requestAnimationFrame(count); });
        const done = setTimeout(() => {
            cancelAnimationFrame(raf);
            const nav = performance.getEntriesByType('navigation')[0];
            const ready = nav ? nav.loadEventEnd || nav.domContentLoadedEventEnd : null;
            const imgs = [...document.querySelectorAll(`#${SITE_SCROLL_ID} img`)];
            const longer = LENGTHS.filter(([m]) => m <= metres).at(-1);
            const secs = Math.round(performance.now() / 1000);

            setReport([
                ready && ['Page loaded in', s1(ready), ready <= 2500 ? "Google's bar for fast is 2.5 s" : null],
                ['Smoothness', `${frames} frames a second`, frames >= 55 ? 'as smooth as your screen goes' : null],
                cls !== null && ['Things jumping around', cls < 0.01 ? 'none' : cls < 0.1 ? 'barely' : 'a little', cls < 0.1 ? 'nothing moved as you read' : null],
                imgs.length > 0 && ['Pictures described', `${imgs.filter((img) => img.hasAttribute('alt')).length} of ${imgs.length}`, 'so blind visitors hear them too'],
                ['Your screen', `${window.innerWidth} × ${window.innerHeight}`, 'the page reshaped to fit it'],
                ['You scrolled', `${metres.toFixed(1)} m`, longer ? `longer than ${longer[1]}` : null],
                ['Time here', secs >= 60 ? `${Math.floor(secs / 60)} min ${secs % 60} s` : `${secs} s`, 'thanks for staying'],
            ].filter(Boolean));
        }, 1000);

        return () => {
            clearTimeout(done);
            cancelAnimationFrame(raf);
            observers.forEach((o) => o.disconnect());
        };
    }, []);

    return report;
};

// Share the receipt like a testimonial note (utils/sharePicture): a picture of it, printed, in a frame of the page
// colour (.receipt-capture), no share button; the words are its lines.
const shareReceipt = (printer, report) => sharePicture({
    image: pictureOf(printer, { host: printer.closest('.receipt-egg'), frameClass: 'receipt-capture', skipClass: 'receipt-share' }),
    title: "My receipt from Mudit's website",
    text: `My receipt from Mudit's website:\n${report.map(([key, value]) => `${key}: ${value}`).join('\n')}\nTotal: 0.00, on the house.`,
    url: `${window.location.origin}/`,
    filename: 'mudit-receipt.png',
});

const Receipt = () => {
    const report = useVisitReport();
    const [stamp] = useState(() => new Date().toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }));
    const [copied, setCopied] = useState(false);
    const printerRef = useRef(null);

    const share = async () => {
        try {
            if (!(await shareReceipt(printerRef.current, report))) return;
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Failed to share the receipt:', err);
        }
    };

    return (
        <div className="receipt-printer" ref={printerRef}>
            <div className="receipt-slot" aria-hidden="true" />
            <div className={`receipt-paper${report ? ' is-printed' : ''}`}>
                {!report ? (
                    <p className="receipt-wait" role="status">Checking your visit…</p>
                ) : (
                    <div className="receipt">
                        <button
                            type="button"
                            className={`receipt-share${copied ? ' is-copied' : ''}`}
                            onClick={share}
                            aria-label="Share your receipt"
                            title="Share"
                        >
                            {copied ? <span aria-hidden="true">✓</span> : <ShareIcon />}
                            <span className="receipt-share-done" role="status">{copied ? 'Copied' : ''}</span>
                        </button>
                        <p className="receipt-logo">Mudit.</p>
                        <p className="receipt-sub">Receipt for your visit · {stamp}</p>
                        <dl className="receipt-lines">
                            {report.map(([key, value, hint]) => (
                                <div key={key}>
                                    <dt>{key}</dt>
                                    <dd>{value}</dd>
                                    {hint && <dd className="receipt-hint">{hint}</dd>}
                                </div>
                            ))}
                        </dl>
                        <div className="receipt-total">
                            <span>Total</span>
                            <span>0.00</span>
                        </div>
                        <p className="receipt-hint">This visit&apos;s on the house.</p>
                        <div className="receipt-barcode" aria-hidden="true" />
                        <p className="receipt-thanks">Thank you, come again!</p>
                        <span className="receipt-stamp" aria-hidden="true">Quality checked</span>
                    </div>
                )}
            </div>
        </div>
    );
};

// ALFRED's home along the floor, pixel art at his own scale and in his palette (mascot.css): one character per
// pixel, '.' empty. f frame/desk (ink) · b panel/screen (card) · s glass/text (blue) · y brass/light (signal) ·
// k metal (muted) · t mug (ink) · c the cursor (blinks).
const PAINT = { f: 'px-lid', b: 'px-screen', s: 'px-text', y: 'px-bulb', k: 'px-base', t: 'px-cup', c: 'px-text egg-cursor' };

// His front door, the one beside the chat button (FloatingButton), wide open with the light on. There the screen
// edge is its right jamb; standing free on the floor it gets one of its own.
const DOOR = HOME_DOOR.map((row) => `${row}f`);
const DOOR_PAINT = Object.fromEntries(Object.entries(DOOR_PART).map(([ch, part]) => [ch, `px-${part}`]));

const COMPUTER = [
    '.....llllllllllll....',
    '.....lbbbbbbbbbbl....',
    '.....lbsssbssbbbl....',
    '.....lbssbsssbbbl....',
    '.....lbsssssbbbbl....',
    '.....lbcbbbbbbbbl....',
    '.....llllllllllll....',
    '..........kk.........',
    '.tt.....kkkkkkk......',
    '.tt.kkkkkkkkkkkkk....',
    'fffffffffffffffffffff',
    '.k.................k.',
    '.k.................k.',
    '.k.................k.',
    '.k.................k.',
    '.k.................k.',
].map((row) => row.replace(/l/g, 'f'));

const Prop = ({ rows, className, paint = PAINT }) => {
    const d = draw([{ rows }]);
    return (
        <svg className={className} width={rows[0].length * PX} height={rows.length * PX} viewBox={`0 0 ${rows[0].length} ${rows.length}`} shapeRendering="crispEdges" aria-hidden="true">
            {Object.entries(d).map(([ch, path]) => <path key={ch} className={paint[ch]} d={path} />)}
        </svg>
    );
};

const ReceiptEgg = ({ onClose }) => {
    const backRef = useRef(null);

    // A dialog: focus starts on the way back, Escape closes
    useEffect(() => {
        backRef.current?.focus();
        const onKey = (e) => { if (e.key === 'Escape') onClose(); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    return (
        <div className="receipt-egg" role="dialog" aria-modal="true" aria-label="A receipt for your visit">
            <button type="button" className="receipt-egg-back" ref={backRef} onClick={onClose}>
                <span aria-hidden="true">←</span> Back to the site
            </button>
            <div className="receipt-egg-stage">
                <Receipt />
            </div>
            <div className="receipt-egg-floor">
                <div className="receipt-egg-home">
                    <Prop rows={DOOR} className="egg-door" paint={DOOR_PAINT} />
                    <Prop rows={LAMP} className="egg-lamp" />
                    <Prop rows={COMPUTER} className="egg-computer" />
                </div>
                <AlfredMascot state="idle" activity={0} />
            </div>
        </div>
    );
};

export default ReceiptEgg;
