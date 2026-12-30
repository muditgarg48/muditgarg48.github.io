"use client";

import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import SectionHeading from '../../components/SectionHeading/SectionHeading';
import { MAIL } from '../../components/SiteTerminal/commands';
import WebsiteLogo from '../../components/WebsiteLogo/WebsiteLogo';
import { found } from '../../utils/achievements';
import { GET_UP_MS, alfredSays } from '../../utils/alfredSays';
import { loadPaperSounds } from '../../utils/sound';
import Blank, { answersIn, focusBlank } from './Blank';
import { createCrumple } from './crumple';
import { canDeliver, deliver, footnote } from './deliver';
import { FORMS } from './forms';
import { emailOf, problemWith } from './letter';
import { isStill, reopen, replay, turnInto } from './paper';
import { createPlane } from './plane';
import './DibsSection.css';
import './paper.css';

// The contact form nobody calls one (design.md §21): a note with blanks to fill in, emailed to Mudit without a server.
// Delivered, it folds into a paper plane; if not, it's crumpled and there's a new sheet.

const REDACT_MS = 700; // the CSS's 0.45s, and a moment to see it
const RENEW_MS = 700; // the CSS's dibs-leave and dibs-arrive

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const Note = ({ form: { blanks, button }, problem, isBusy, onSubmit, onInput }) => (
    <form className="dibs-note" noValidate onSubmit={onSubmit} onInput={onInput} onFocus={loadPaperSounds}>
        <span className="dibs-tape" aria-hidden="true" />
        <div className="dibs-letter">
            {blanks.map((blank) => <Blank key={blank.name ?? blank.before} {...blank} isWrong={Boolean(blank.name) && blank.name === problem?.name} />)}
        </div>
        {/* Spam trap: people never see it, and whatever ticks it isn't delivered */}
        <input type="checkbox" name="botcheck" className="dibs-trap" tabIndex={-1} aria-hidden="true" />
        <p className="dibs-fine">Sent to my inbox through Web3Forms, with your time zone, language, kind of device and the site you came from. I use it only to get back to you and to keep track of who&apos;s interested.</p>
        <p className="dibs-error" role="alert">{problem?.message}</p>
        <button type="submit" className="dibs-go" aria-disabled={isBusy}>
            {isBusy ? 'Sending…' : button}
            <span aria-hidden="true">↗</span>
        </button>
    </form>
);

const Stamp = ({ stamp, date }) => (
    <svg className="dibs-stamp" viewBox="-37 -12.5 74 25" aria-hidden="true">
        <rect x="-35" y="-10.5" width="70" height="21" rx="1.5" />
        <rect className="dibs-stamp-rim" x="-36.4" y="-11.9" width="72.8" height="23.8" rx="2.4" />
        <text y="0.5" textAnchor="middle">{stamp}</text>
        <text className="dibs-stamp-date" y="7" textAnchor="middle">{date}</text>
    </svg>
);

const TryAgain = ({ whatsapp, onClick }) => (
    <p className="dibs-tryit">
        <span id="dibs-failed">That didn&apos;t go through, but nothing you wrote is lost.</span>{' '}
        <button type="button" onClick={onClick} aria-describedby="dibs-failed">Try again</button>, or{' '}
        {whatsapp
            ? <a href={whatsapp} target="_blank" rel="noreferrer">message me on WhatsApp</a>
            : <a href={MAIL}>email me directly</a>}.
    </p>
);

const FoldAgain = ({ isFolding, onClick }) => (
    <p className="dibs-tryit">
        This really folds. Try it with a sheet of paper.{' '}
        <button type="button" onClick={onClick} aria-disabled={isFolding}>Fold it again</button>
    </p>
);

