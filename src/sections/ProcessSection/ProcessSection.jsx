import { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import SectionHeading from "../../components/SectionHeading/SectionHeading";
import { SCENES } from './scenes';
import './ProcessSection.css';

// How a project goes, as a delivery tracker (design.md §18.3): steps down one line, each lighting up (and the line
// filling down to it) once it scrolls past 65% of the screen, with a shipping label following along. Plain words: clients read this.

const REACH_LINE = 0.65;

// A shipping label for "your project", stuck beside the steps: it follows the latest reached step with an ASCII scene
// acting it out. It repeats what the steps say, so it's decoration (aria-hidden).
const ShippingLabel = ({ steps, reached }) => {
    const step = steps[reached - 1];
    const done = reached === steps.length;
    const frames = SCENES[step ? step.icon : 'waiting'] ?? SCENES.waiting;

    return (
        <div className={`process-label${done ? ' is-done' : ''}`} aria-hidden="true">
            <p className="process-label-kicker">Shipping label</p>
            <dl className="process-label-route">
                <div><dt>From</dt><dd>Mudit</dd></div>
                <div><dt>To</dt><dd>You</dd></div>
                <div><dt>Parcel</dt><dd>Your project</dd></div>
            </dl>

            <div className="process-label-scene">
                <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                        key={step ? step.title : 'waiting'}
                        className={`process-scene${frames.length > 1 ? ' is-animated' : ''}`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                    >
                        {frames.map((frame, i) => <pre key={i} className="process-scene-frame">{frame}</pre>)}
                    </motion.div>
                </AnimatePresence>
                {done && <span className="process-label-stamp">Delivered</span>}
            </div>

            <div className="process-label-status">
                <span className="process-label-key">Status</span>
                <span className="process-label-count">{reached} of {steps.length}</span>
            </div>
            <p className="process-label-step">{step ? step.title : 'Waiting for you'}</p>
            <p className="process-label-note">{step ? step.duration_hint : 'Scroll to send it on its way'}</p>
            <div className="process-label-progress">
                {steps.map((s, i) => <span key={s.step ?? i} className={i < reached ? 'is-on' : undefined} />)}
            </div>
            <div className="process-label-barcode" />
        </div>
    );
};

const ProcessSection = ({ steps }) => {
    const listRef = useRef(null);
    const [reached, setReached] = useState(0);

    useEffect(() => {
        const items = [...(listRef.current?.children ?? [])];
        if (!items.length) return undefined;
        // Fires whenever a step crosses the reach line (the root's bottom edge), and once on observe
        const update = () => setReached(items.filter((item) => item.getBoundingClientRect().top < window.innerHeight * REACH_LINE).length);
        const observer = new IntersectionObserver(update, { rootMargin: `0px 0px -${(1 - REACH_LINE) * 100}% 0px`, threshold: [0, 1] });
        items.forEach((item) => observer.observe(item));
        return () => observer.disconnect();
    }, [steps]);

    if (!steps || steps.length === 0) return null;

    return (
        <section id="process-section" aria-label="How we'll work together">
            <div className="process-column">
                <SectionHeading section_name="PROCESS" />

                <div className="process-layout">
                <ol className="process-steps" ref={listRef}>
                    {steps.map((step, i) => (
                        <li key={step.step ?? i} className={`process-step${i < reached ? ' is-reached' : ''}`}>
                            <span className="process-node" aria-hidden="true">{String(step.step ?? i + 1).padStart(2, '0')}</span>
                            <div className="process-body">
                                <div className="process-head">
                                    <h3 className="process-title">{step.title}</h3>
                                    {step.duration_hint && <span className="process-duration">{step.duration_hint}</span>}
                                </div>
                                <p className="process-desc">{step.description}</p>
                            </div>
                        </li>
                    ))}
                </ol>
                <ShippingLabel steps={steps} reached={reached} />
                </div>
            </div>
        </section>
    );
};

export default ProcessSection;
