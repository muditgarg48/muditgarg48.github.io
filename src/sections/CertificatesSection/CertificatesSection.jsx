import React, { useState, useMemo, useRef, useId, useCallback, memo } from "react";
import { motion, AnimatePresence } from 'framer-motion';
import './CertificatesSection.css';
import SectionHeading from "../../components/SectionHeading/SectionHeading";
import FilterBar from "../../components/FilterBar/FilterBar";
import FolderWindow from "../../components/FolderWindow/FolderWindow";
import { useSitePaneWidth } from "../../hooks/sitePane";
import { DRAWERS, groupCertificates, matchesSearch, certKey, certUrl, certType, shortDate, tabPosition } from "./certificateUtils";

import { Document, Page, pdfjs } from 'react-pdf';

pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

const EASE = [0.22, 1, 0.36, 1];
const list = (value) => [].concat(value ?? []);

// A folder seen from the front: its name on a raised tab that falls away in an S-curve, then a strip of face.
// Folders in a group stack back to front; the further back, the further right its tab (design.md §14).
// The group is on the guide card, the rest (date, issuer, type) inside the opened folder.
const CertificateFolder = memo(({ cert, index, count, isOpen, onOpen }) => (
    <li className="cabinet-folder" style={{ '--depth': count - 1 - index, '--tab-t': tabPosition(index, count) }}>
        <button
            type="button"
            className={`cabinet-folder-btn${isOpen ? ' is-open' : ''}`}
            aria-haspopup="dialog"
            onClick={(event) => onOpen(cert, event.currentTarget.getBoundingClientRect())}
        >
            <span className="cabinet-folder-tab" title={cert.name}><span className="cabinet-folder-name">{cert.name}</span></span>
            <span className="cabinet-folder-face" aria-hidden="true" />
        </button>
    </li>
));
CertificateFolder.displayName = 'CertificateFolder';

// The opened folder: the certificate inside a FolderWindow
const CertificateWindow = ({ cert, origin, onClose }) => {
    const titleId = useId();
    const [pdfFailed, setPdfFailed] = useState(false);

    const url = certUrl(cert);
    const issuers = list(cert.issuing_auth);
    const types = list(cert.cat);
    const topics = list(cert.topics);

    return (
        <FolderWindow
            root="~/mudit/certificates/"
            leaf={cert.file_name}
            labelledBy={titleId}
            origin={origin}
            onClose={onClose}
            closeLabel={`Close ${cert.name}`}
        >
                        <header className="cert-window-head">
                            <div className="cert-window-topline">
                                <p className="cabinet-muted">{[issuers[0], types[0]].filter(Boolean).join(' · ').toLowerCase()}</p>
                                <div className="cert-window-actions">
                                    {cert.verification_link && <a className="cabinet-link" href={cert.verification_link} target="_blank" rel="noreferrer">verify ↗</a>}
                                    <a className="cabinet-link" href={url} target="_blank" rel="noreferrer">open pdf ↗</a>
                                </div>
                            </div>
                            <div className="cert-window-titlerow">
                                <h2 id={titleId} className="cert-window-title">{cert.name}</h2>
                                <p className="cabinet-muted">{shortDate(cert.date)}</p>
                            </div>
                        </header>

                        <div className="cert-window-sheet">
                            <a className="cabinet-preview" href={url} target="_blank" rel="noreferrer" aria-label={`Open ${cert.name} PDF`}>
                                {pdfFailed ? (
                                    <span className="cabinet-muted cabinet-preview-note">preview unavailable</span>
                                ) : (
                                    <Document
                                        file={url}
                                        loading={<span className="cabinet-muted cabinet-preview-note">loading pdf…</span>}
                                        onLoadError={() => setPdfFailed(true)}
                                        error={null}
                                    >
                                        <Page pageNumber={1} width={720} renderAnnotationLayer={false} renderTextLayer={false} />
                                    </Document>
                                )}
                            </a>
                            <dl className="cabinet-details">
                                <div className="cabinet-detail"><dt>issuer</dt><dd>{issuers.join(' · ')}</dd></div>
                                <div className="cabinet-detail"><dt>type</dt><dd>{types.join(' · ') || certType(cert)}</dd></div>
                                {topics.length > 0 && (
                                    <div className="cabinet-detail">
                                        <dt>topics</dt>
                                        <dd><ul className="cabinet-tags">{topics.map((topic) => <li key={topic}>{topic}</li>)}</ul></dd>
                                    </div>
                                )}
                            </dl>
                        </div>
        </FolderWindow>
    );
};

