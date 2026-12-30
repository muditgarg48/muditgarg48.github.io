"use client";

import { useEffect, useRef } from 'react';
import { skyline, ROWS, FPS } from './skyline';
import './FooterScene.css';

const LINE = 1.1; // line-height, matches FooterScene.css
const HEIGHT = 0.34; // the city's share of the screen's height: wide but low
const MAX_PX = 15; // never bigger than this, however tall the screen

// The city at night under the blogs strip, in one ink. Height sets the text size; the content width (like every
// section) sets how many columns of city get drawn. Plays only while on screen; one still frame under reduced motion.
// scene/rows/fps: any generator shaped like skyline's, (cols) => (seconds) => text.
// minCols: a scene drawn at a fixed width (the desk) shrinks its text on narrow screens so all of it fits.
// toHtml: for a scene with more than one colour, turns a frame's text into (escaped) HTML.
const FooterScene = ({ scene = skyline, rows = ROWS, fps = FPS, minCols = 0, toHtml = null }) => {
    const stageRef = useRef(null);
    const preRef = useRef(null);

    useEffect(() => {
        const stage = stageRef.current;
        const pre = preRef.current;
        const ctx = document.createElement('canvas').getContext('2d');
        const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let cols = 0;
        let frame = null; // (seconds) => text
        let timer = 0;
        let start = 0;

        const draw = () => {
            const text = frame((performance.now() - start) / 1000);
            if (toHtml) pre.innerHTML = toHtml(text);
            else pre.textContent = text;
        };
        const play = () => {
            if (!timer && frame && !still) timer = setInterval(draw, 1000 / fps);
        };
        const pause = () => {
            clearInterval(timer);
            timer = 0;
        };

        const fit = () => {
            if (!stage.clientWidth) return; // hidden while the page is suspended (a mode switch); fits again once shown
            // One character's width per px of type, measured at 100px for precision
            ctx.font = `100px ${getComputedStyle(stage).fontFamily}`;
            const perPx = ctx.measureText('0'.repeat(100)).width / 10000;
            const px = Math.min(MAX_PX, (window.innerHeight * HEIGHT) / (rows * LINE),
                minCols ? stage.clientWidth / (minCols * perPx) : Infinity);
            stage.style.fontSize = `${px}px`;
            const next = Math.floor(stage.clientWidth / (px * perPx));
            if (next === cols) return;
            cols = next;
            frame = scene(cols);
            start = performance.now();
            draw();
        };

        const resize = new ResizeObserver(fit);
        resize.observe(stage);
        document.fonts?.ready.then(fit); // Geist Mono may land after the first measure
        const visible = new IntersectionObserver(([entry]) => (entry.isIntersecting ? play() : pause()));
        visible.observe(stage);

        return () => {
            pause();
            resize.disconnect();
            visible.disconnect();
        };
    }, [scene, rows, fps, minCols, toHtml]);

    return (
        <div className="footer-scene" ref={stageRef} aria-hidden="true">
            <pre ref={preRef} />
        </div>
    );
};

export default FooterScene;
