import { useRef, useEffect, useState, useId } from 'react';
import Link from 'next/link';
import ShareIcon from '../../assets/svg/ShareIcon';
import './TestimonialNotes.css';

// Testimonials as notes pinned to the desk (design.md §18.4): a row of taped paper notes you swipe through, each
// stamped with the logo of who it's from, with a share button. Used by freelance Testimonials (and its case pages)
// and by the journey's entry windows in recruiter mode; colours come from the mode's palette.
// notes: [{ key, quote, name, role, avatar, date, logo, links: [{ href, label, external }], path }]
// (path: where a shared note links, on this site)

// The row's edges fade only on a side that has more notes past it (classes, not state: no re-render per scroll frame)
const updateFades = (row) => {
    if (!row) return;
    row.classList.toggle('has-before', row.scrollLeft > 4);
    row.classList.toggle('has-after', row.scrollLeft + row.clientWidth < row.scrollWidth - 4);
};

// How far one note is from the next (note + gap). Notes are centre-padded, so note i is centred at i steps.
const noteStep = (row) => {
    const [first, second] = row.children;
    return second ? second.offsetLeft - first.offsetLeft : row.scrollWidth;
};

// Glide the row to a note, animated here frame by frame, with snapping off until it lands exactly on the note.
// Not the browser's smooth scroll: that jumps instantly where it's turned off (a browser setting), and snapping
// coming back on mid-glide yanks it. Reduced motion jumps straight there. Returns a cancel function that only stops
// the frames: whatever cancels it (another glide, a grab) moves the row next and turns snapping back on itself.
const GLIDE_MS = 380;
const glideTo = (row, index) => {
    const from = row.scrollLeft;
    const to = index * noteStep(row);
    const done = () => row.classList.remove('is-gliding');
    if (from === to || matchMedia('(prefers-reduced-motion: reduce)').matches) {
        row.scrollLeft = to;
        done();
        return () => {};
    }
    row.classList.add('is-gliding');
    const start = performance.now();
    let raf;
    const frame = (now) => {
        const t = Math.min(1, (now - start) / GLIDE_MS);
        row.scrollLeft = from + (to - from) * (1 - (1 - t) ** 3); // ease-out cubic
        if (t < 1) raf = requestAnimationFrame(frame);
        else done();
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
};

// A picture of the note as it looks on the page: a copy of it, straightened, in a padded frame of the page colour
// (room for its tape and shadow), placed out of sight beside the row so it keeps the same styles; no share button.
// The library loads on first use; the fonts' CSS is worked out once and reused.
let fontCSS;
const noteImage = async (li) => {
    const { toBlob, getFontEmbedCSS } = await import('html-to-image');
    const frame = document.createElement('div');
    frame.className = 'testimonials-capture';
    const copy = li.cloneNode(true);
    copy.style.width = `${li.offsetWidth}px`;
    frame.appendChild(copy);
    li.closest('.testimonials').appendChild(frame);
    try {
        fontCSS ??= getFontEmbedCSS(frame).catch(() => '');
        return await toBlob(frame, {
            pixelRatio: 2,
            style: { opacity: '1' }, // the frame is see-through on the page, not in the picture
            fontEmbedCSS: await fontCSS,
            filter: (node) => !node.classList?.contains('testimonials-share'),
        });
    } finally {
        frame.remove();
    }
};

// Share a note: the device's own share sheet where there is one (with the picture when it takes files), else the
// picture and the words copied together (apps paste whichever they take), else just the words.
// Resolves true when copied (to say so), false when shared or cancelled.
const shareNote = async (li, note) => {
    const url = `${window.location.origin}${note.path ?? '/'}`;
    const text = `“${note.quote.trim()}”\n— ${[note.name, note.role].filter(Boolean).join(', ')}`;
    const image = noteImage(li);
    image.catch(() => {}); // a failed picture falls back to words below, not an unhandled rejection

    if (navigator.share) {
        const blob = await image.catch(() => null);
        const files = blob ? [new File([blob], `testimonial-${note.name.trim().toLowerCase().replace(/\W+/g, '-')}.png`, { type: 'image/png' })] : [];
        const data = { title: `What ${note.name} says about working with Mudit`, text, url };
        try {
            await navigator.share(files.length && navigator.canShare?.({ ...data, files }) ? { ...data, files } : data);
        } catch (err) {
            if (err.name !== 'AbortError') throw err; // AbortError: closed the share sheet
        }
        return false;
    }

    try {
        // the picture goes in as a promise so the copy starts inside the click (Safari requires it)
        await navigator.clipboard.write([new ClipboardItem({
            'image/png': image.then((blob) => blob ?? Promise.reject(new Error('no image'))),
            'text/plain': new Blob([`${text}\n${url}`], { type: 'text/plain' }),
        })]);
    } catch {
        await navigator.clipboard.writeText(`${text}\n${url}`);
    }
    return true;
};

// The logo itself as a rubber stamp, all in one SVG filter (no new images or data):
//   ink: the logo's dark, solid parts (a light part, like white letters on a coloured block, stays paper), pushed solid;
//   edges roughened a touch; an outline traced round the shape at a gap, like the rim of a cut rubber stamp (fainter);
//   worn: speckles of paper showing through; then the whole lot in accent ink.
// Needs a logo on a see-through background: one on a solid background prints as a block, and an all-white logo
// prints nothing. Units are the viewBox's (160 × 100); the logo is inset so its outline has room.
const Stamp = ({ logo }) => {
    const id = `stamp-${useId().replace(/[^\w-]/g, '')}`;
    return (
        <svg className="testimonials-stamp" viewBox="0 0 160 100" aria-hidden="true">
            <filter id={id} filterUnits="userSpaceOnUse" x="0" y="0" width="160" height="100" colorInterpolationFilters="sRGB">
                {/* ink = opacity less lightness, then pushed toward solid */}
                <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -0.2126 -0.7152 -0.0722 1 0" />
                <feComponentTransfer result="ink">
                    <feFuncA type="linear" slope="2.6" intercept="-0.35" />
                </feComponentTransfer>
                <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="3" result="grain" />
                <feDisplacementMap in="ink" in2="grain" scale="1.6" xChannelSelector="R" yChannelSelector="G" result="rough" />
                {/* the outline: the shape grown by 5.5, less the shape grown by 4, at 70% */}
                <feMorphology in="ink" operator="dilate" radius="4" result="near" />
                <feMorphology in="ink" operator="dilate" radius="5.5" result="far" />
                <feComposite in="far" in2="near" operator="out" />
                <feComponentTransfer result="outline">
                    <feFuncA type="linear" slope="0.7" />
                </feComponentTransfer>
                <feMerge result="print">
                    <feMergeNode in="outline" />
                    <feMergeNode in="rough" />
                </feMerge>
                {/* worn: where the grain runs high, no ink */}
                <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -12 0 0 0 8.3" result="wear" />
                <feComposite in="print" in2="wear" operator="in" result="worn" />
                <feFlood className="testimonials-stamp-ink" />
                <feComposite in2="worn" operator="in" />
            </filter>
            <image href={logo} x="8" y="8" width="144" height="84" preserveAspectRatio="xMaxYMax meet" filter={`url(#${id})`} />
        </svg>
    );
};

const TestimonialNotes = ({ notes, className = '' }) => {
    const rowRef = useRef(null);
    const dragRef = useRef(null);
    const justDraggedRef = useRef(false);
    const cancelGlideRef = useRef(() => {});
    const [copied, setCopied] = useState(null);

    const share = async (e, note) => {
        try {
            if (!(await shareNote(e.currentTarget.closest('li'), note))) return;
            setCopied(note.key);
            setTimeout(() => setCopied((k) => (k === note.key ? null : k)), 2000);
        } catch (err) {
            console.error('Failed to share testimonial:', err);
        }
    };

    useEffect(() => {
        const row = rowRef.current;
        const sync = () => updateFades(row);
        sync();
        window.addEventListener('resize', sync);
        return () => window.removeEventListener('resize', sync);
    }, [notes.length]);

    if (notes.length === 0) return null;

    const glide = (index) => {
        const row = rowRef.current;
        cancelGlideRef.current();
        cancelGlideRef.current = glideTo(row, Math.min(notes.length - 1, Math.max(0, index)));
    };

    // One note per click, from the note in the centre (or the one a glide is heading to: Math.round settles mid-glide)
    const step = (dir) => {
        const row = rowRef.current;
        if (row) glide(Math.round(row.scrollLeft / noteStep(row)) + dir);
    };

    // Mouse drag to swipe (touch and trackpads scroll natively). Snapping is off while dragging; on release the row
    // settles on the next note the way it was dragged, or springs back from a short drag (under 15% of a note).
    const onPointerDown = (e) => {
        if (e.pointerType !== 'mouse' || e.button !== 0 || notes.length < 2) return;
        dragRef.current = { x: e.clientX, left: rowRef.current.scrollLeft, dx: 0, moved: false, id: e.pointerId };
    };

    const onPointerMove = (e) => {
        const drag = dragRef.current;
        if (!drag) return;
        const row = rowRef.current;
        drag.dx = e.clientX - drag.x;
        if (!drag.moved && Math.abs(drag.dx) > 5) {
            drag.moved = true;
            cancelGlideRef.current(); // grabbed mid-glide: the hand takes over from where it is
            drag.left = row.scrollLeft;
            drag.x = e.clientX;
            drag.dx = 0;
            row.classList.add('is-dragging');
            row.setPointerCapture(drag.id);
        }
        if (drag.moved) row.scrollLeft = drag.left - drag.dx;
    };

    const onPointerUp = () => {
        const drag = dragRef.current;
        dragRef.current = null;
        if (!drag?.moved) return;
        const row = rowRef.current;
        const at = row.scrollLeft / noteStep(row);
        glide(drag.dx < 0 ? Math.ceil(at - 0.15) : Math.floor(at + 0.15));
        row.classList.remove('is-dragging'); // after the glide has turned its own no-snapping on, so there's no gap
        // the click that ends a drag isn't a click on whatever was under the mouse (a note's link)
        justDraggedRef.current = true;
        setTimeout(() => { justDraggedRef.current = false; }, 0);
    };

    const onClickCapture = (e) => {
        if (!justDraggedRef.current) return;
        e.preventDefault();
        e.stopPropagation();
    };

    return (
        <div className={`testimonials ${className}`.trim()}>
            {notes.length > 1 && (
                <div className="testimonials-controls">
                    <button type="button" className="testimonials-arrow" onClick={() => step(-1)} aria-label="Previous testimonials">←</button>
                    <button type="button" className="testimonials-arrow" onClick={() => step(1)} aria-label="More testimonials">→</button>
                </div>
            )}

            <ul
                className={`testimonials-notes${notes.length === 1 ? ' is-single' : ''}`}
                ref={rowRef}
                onScroll={(e) => updateFades(e.currentTarget)}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
                onClickCapture={onClickCapture}
                // photos and logos would start the browser's own image drag instead
                onDragStart={(e) => e.preventDefault()}
            >
                {notes.map((note) => {
                    const isCopied = copied === note.key;
                    return (
                        <li key={note.key} className="testimonials-note" itemScope itemType="https://schema.org/Review">
                            {/* their stamp of approval, pressed on by the signature */}
                            {note.logo && <Stamp logo={note.logo} />}
                            <span className="testimonials-tape" aria-hidden="true" />
                            <button
                                type="button"
                                className={`testimonials-share${isCopied ? ' is-copied' : ''}`}
                                onClick={(e) => share(e, note)}
                                aria-label={`Share what ${note.name} said`}
                                title="Share"
                            >
                                {isCopied ? <span aria-hidden="true">✓</span> : <ShareIcon />}
                                <span className="testimonials-share-done" role="status">{isCopied ? 'Copied' : ''}</span>
                            </button>
                            <span className="testimonials-mark" aria-hidden="true">“</span>
                            <blockquote className="testimonials-quote" itemProp="reviewBody">{note.quote}</blockquote>

                            <div className="testimonials-sign" itemProp="author" itemScope itemType="https://schema.org/Person">
                                {note.avatar ? (
                                    // eslint-disable-next-line @next/next/no-img-element -- static export, remote photo
                                    <img className="testimonials-avatar" src={note.avatar} alt="" loading="lazy" />
                                ) : (
                                    <span className="testimonials-avatar is-initial" aria-hidden="true">{note.name?.[0]}</span>
                                )}
                                <div>
                                    <p className="testimonials-name" itemProp="name">{note.name}</p>
                                    {note.role && <p className="testimonials-meta">{note.role}</p>}
                                    {note.date && <p className="testimonials-meta">{note.date}</p>}
                                </div>
                            </div>

                            {note.links?.map((link) => (link.external ? (
                                <a key={link.href} href={link.href} target="_blank" rel="noreferrer" className="testimonials-link">
                                    {link.label} <span aria-hidden="true">↗</span>
                                </a>
                            ) : (
                                <Link key={link.href} href={link.href} className="testimonials-link">
                                    {link.label} <span aria-hidden="true">→</span>
                                </Link>
                            )))}
                        </li>
                    );
                })}
            </ul>
        </div>
    );
};

export default TestimonialNotes;
