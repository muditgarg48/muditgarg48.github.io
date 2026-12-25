"use client";

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useSiteMode } from '../../context/SiteModeContext';
import { RECRUITER_NAV_ITEMS, FREELANCE_NAV_ITEMS } from '../../config/navItems';
import { PS1, GITHUB, LINKEDIN, MAIL, buildTree, runCommand, commandKind } from './commands';
import { found } from '../../utils/achievements';
import { projectHash } from '../../sections/ProjectsSection/projectUtils';
import './SiteTerminal.css';

const ENTRY_TRANSITION = { duration: 0.35, ease: [0.22, 1, 0.36, 1] };

// Renders the history and performs actions; what a command means lives in commands.js.
// Opens as if initialCommand was already run; that first output is an ordinary history entry (clear removes it)
export default function SiteTerminal({ treeCounts = {}, ctaLinks = {}, projects = [], onAction, onAlfred, className = '', initialCommand = 'tree' }) {
    const { isFreelance, setMode } = useSiteMode();
    const reduceMotion = useReducedMotion();
    const router = useRouter();
    const scrollRef = useRef(null);
    const inputRef = useRef(null);

    const navItems = isFreelance ? FREELANCE_NAV_ITEMS : RECRUITER_NAV_ITEMS;
    const ctaKey = isFreelance ? 'whatsapp' : 'resume';
    const ctaHref = isFreelance ? ctaLinks.freelance : ctaLinks.recruiter;

    const [history, setHistory] = useState(() => {
        const { output, tree, listing } = runCommand(initialCommand, { navItems, ctaKey, ctaHref, projects });
        return [{ id: 0, command: initialCommand, output, tree, listing }];
    });
    const [input, setInput] = useState('');
    const [hasMore, setHasMore] = useState(false);
    const nextId = useRef(0);

    const treeRows = buildTree({ navItems, isFreelance, treeCounts });

    // Show "recall" only while older lines sit below the fold
    useEffect(() => {
        const el = scrollRef.current;
        if (!el) return undefined;
        const sync = () => setHasMore(el.scrollTop + el.clientHeight < el.scrollHeight - 4);
        // Watching the content too catches new entries, which don't resize the capped scroller
        const observer = new ResizeObserver(sync);
        observer.observe(el);
        observer.observe(el.firstElementChild);
        el.addEventListener('scroll', sync, { passive: true });
        return () => {
            observer.disconnect();
            el.removeEventListener('scroll', sync);
        };
    }, []);

    const recall = () => {
        const el = scrollRef.current;
        el?.scrollBy({ top: el.clientHeight * 0.75, behavior: reduceMotion ? 'auto' : 'smooth' });
    };

    const perform = (action) => {
        if (!action) return;
        if (action.type === 'scroll') {
            document.getElementById(action.id)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
        } else if (action.type === 'route') {
            router.push(action.href);
        } else if (action.type === 'mode') {
            setMode(action.mode);
        } else if (action.type === 'alfred') {
            onAlfred?.();
        } else if (action.type === 'project') {
            // The projects section follows the URL and opens the window (design.md §13)
            window.location.hash = projectHash(action.slug);
        } else {
            const contact = { [GITHUB]: 'github', [LINKEDIN]: 'linkedin', [MAIL]: 'email', [ctaHref]: ctaKey }[action.href];
            if (contact) found('contacts', contact);
            if (action.href.startsWith('mailto:')) window.location.assign(action.href);
            else window.open(action.href, '_blank', 'noopener,noreferrer');
        }
        onAction?.(action);
    };

    const run = (command) => {
        if (!command.trim()) return;
        const { output, action, tree, listing } = runCommand(command, { navItems, ctaKey, ctaHref, projects });
        const kind = commandKind(command, { action, output });
        if (kind) found('commands', kind);
        if (action?.type === 'clear') {
            setHistory([]);
            return;
        }
        // Newest first, right under the prompt, so the eye never has to move
        nextId.current += 1;
        setHistory(prev => [{ id: nextId.current, command, output, tree, listing }, ...prev]);
        if (scrollRef.current) scrollRef.current.scrollTop = 0;
        perform(action);
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        run(input);
        setInput('');
    };

    // Clicking empty terminal space focuses the prompt; rows and links keep their own clicks
    const focusPrompt = (event) => {
        if (event.target.closest('button, a, input')) return;
        inputRef.current?.focus({ preventScroll: true });
    };

    return (
        <section className={`site-terminal ${className}`} aria-label="Site terminal" onClick={focusPrompt}>
            {/* The prompt never moves; history grows downward from it, oldest last */}
            <form className="site-terminal-prompt" onSubmit={handleSubmit}>
                <span className="site-terminal-ps1" aria-hidden="true">{PS1}</span>
                <input
                    ref={inputRef}
                    className="site-terminal-input"
                    aria-label="Run a command, for example projects or help"
                    placeholder="type help"
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    autoComplete="off"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    enterKeyHint="go"
                />
            </form>

            <div className="site-terminal-scroll" ref={scrollRef}>
                <div className="site-terminal-log">
                    <div aria-live="polite">
                        <AnimatePresence initial={false}>
                            {history.map(entry => {
                                // `tree` rows are built at render time so they follow the current mode; other listings come with the entry
                                const listing = entry.tree ? { root: '~/', rows: treeRows } : entry.listing;
                                return (
                                    // The new line drops out of the prompt into the log; older ones slide down to make room
                                    <motion.div
                                        key={entry.id}
                                        layout="position"
                                        initial={{ opacity: 0, y: '-2.75rem' }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={ENTRY_TRANSITION}
                                        className="site-terminal-entry"
                                    >
                                        <p className="site-terminal-line">
                                            <span className="site-terminal-ps1" aria-hidden="true">{PS1}</span> {entry.command}
                                        </p>
                                        {entry.output && <p className="site-terminal-output">{entry.output}</p>}
                                        {listing && (
                                            <div className="site-terminal-output">
                                                <p className="site-terminal-root" aria-hidden="true">{listing.root}</p>
                                                <ul className="site-terminal-tree">
                                                    {listing.rows.map((row, i) => (
                                                        <li key={row.name}>
                                                            <button type="button" className="site-terminal-row" onClick={() => run(row.command)}>
                                                                <span className="site-terminal-branch" aria-hidden="true">
                                                                    {i === listing.rows.length - 1 ? '└──' : '├──'}
                                                                </span>
                                                                <span className="site-terminal-name">{row.name}</span>
                                                                <span className="site-terminal-meta">{row.meta}</span>
                                                            </button>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Older lines fade under a blur that thickens downward, like the navbar's */}
                <div className={`site-terminal-recall ${hasMore ? 'is-visible' : ''}`}>
                    <button type="button" onClick={recall} tabIndex={hasMore ? 0 : -1}>
                        ↓ recall
                    </button>
                </div>
            </div>
        </section>
    );
}