const CertificatesSection = ({ certificates_data = [] }) => {
    const [drawerId, setDrawerId] = useState(DRAWERS[0].id);
    const [searchTerm, setSearchTerm] = useState('');
    const [open, setOpen] = useState(null); // { cert, origin }
    const handleRefs = useRef({});
    const panelId = useId();

    const drawer = DRAWERS.find((d) => d.id === drawerId);
    // The contents slide out of the cabinet: from its side when it stands on the left, from above when it sits on top
    const stacked = useSitePaneWidth() <= 760;
    const shut = stacked
        ? { opacity: 0, x: 0, y: -16, clipPath: 'inset(0% 0% 100% 0%)' }
        : { opacity: 0, x: -28, y: 0, clipPath: 'inset(0% 100% 0% 0%)' };
    const matches = useMemo(
        () => certificates_data.filter((cert) => matchesSearch(cert, searchTerm)),
        [certificates_data, searchTerm]
    );
    const groups = useMemo(() => groupCertificates(matches, drawer), [matches, drawer]);

    const openFolder = useCallback((cert, rect) => {
        setOpen({ cert, origin: { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 } });
    }, []);
    const closeFolder = useCallback(() => setOpen(null), []);

    // Arrow keys move between drawer fronts (tablist pattern: selection follows focus); the unit is a column or a row
    const onHandleKey = (event) => {
        const i = DRAWERS.findIndex((d) => d.id === drawerId);
        const next = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: DRAWERS.length - 1 }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        const target = DRAWERS[(next + DRAWERS.length) % DRAWERS.length];
        setDrawerId(target.id);
        handleRefs.current[target.id]?.focus();
    };

    return (
        <div id="certificates-section">
            <div className="certificates-header">
                <SectionHeading section_name="CERTIFICATES" />
            </div>

            <FilterBar searchTerm={searchTerm} setSearchTerm={setSearchTerm} placeholder="Search certificates..." />

            <div className="cabinet">
                {/* The cabinet itself: three drawer fronts, each with a label holder and a handle; the open one slides out */}
                <div className="cabinet-unit" role="tablist" aria-label="File certificates by" aria-orientation="vertical">
                    {DRAWERS.map((d) => {
                        const selected = d.id === drawerId;
                        return (
                            <button
                                key={d.id}
                                ref={(node) => { handleRefs.current[d.id] = node; }}
                                type="button"
                                role="tab"
                                id={`${panelId}-${d.id}`}
                                aria-selected={selected}
                                aria-controls={panelId}
                                tabIndex={selected ? 0 : -1}
                                className={`cabinet-front${selected ? ' is-open' : ''}`}
                                onClick={() => setDrawerId(d.id)}
                                onKeyDown={onHandleKey}
                            >
                                {/* Pulled out, a drawer shows its inside above the front: the tops of the folders */}
                                <span className="cabinet-front-inside" aria-hidden="true"><i /><i /><i /></span>
                                <span className="cabinet-front-face">
                                    <span className="cabinet-front-label">by-{d.label}</span>
                                    <span className="cabinet-front-handle" aria-hidden="true" />
                                </span>
                            </button>
                        );
                    })}
                </div>

                <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                        key={drawer.id}
                        id={panelId}
                        role="tabpanel"
                        aria-labelledby={`${panelId}-${drawer.id}`}
                        className="cabinet-drawer"
                        initial={shut}
                        animate={{ opacity: 1, x: 0, y: 0, clipPath: 'inset(0% 0% 0% 0%)' }}
                        exit={shut}
                        transition={{ duration: 0.34, ease: EASE }}
                    >
                        <p className="cabinet-muted cabinet-drawer-path" aria-hidden="true">
                            ~/mudit/certificates/<span>by-{drawer.label}</span>/
                            <span className="cabinet-drawer-count">{matches.length} {matches.length === 1 ? 'file' : 'files'}</span>
                        </p>
                        {/* One continuous run of folders, like a real drawer; each group starts at a guide card */}
                        <ul className="cabinet-stack">
                            {groups.flatMap((group) => [
                                <li key={`guide:${group.label}`} className="cabinet-guide">
                                    <h3 className="cabinet-guide-tab">
                                        {group.label}<span className="cabinet-guide-count">{group.items.length}</span>
                                    </h3>
                                    <span className="cabinet-guide-face" aria-hidden="true" />
                                </li>,
                                ...group.items.map((cert, index) => (
                                    <CertificateFolder
                                        key={certKey(cert)}
                                        cert={cert}
                                        index={index}
                                        count={group.items.length}
                                        isOpen={open?.cert === cert}
                                        onOpen={openFolder}
                                    />
                                )),
                            ])}
                        </ul>
                        {matches.length === 0 && <p className="cabinet-muted cabinet-empty">no certificates match.</p>}
                    </motion.div>
                </AnimatePresence>
            </div>

            <AnimatePresence>
                {open && <CertificateWindow key={certKey(open.cert)} cert={open.cert} origin={open.origin} onClose={closeFolder} />}
            </AnimatePresence>
        </div>
    );
};

export default CertificatesSection;