const DibsSection = ({ mode, whatsapp }) => {
    const form = FORMS[mode];
    const [status, setStatus] = useState('idle'); // idle · sending · folding · sent, or crumpling · crumpled · renewing · idle
    const [problem, setProblem] = useState(null); // the first blank to put right: { name, message }
    const [date, setDate] = useState('');
    const [isRefolding, setRefolding] = useState(false);
    const stageRef = useRef(null);
    const planeRef = useRef(null);
    const paperRef = useRef(null);
    const isBusy = status !== 'idle' && status !== 'renewing';
    const isSent = status === 'sent';
    const hasFailed = ['crumpling', 'crumpled', 'renewing'].includes(status);

    useEffect(() => {
        if (!isSent) return;
        planeRef.current.focus({ preventScroll: true }); // the button that had it is gone
        alfredSays(form.alfredSays);
        // Once he's started saying it, so an achievement this completes is announced after it, not cut off by it
        setTimeout(() => found('contacts', 'dibs'), GET_UP_MS);
    }, [isSent, form]);

    const isUnableToSend = !canDeliver && process.env.NODE_ENV === 'production';
    if (isUnableToSend) return null;

    // At once: what's shown next has to be there to be measured, or focused
    const showStatus = (next) => flushSync(() => setStatus(next));
    const focusOn = (selector) => stageRef.current.querySelector(selector).focus({ preventScroll: true });

    const send = async (answers) => {
        const isBot = answers.botcheck;
        const [delivery] = await Promise.allSettled([
            isBot ? null : deliver(emailOf(mode, answers, footnote())),
            pause(isStill() ? 0 : REDACT_MS),
        ]);
        if (delivery.status === 'rejected') console.error('Error sending the form:', delivery.reason);
        return delivery.status === 'fulfilled';
    };

    const foldUp = async (note) => {
        showStatus('folding');
        paperRef.current = await turnInto(createPlane, stageRef.current, note);
        setDate(new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }));
        setStatus('sent');
    };

    const crumpleUp = async (note) => {
        showStatus('crumpling');
        paperRef.current = await turnInto(createCrumple, stageRef.current, note);
        note.classList.remove('is-redacted'); // unseen: it's the next sheet, with everything they wrote
        showStatus('crumpled');
        focusOn('.dibs-tryit button');
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (status !== 'idle') return;
        const note = event.currentTarget;
        const answers = answersIn(note);
        const wrong = problemWith(form.blanks, answers);
        setProblem(wrong);
        if (wrong) {
            focusBlank(note, wrong.name);
            return;
        }
        setStatus('sending');
        note.classList.add('is-redacted'); // on the note itself, so the paper made from it is redacted too
        const isDelivered = await send(answers);
        await (isDelivered ? foldUp(note) : crumpleUp(note));
    };

    const bringNewSheet = async () => {
        setStatus('renewing');
        await reopen(stageRef.current, paperRef.current, isStill() ? 1 : RENEW_MS);
        showStatus('idle');
        focusOn('.dibs-go');
    };

    const refold = async () => {
        if (isRefolding) return;
        setRefolding(true);
        await replay(paperRef.current);
        setRefolding(false);
    };

    const planeLabel = isSent
        ? { role: 'img', 'aria-label': `Your letter, folded into a paper plane and stamped: ${form.stamp}, ${date}`, tabIndex: -1 }
        : { 'aria-hidden': true };

    return (
        <section id="dibs-section">
            <SectionHeading section_name={form.heading} />
            <p className="dibs-intro">{form.intro}</p>
            <div className={`dibs-stage is-${status}`} ref={stageRef}>
                {!isSent && <Note form={form} problem={problem} isBusy={isBusy} onSubmit={handleSubmit} onInput={() => setProblem(null)} />}
                <div className="dibs-plane" ref={planeRef} {...planeLabel}>
                    <div className="dibs-facets" inert />
                    <div className="dibs-livery">
                        <WebsiteLogo />
                        {isSent && !isRefolding && <Stamp stamp={form.stamp} date={date} />}
                    </div>
                </div>
                <canvas className="dibs-ball" aria-hidden="true" />
                {/* Always there, unseen until the paper's done: its height is part of the paper's room */}
                {hasFailed
                    ? <TryAgain whatsapp={whatsapp} onClick={bringNewSheet} />
                    : <FoldAgain isFolding={isRefolding} onClick={refold} />}
            </div>
        </section>
    );
};

export default DibsSection;
