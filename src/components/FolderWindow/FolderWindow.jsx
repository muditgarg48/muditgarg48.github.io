import React, { useLayoutEffect, useRef, useState } from 'react';
import { motion, animate, useMotionValue } from 'framer-motion';
import useModalWindow from '../../hooks/useModalWindow';
import './FolderWindow.css';

const EASE = [0.22, 1, 0.36, 1];

// "Go to the parent folder" (corner-left-up, Lucide, ISC)
const ParentFolderIcon = () => (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M14 9 9 4 4 9" />
        <path d="M20 20h-7a4 4 0 0 1-4-4V4" />
    </svg>
);

/*
 * An opened folder, as a modal window shaped like one (design.md §15): a path tab on the left, a `cd ..` tab on the
 * right, the face below with an accent glow from the top-left corner. The section supplies what's inside.
 * Native <dialog>: focus trap, Esc, top layer and inert page come free. The <dialog> is a transparent full-screen
 * layer holding our own scrim (the browser's ::backdrop can't animate out) and the window, which grows out of
 * `origin` (the clicked thing's centre), or the centre when there is none. Render it inside <AnimatePresence>.
 */
const GROW = {
    initial: { opacity: 0, scale: 0.4 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.4 },
    transition: { duration: 0.32, ease: EASE },
};

const SLIDE = { duration: 0.55, ease: EASE };

/*
 * Options for sections with their own entrance:
 * `windowMotion` replaces the default grow ({ initial, animate, exit, transition }).
 * `from` (the clicked thing's rect) makes the window start as that thing, at its place and width, slide up into the
 * window and slide back on close; pair it with a windowMotion that leaves x, y and scale alone.
 * `cover` is drawn over the face (outside its clip).
 */
export default function FolderWindow({ root, leaf, labelledBy, origin, from, onClose, closeLabel = 'Close', watermark, windowMotion = GROW, cover, children }) {
    const dialogRef = useRef(null);
    const windowRef = useRef(null);
    useModalWindow(dialogRef, windowRef, origin);

    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const scale = useMotionValue(1);
    const [back, setBack] = useState(null);
    useLayoutEffect(() => {
        if (!from) return;
        // Measured before paint, at rest; the motion values reach the style in the frame before that paint, so no flash
        const box = windowRef.current.getBoundingClientRect();
        const start = { x: from.left - box.left, y: from.top - box.top, scale: from.width / box.width };
        windowRef.current.style.transformOrigin = '0 0';
        x.set(start.x);
        y.set(start.y);
        scale.set(start.scale);
        animate(x, 0, SLIDE);
        animate(y, 0, SLIDE);
        animate(scale, 1, SLIDE);
        setBack(start);
    }, [from, x, y, scale]);
    const exit = back ? { ...windowMotion.exit, ...back } : windowMotion.exit;

    return (
        <motion.dialog
            ref={dialogRef}
            className="folder-window-layer"
            aria-labelledby={labelledBy}
            // Esc goes through onClose like every other way out, so the exit animation (and any URL state) stays in step
            onCancel={(event) => { event.preventDefault(); onClose(); }}
        >
            <motion.div
                className="folder-window-scrim"
                aria-hidden="true"
                onClick={onClose}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
            />
            <motion.div
                ref={windowRef}
                className="folder-window"
                {...windowMotion}
                exit={exit}
                style={{ x, y, scale }}
            >
                <div className="folder-window-lip">
                    <p className="folder-window-path" aria-hidden="true">
                        <span className="folder-window-root">{root}</span>
                        <span className="folder-window-leaf">{leaf}</span>
                    </p>
                    <button type="button" className="folder-window-up" onClick={onClose} aria-label={closeLabel}>
                        <span className="folder-window-up-icon"><ParentFolderIcon /></span>
                        cd ..
                    </button>
                </div>

                <div className="folder-window-face">
                    {watermark && (
                        // eslint-disable-next-line @next/next/no-img-element -- static export, remote icon of unknown size
                        <img
                            src={watermark}
                            alt=""
                            aria-hidden="true"
                            className="folder-window-watermark"
                            onError={(event) => { event.currentTarget.style.display = 'none'; }}
                        />
                    )}
                    <div className="folder-window-body">{children}</div>
                </div>
                {cover}
            </motion.div>
        </motion.dialog>
    );
}