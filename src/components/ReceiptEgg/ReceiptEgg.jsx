"use client";

import { useEffect, useRef, useState } from 'react';
import AlfredMascot from '../../sections/ChatbotSection/ChatWindow/AlfredMascot';
import { PX, LAMP, draw } from '../../sections/ChatbotSection/ChatWindow/mascot/sprites';
import { HOME_DOOR, DOOR_PART } from '../FloatingButton/FloatingButton';
import ShareIcon from '../../assets/svg/ShareIcon';
import { pictureOf, sharePicture } from '../../utils/sharePicture';
import { achievementReport } from '../../utils/achievements';
import { play } from '../../utils/sound';
import { reducedMotion } from '../../sections/ChatbotSection/ChatWindow/mascot/hooks';
import AchievementList from '../AchievementList/AchievementList';
import './ReceiptEgg.css';

// The easter egg at the very end of the page (both modes), for whoever presses the button they were told not to:
// the page slides away and a receipt of their achievements prints, alone, with ALFRED pottering about below it.

const PRINT_DELAY_MS = 1000;

const useAchievementReport = () => {
    const [report, setReport] = useState(null);
    useEffect(() => {
        const id = setTimeout(() => {
            setReport(achievementReport());
            if (!reducedMotion()) play('print'); // reduced motion skips the printing animation, so its sound too
        }, PRINT_DELAY_MS);
        return () => clearTimeout(id);
    }, []);
    return report;
};

const shareReceipt = (printer, { rows, done }) => sharePicture({
    image: pictureOf(printer, { host: printer.closest('.receipt-egg'), frameClass: 'receipt-capture', skipClass: 'receipt-share' }),
    title: "My receipt from Mudit's website",
    text: `My receipt from Mudit's website:\n${rows.filter((r) => r.started).map((r) => `${r.label}: ${r.value}`).join('\n')}\nAchieved: ${done} of ${rows.length}`,
    url: `${window.location.origin}/`,
    filename: 'mudit-receipt.png',
});

const Receipt = () => {
    const report = useAchievementReport();
    const [stamp] = useState(() => new Date().toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }));
    const [copied, setCopied] = useState(false);
    const printerRef = useRef(null);
    const slotRef = useRef(null);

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
            <div className="receipt-slot" ref={slotRef} aria-hidden="true" />
            <div
                className={`receipt-paper${report ? ' is-printed' : ''}`}
                tabIndex={0}
                aria-label="Your receipt"
                onScroll={(e) => slotRef.current.style.setProperty('--roll', `${-e.currentTarget.scrollTop}px`)}
            >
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
                        <p className="receipt-sub">Your achievements · {stamp}</p>
                        <AchievementList rows={report.rows} className="receipt-lines" />
                        <div className="receipt-total">
                            <span>Achieved</span>
                            <span>{report.done} / {report.rows.length}</span>
                        </div>
                        <p className="receipt-hint">Kept on this device only · expires in {report.daysLeft} {report.daysLeft === 1 ? 'day' : 'days'}</p>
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
