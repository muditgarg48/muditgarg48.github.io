"use client";

import { useEffect, useRef } from 'react';
import { skyline, ROWS, FPS } from './skyline';
import './FooterScene.css';

const LINE = 1.1; // line-height, matches FooterScene.css
const HEIGHT = 0.34; // the city's share of the screen's height: wide but low
const MAX_PX = 15; // never bigger than this, however tall the screen

// The city at night under the blogs strip, in one ink. Height sets the text size; the content width (like every
// section) sets how many columns of city get drawn. Plays only while on screen; one still frame under reduced motion.
const FooterScene = () => {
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
            pre.textContent = frame((performance.now() - start) / 1000);
        };
        const play = () => {
            if (!timer && frame && !still) timer = setInterval(draw, 1000 / FPS);
        };
        const pause = () => {
            clearInterval(timer);
            timer = 0;
        };

        const fit = () => {
            const px = Math.min(MAX_PX, (window.innerHeight * HEIGHT) / (ROWS * LINE));
            stage.style.fontSize = `${px}px`;
            ctx.font = `${px}px ${getComputedStyle(stage).fontFamily}`;
            const next = Math.floor(stage.clientWidth / (ctx.measureText('0'.repeat(100)).width / 100));
            if (next === cols) return;
            cols = next;
            frame = skyline(cols);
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
    }, []);

    return (
        <div className="footer-scene" ref={stageRef} aria-hidden="true">
            <pre ref={preRef} />
        </div>
    );
};

export default FooterScene;
