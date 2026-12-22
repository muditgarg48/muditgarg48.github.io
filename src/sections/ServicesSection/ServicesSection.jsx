import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import SectionHeading from '../../components/SectionHeading/SectionHeading';
import WebIcon from '../../assets/svg/WebIcon';
import MobileIcon from '../../assets/svg/MobileIcon';
import AIIcon from '../../assets/svg/AIIcon';
import BackendIcon from '../../assets/svg/BackendIcon';
import LightbulbIcon from '../../assets/svg/LightbulbIcon';
import LayersIcon from '../../assets/svg/LayersIcon';
import './ServicesSection.css';

// Each service's `icon` (services data), printed faint on its key as a watermark
const WATERMARKS = { web: WebIcon, mobile: MobileIcon, ai: AIIcon, backend: BackendIcon, lightbulb: LightbulbIcon, layers: LayersIcon };

// Services as a keyboard (design.md §18.2b): each service is a keycap; the pressed one stays down with its LED lit,
// and the service it stands for shows beside the keys. Plain words: clients read this.

const ServicesSection = ({ services }) => {
    const [active, setActive] = useState(0);
    const keysRef = useRef(null);

    if (!services?.length) return null;
    const service = services[active] ?? services[0];

    // tablist keys: arrows (either axis: the keypad is a grid), Home, End
    const onKeyDown = (e) => {
        const last = services.length - 1;
        const next = { ArrowDown: active + 2, ArrowRight: active + 1, ArrowUp: active - 2, ArrowLeft: active - 1, Home: 0, End: last }[e.key];
        if (next === undefined) return;
        e.preventDefault();
        const index = Math.min(last, Math.max(0, next));
        setActive(index);
        keysRef.current?.children[index]?.focus();
    };

    return (
        <section id="services-section" aria-label="Services">
            <div className="services-column">
                <SectionHeading section_name="SERVICES" />

                <div className="services-layout">
                    <div className="services-keypad" role="tablist" aria-label="Services" ref={keysRef} onKeyDown={onKeyDown}>
                        {services.map((item, i) => {
                            const Watermark = WATERMARKS[item.icon];
                            return (
                            <button
                                key={item.id}
                                type="button"
                                role="tab"
                                id={`service-key-${item.id}`}
                                aria-selected={i === active}
                                aria-controls="services-panel"
                                tabIndex={i === active ? 0 : -1}
                                className={`services-key${i === active ? ' is-active' : ''}`}
                                onClick={() => setActive(i)}
                            >
                                <span className="services-key-cap">
                                    {Watermark && (
                                        <span className="services-key-mark" aria-hidden="true">
                                            <Watermark size="100%" strokeWidth={1.25} />
                                        </span>
                                    )}
                                    <span className="services-key-led" aria-hidden="true" />
                                    <span className="services-key-legend">{item.title}</span>
                                    <span className="services-key-sub" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                                </span>
                            </button>
                            );
                        })}
                    </div>

                    <div className="services-panel" role="tabpanel" id="services-panel" aria-labelledby={`service-key-${service.id}`}>
                        <AnimatePresence mode="wait" initial={false}>
                            <motion.div
                                key={service.id}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.2 }}
                            >
                                <h3 className="services-title">{service.subtitle}</h3>
                                <p className="services-desc">{service.description}</p>
                                {service.examples?.length > 0 && (
                                    <ul className="services-examples" aria-label="For example">
                                        {service.examples.map((example) => <li key={example}>{example}</li>)}
                                    </ul>
                                )}
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ServicesSection;
