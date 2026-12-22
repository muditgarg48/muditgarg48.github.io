"use client";

import { useEffect, useRef, useState } from 'react';
import FooterScene from '../BlogsSection/FooterScene';
import { SITE_SCROLL_ID, useSitePaneWidth } from '../../hooks/sitePane';
import { workshop, desk, studio, tinted, DESK_W, ROWS, FPS } from './scenes';
import './FreelanceEnding.css';

// The freelance page's end, right under About me (the recruiter page ends on the blog wall's city).
// TEMPORARY: a picker between three candidates, judged in place; keep the pick, delete the rest and the switcher.

// Wide panes get desk and workshop side by side as one scene; narrow ones flip between them
const WIDE = 1000; // site-pane px
const ENDINGS = {
    studio: { caption: 'Where all of the above happens. Nothing leaves unchecked.', scene: studio, minCols: 140, toHtml: tinted, wide: true },
    workshop: { caption: 'Now you know me. Nothing leaves my workshop unchecked.', scene: workshop, wide: false },
    desk: { caption: 'Where all of the above happens. ALFRED supervises.', scene: desk, minCols: DESK_W, toHtml: tinted, wide: false },
    receipt: { caption: "Talk is cheap. Here's your visit, measured by this page." },
};

// Real things to compare a scroll with, shortest first (metres)
const LENGTHS = [[0.5, 'a cat'], [2, 'a front door'], [5.5, 'a giraffe'], [11, 'a bus'], [30, 'a blue whale']];

const s1 = (ms) => `${(ms / 1000).toFixed(1)} s`;

// Everything on the receipt is measured in the visitor's browser, on this visit: no made-up numbers.
// Lines a browser can't measure (layout shifts and the paint timing aren't in every browser) are left off.
const useVisitReport = (printing) => {
    const lcp = useRef(null);
    const cls = useRef(null);
    const [report, setReport] = useState(null);

    // Buffered, so they include everything since the page opened, not just since this mounted
    useEffect(() => {
        const types = PerformanceObserver.supportedEntryTypes ?? [];
        const observers = [];
        if (types.includes('largest-contentful-paint')) {
            const o = new PerformanceObserver((list) => { lcp.current = list.getEntries().at(-1).startTime; });
            o.observe({ type: 'largest-contentful-paint', buffered: true });
            observers.push(o);
        }
        if (types.includes('layout-shift')) {
            cls.current = 0;
            const o = new PerformanceObserver((list) => {
                list.getEntries().forEach((e) => { if (!e.hadRecentInput) cls.current += e.value; });
            });
            o.observe({ type: 'layout-shift', buffered: true });
            observers.push(o);
        }
        return () => observers.forEach((o) => o.disconnect());
    }, []);

    useEffect(() => {
        if (!printing || report) return undefined;
        // Smoothness: frames the browser actually drew in one second
        let frames = 0;
        let raf = requestAnimationFrame(function count() { frames++; raf = requestAnimationFrame(count); });
        const done = setTimeout(() => {
            cancelAnimationFrame(raf);
            const nav = performance.getEntriesByType('navigation')[0];
            const ready = lcp.current ?? (nav ? nav.loadEventEnd || nav.domContentLoadedEventEnd : null);
            const imgs = [...document.querySelectorAll('img')];
            const pane = document.getElementById(SITE_SCROLL_ID);
            const metres = pane ? ((pane.scrollTop + pane.clientHeight) / 96) * 0.0254 : 0;
            const longer = LENGTHS.filter(([m]) => m <= metres).at(-1);
            const secs = Math.round(performance.now() / 1000);

            setReport([
                ready && ['Ready to use in', s1(ready), ready <= 2500 ? "Google's bar for fast is 2.5 s" : null],
                ['Smoothness', `${frames} frames a second`, frames >= 55 ? 'as smooth as your screen goes' : null],
                cls.current !== null && ['Things jumping around', cls.current < 0.01 ? 'none' : cls.current < 0.1 ? 'barely' : 'a little', 'nothing moved as you read'],
                imgs.length > 0 && ['Pictures described', `${imgs.filter((img) => img.hasAttribute('alt')).length} of ${imgs.length}`, 'so blind visitors hear them too'],
                ['Your screen', `${window.innerWidth} × ${window.innerHeight}`, 'the page reshaped to fit it'],
                ['You scrolled', `${metres.toFixed(1)} m`, longer ? `longer than ${longer[1]}` : null],
                ['Time here', secs >= 60 ? `${Math.floor(secs / 60)} min ${secs % 60} s` : `${secs} s`, 'thanks for staying'],
            ].filter(Boolean));
        }, 1000);
        return () => { clearTimeout(done); cancelAnimationFrame(raf); };
    }, [printing, report]);

    return report;
};

const Receipt = () => {
    const ref = useRef(null);
    const [printing, setPrinting] = useState(false);
    const report = useVisitReport(printing);
    const [stamp] = useState(() => new Date().toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }));

    // Printed for you when you get here, so the numbers are this visit's
    useEffect(() => {
        const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setPrinting(true); io.disconnect(); } }, { threshold: 0.4 });
        io.observe(ref.current);
        return () => io.disconnect();
    }, []);

    return (
        <div className="receipt-printer" ref={ref}>
            <div className="receipt-slot" aria-hidden="true" />
            <div className={`receipt-paper${report ? ' is-printed' : ''}`}>
                {!report ? (
                    <p className="receipt-wait">{printing ? 'Checking your visit…' : ' '}</p>
                ) : (
                    <div className="receipt">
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

const FreelanceEnding = ({ ctaLink }) => {
    const wide = useSitePaneWidth() >= WIDE;
    const tabs = Object.keys(ENDINGS).filter((name) => ENDINGS[name].wide === undefined || ENDINGS[name].wide === wide);
    const [chosen, setPick] = useState(null);
    const pick = tabs.includes(chosen) ? chosen : tabs[0];
    const { caption, scene, minCols, toHtml } = ENDINGS[pick];

    return (
        <section className={`freelance-ending is-${pick}`} aria-label="Thanks for reading">
            {/* TEMPORARY: the picker */}
            <div className="ending-picker">
                {tabs.map((name) => (
                    <button key={name} type="button" className={name === pick ? 'is-on' : undefined} onClick={() => setPick(name)}>{name}</button>
                ))}
            </div>

            {scene ? (
                <>
                    <p className="ending-caption">{caption}</p>
                    <FooterScene scene={scene} rows={ROWS} fps={FPS} minCols={minCols} toHtml={toHtml} />
                </>
            ) : (
                <div className="ending-receipt-layout">
                    <div className="ending-pitch">
                        <p className="ending-caption">{caption}</p>
                        <p className="ending-body">
                            While you scrolled, this page timed itself: how fast it was ready, how smooth it ran,
                            whether anything jumped about. Every website I make gets the same checks before it goes live.
                        </p>
                        {ctaLink && (
                            <a className="ending-cta" href={ctaLink} target="_blank" rel="noreferrer">
                                Start your project <span aria-hidden="true">↗</span>
                            </a>
                        )}
                    </div>
                    <Receipt />
                </div>
            )}
        </section>
    );
};

export default FreelanceEnding;
