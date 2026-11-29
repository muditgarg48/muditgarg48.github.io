import React, { useState, useCallback, useEffect, useLayoutEffect, useRef, memo } from "react";
import { motion, AnimatePresence } from 'framer-motion';
import './ProjectsSection.css';
import SectionHeading from "../../components/SectionHeading/SectionHeading";
import FilterBar from "../../components/FilterBar/FilterBar";
import useFiltering from "../../hooks/useFiltering";
import { SITE_SCROLL_ID } from "../../hooks/sitePane";
import { getCommitsList, getCommitDetails } from "../../services/githubCache";
import {
    isBuilding, isFeatured, toSlug, projectStatus, isPrivateRepo, featuredFirst, byDate, projectHash, slugFromHash,
} from "./projectUtils";

// Projects as folders (design.md §13): a grid of folders; opening one shows its "files" in a window.
// The window follows the URL (#projects/<slug>), so links to a project work and Back closes it.

const formatCommitDate = (iso) =>
    new Date(iso).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });

// A ruled sheet, titled with one of the project's files; sheets step down so each title peeks out
const LinedPaper = ({ className, label }) => (
    <span className={`folder-paper ${className}`}>
        {label && <span className="folder-paper-label">{label}</span>}
        <span className="folder-paper-lines" />
    </span>
);

// Folders shown before `ls -a`
const INITIAL_FOLDERS = 6;

// The status dot (building / active / recent / archived), the same on the folder and in its window. Colour only, so it's decorative.
const StatusDot = ({ status }) => <span className={`projects-dot is-${status}`} aria-hidden="true" />;

const ProjectFolder = memo(function ProjectFolder({ project, isOpen, onOpen }) {
    const { name, desc, speciality, tech_stack, kpis, planned_tasks, image, favicon } = project;
    const title = (name || project.github?.repo_name || '').split(':')[0].trim();
    const showPreview = image && !isBuilding(project);
    // Sheet titles are files the panel actually lists
    const secondFile = planned_tasks?.length ? 'TODO.md' : kpis?.length ? 'kpis' : null;
    const caption = isFeatured(project) ? `★ ${speciality}` : isBuilding(project) ? 'building' : `${tech_stack?.length ?? 0} techs`;
    const status = projectStatus(project);

    return (
        <button
            type="button"
            className={`project-folder${isOpen ? ' is-open' : ''}`}
            aria-haspopup="dialog"
            onClick={(event) => onOpen(project, event.currentTarget.getBoundingClientRect())}
            aria-label={name}
        >
            <span className="folder-scene" aria-hidden="true">
                <span className="folder-back" />
                <LinedPaper className="folder-paper-back" label={desc && 'README.md'} />
                <LinedPaper className="folder-paper-front" label={secondFile} />
                {/* Top sheet, so it's the one you see: the screenshot, or the first few techs when there's no real one */}
                <span className={`folder-paper folder-paper-preview${showPreview ? ' has-image' : ''}`}>
                    {showPreview ? (
                        // eslint-disable-next-line @next/next/no-img-element -- static export, remote screenshot
                        <img src={image} alt="" loading="lazy" />
                    ) : (
                        <>
                            <span className="folder-paper-label">stack</span>
                            <span className="folder-paper-stack">{tech_stack?.slice(0, 3).join(' · ')}</span>
                        </>
                    )}
                </span>
                {/* Frosted front: the papers show through it, blurred. The favicon is its centred emblem; no favicon, a plain folder */}
                <span className="folder-front">
                    {favicon && (
                        <span className="folder-icon-slot">
                            {/* eslint-disable-next-line @next/next/no-img-element -- static export, remote icon of unknown size */}
                            <img
                                src={favicon}
                                alt=""
                                className="folder-favicon"
                                loading="lazy"
                                onError={(event) => { event.currentTarget.parentElement.style.display = 'none'; }}
                            />
                        </span>
                    )}
                </span>
            </span>
            {/* Name under the folder, like a desktop folder icon, then its status dot and category */}
            <span className="folder-name" aria-hidden="true">{title}</span>
            <span className="folder-caption" aria-hidden="true" title={status ?? undefined}>
                {status && <StatusDot status={status} />}
                {caption}
            </span>
        </button>
    );
});

// `git log -5`, fetched only when asked for (GitHub rate-limits anonymous calls)
const GitLog = memo(function GitLog({ github }) {
    const [state, setState] = useState({ status: 'idle', commits: [], error: null });

    const load = useCallback(async () => {
        setState({ status: 'loading', commits: [], error: null });
        try {
            const commits = await getCommitsList(github.repo_owner, github.repo_name, 5);
            const detailed = await Promise.all(commits.map(async (commit) => {
                try {
                    return { ...commit, details: await getCommitDetails(commit.url) };
                } catch {
                    return { ...commit, details: null };
                }
            }));
            setState({ status: 'done', commits: detailed, error: null });
        } catch (error) {
            setState({ status: 'error', commits: [], error: error.message || String(error) });
        }
    }, [github]);

    const historyUrl = `https://github.com/${github.repo_owner}/${github.repo_name}/commits/${github.repo_branch || 'main'}`;

    if (state.status === 'idle') {
        return (
            <button type="button" className="projects-link" onClick={load}>
                <span className="projects-link-prompt" aria-hidden="true">&gt;</span>git log -5
            </button>
        );
    }
    if (state.status === 'loading') return <p className="projects-muted">reading history…</p>;
    if (state.status === 'error') return <p className="projects-muted">git log failed: {state.error}</p>;

    return (
        <div className="projects-gitlog">
            {state.commits.length === 0 && <p className="projects-muted">no commits</p>}
            {state.commits.map((commit) => (
                <a key={commit.sha} href={commit.html_url} target="_blank" rel="noopener noreferrer" className="projects-commit">
                    <span className="projects-commit-sha">{commit.sha.slice(0, 7)}</span>
                    <span className="projects-commit-msg">{commit.commit.message.split('\n')[0]}</span>
                    {commit.details && (
                        <span className="projects-commit-stats">
                            <span className="is-add">+{commit.details.stats.additions}</span>{' '}
                            <span className="is-del">−{commit.details.stats.deletions}</span>
                        </span>
                    )}
                    {commit.details && (
                        <span className="projects-commit-date">{formatCommitDate(commit.details.commit.committer.date)}</span>
                    )}
                </a>
            ))}
            <a href={historyUrl} target="_blank" rel="noopener noreferrer" className="projects-link">
                <span className="projects-link-prompt" aria-hidden="true">&gt;</span>full history ↗
            </a>
        </div>
    );
});

const ExternalLink = ({ href, children }) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className="projects-link">
        <span className="projects-link-prompt" aria-hidden="true">&gt;</span>{children} ↗
    </a>
);

// One row of the folder listing: a "file" name and its content
const FileRow = ({ file, children }) => (
    <div className="projects-file">
        <dt className="projects-file-name">{file}</dt>
        <dd className="projects-file-body">{children}</dd>
    </div>
);

/*
 * The open folder, as a modal window (native <dialog>: focus trap, Esc, top layer and inert page come free).
 * The <dialog> is a transparent full-screen layer holding our own dimmed scrim and the window: the browser's
 * ::backdrop can't animate out, so it vanished abruptly on close. The window grows out of the folder that was
 * clicked; opened from a link, it grows from the centre.
 */
const ProjectWindow = memo(function ProjectWindow({ project, slug, origin, onClose }) {
    const dialogRef = useRef(null);
    const windowRef = useRef(null);
    const { name, desc, speciality, tech_stack, kpis, planned_tasks, github, deployment, other_btns, image } = project;
    const titleId = `project-window-title-${slug}`;
    const isPrivate = isPrivateRepo(project);
    // Eyebrow over the title
    const status = projectStatus(project);
    const dated = isPrivate ? 'private repo' : project.repoLastUpdated && `updated ${project.repoLastUpdated}`;

    const hasLinks = deployment || (github?.repo_link && !isPrivate) || other_btns?.length > 0;
    // Building projects' image is a stock placeholder
    const showPreview = image && !isBuilding(project);

    // Before paint: open as a modal, aim the grow animation at the folder, and stop the page behind from scrolling
    useLayoutEffect(() => {
        const returnFocus = document.activeElement;
        dialogRef.current.showModal();
        if (origin) {
            const box = windowRef.current.getBoundingClientRect();
            windowRef.current.style.transformOrigin = `${origin.x - box.left}px ${origin.y - box.top}px`;
        }
        // The page scrolls inside the site pane, not the document; the gutter keeps the scrollbar's space so nothing shifts
        const pane = document.getElementById(SITE_SCROLL_ID);
        const paneStyle = pane && { overflowY: pane.style.overflowY, scrollbarGutter: pane.style.scrollbarGutter };
        if (pane) Object.assign(pane.style, { overflowY: 'hidden', scrollbarGutter: 'stable' });
        return () => {
            if (pane) Object.assign(pane.style, paneStyle);
            // The dialog is removed (after its exit animation) rather than closed, so focus is handed back by hand
            returnFocus?.focus?.({ preventScroll: true });
        };
    }, [origin]);

    return (
        <motion.dialog
            ref={dialogRef}
            className="project-window-layer"
            aria-labelledby={titleId}
            // Esc: close through the URL like every other way out, so the animation and history stay in step
            onCancel={(event) => { event.preventDefault(); onClose(); }}
        >
            {/* AnimatePresence keeps the <dialog> mounted until both of these finish their exit */}
            <motion.div
                className="project-window-scrim"
                aria-hidden="true"
                onClick={onClose}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
            />
            <motion.div
                ref={windowRef}
                className="project-window"
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.4 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            >
                {project.favicon && (
                    // Watermark: the project's favicon, faint, behind the listing
                    // eslint-disable-next-line @next/next/no-img-element -- static export, remote icon of unknown size
                    <img
                        src={project.favicon}
                        alt=""
                        aria-hidden="true"
                        className="project-window-watermark"
                        onError={(event) => { event.currentTarget.style.display = 'none'; }}
                    />
                )}
                <div className="project-window-bar">
                    <p className="project-window-path" aria-hidden="true">~/mudit/projects/<span>{slug}</span></p>
                    <button type="button" className="project-window-close" onClick={onClose} aria-label={`Close ${name}`}>
                        cd .. <span aria-hidden="true">✕</span>
                    </button>
                </div>

                <div className="project-window-body">
                    <header className="project-window-head">
                        {status && (
                            <p className="project-window-status">
                                <StatusDot status={status} />
                                {status}
                            </p>
                        )}
                        <div className="project-window-titlerow">
                            <h2 id={titleId} className="project-window-title">{name}</h2>
                            {dated && <p className="projects-muted project-window-date">{dated}</p>}
                        </div>
                        {isFeatured(project) && <p className="projects-muted">★ {speciality}</p>}
                    </header>

                    <div className={`project-window-files${showPreview ? ' has-preview' : ''}`}>
                        {/* preview.png opens like a file: a framed window left of the listing (above it when narrow), full size on click */}
                        {showPreview && (
                            <a href={image} target="_blank" rel="noopener noreferrer" className="projects-preview">
                                <span className="projects-preview-bar" aria-hidden="true">
                                    <span>preview.png</span>
                                    <span className="projects-preview-open">open ↗</span>
                                </span>
                                {/* eslint-disable-next-line @next/next/no-img-element -- static export, remote screenshot */}
                                <img src={image} alt={`${name} screenshot`} loading="lazy" />
                            </a>
                        )}
                        <dl className="projects-files">
                            {desc && <FileRow file="README.md">{desc}</FileRow>}
                            {tech_stack?.length > 0 && (
                                <FileRow file="stack">
                                    <ul className="projects-stack">{tech_stack.map((tech) => <li key={tech}>{tech}</li>)}</ul>
                                </FileRow>
                            )}
                            {kpis?.length > 0 && (
                                <FileRow file="kpis">
                                    <ul className="projects-list">{kpis.map((kpi) => <li key={kpi}>{kpi}</li>)}</ul>
                                </FileRow>
                            )}
                            {planned_tasks?.length > 0 && (
                                <FileRow file="TODO.md">
                                    <ul className="projects-list projects-todo">{planned_tasks.map((task) => <li key={task}>{task}</li>)}</ul>
                                </FileRow>
                            )}
                            {hasLinks && (
                                <FileRow file="links">
                                    <div className="projects-links">
                                        {deployment && <ExternalLink href={deployment}>open live</ExternalLink>}
                                        {github?.repo_link && !isPrivate && <ExternalLink href={github.repo_link}>git clone repo</ExternalLink>}
                                        {other_btns?.map((btn) => <ExternalLink key={btn.link} href={btn.link}>open {btn.text.toLowerCase()}</ExternalLink>)}
                                    </div>
                                </FileRow>
                            )}
                        </dl>
                    </div>

                    {/* .git under both columns, full width: commit messages need the room. Its name sits above the log, like a section label */}
                    {github?.repo_owner && !isPrivate && (
                        <dl className="projects-files project-window-git">
                            <FileRow file=".git">
                                <GitLog github={github} />
                            </FileRow>
                        </dl>
                    )}
                </div>
            </motion.div>
        </motion.dialog>
    );
});

const FILTERING_CONFIG = {
    searchFields: ['name', 'desc', 'tech_stack'],
    filterLogic: {
        'Featured': isFeatured,
        'Building': isBuilding,
        'Others': (project) => !project.speciality,
    },
    sortLogic: {
        'Newest': featuredFirst(byDate('newest')),
        'Oldest': featuredFirst(byDate('oldest')),
        'Category': featuredFirst(() => 0),
    },
};

const ProjectsSection = memo(function ProjectsSection({ projects_data }) {
    // { slug, origin }: origin is the clicked folder's centre, null when opened from a link or Back/Forward
    const [open, setOpen] = useState(null);
    // True while the open window has its own history entry (we pushed it), so closing can step Back off it
    const pushedRef = useRef(false);

    // Follow the URL: on load (a shared link), on Back/Forward, and when anything else sets the hash (e.g. the terminal)
    useEffect(() => {
        // Called with no event on load: a window opened by the page's own URL has no entry of ours to step Back off.
        // Any later hash navigation (the terminal setting the hash, Back/Forward) sits on top of an earlier entry on this site.
        const follow = (event) => {
            const slug = slugFromHash(window.location.hash);
            pushedRef.current = Boolean(event && slug);
            setOpen(slug ? { slug, origin: null } : null);
        };
        follow();
        window.addEventListener('hashchange', follow);
        window.addEventListener('popstate', follow);
        return () => {
            window.removeEventListener('hashchange', follow);
            window.removeEventListener('popstate', follow);
        };
    }, []);

    const openProject = useCallback((project, rect) => {
        const slug = toSlug(project.name);
        // pushState fires no events, so state is set here; Back then fires popstate, which closes it
        window.history.pushState(null, '', projectHash(slug));
        pushedRef.current = true;
        setOpen({ slug, origin: { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 } });
    }, []);

    const closeProject = useCallback(() => {
        if (pushedRef.current) {
            window.history.back();
        } else {
            // Arrived on a link: drop the hash without leaving the site
            window.history.replaceState(null, '', window.location.pathname + window.location.search);
            setOpen(null);
        }
    }, []);

    // Looked up in the full list, so a link opens its project even when it's filtered out or past `ls -a`
    const openEntry = open && projects_data.find((project) => toSlug(project.name) === open.slug);

    const {
        searchTerm, setSearchTerm,
        sortBy, setSortBy,
        filter, setFilter,
        filteredData: filteredList,
    } = useFiltering(projects_data, FILTERING_CONFIG);

    // Only the first few folders until `ls -a`; a search or filter always shows every match
    const [showAll, setShowAll] = useState(false);
    const isNarrowed = Boolean(searchTerm) || filter !== 'All';
    const hiddenCount = isNarrowed || showAll ? 0 : Math.max(0, filteredList.length - INITIAL_FOLDERS);
    const visibleList = hiddenCount ? filteredList.slice(0, INITIAL_FOLDERS) : filteredList;

    return (
        <div id="projects-section">
            <div className="projects-header">
                <SectionHeading section_name="PROJECTS" />
            </div>

            <FilterBar
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                sortBy={sortBy}
                setSortBy={setSortBy}
                sortOptions={['Newest', 'Oldest', 'Category']}
                filter={filter}
                setFilter={setFilter}
                filterOptions={['All', 'Featured', 'Building', 'Others']}
                placeholder="Search projects..."
            />

            <div className="projects-grid">
                {visibleList.map((project) => (
                    <ProjectFolder
                        key={project.name}
                        project={project}
                        isOpen={openEntry === project}
                        onOpen={openProject}
                    />
                ))}
            </div>
            {filteredList.length === 0 && <p className="projects-muted projects-empty">no projects match.</p>}
            {!isNarrowed && filteredList.length > INITIAL_FOLDERS && (
                <div className="projects-more">
                    <button type="button" className="projects-link" onClick={() => setShowAll(!showAll)}>
                        <span className="projects-link-prompt" aria-hidden="true">&gt;</span>
                        {showAll ? 'ls' : `ls -a`}
                    </button>
                    <span className="projects-muted">
                        {showAll ? 'show fewer' : `${hiddenCount} more ${hiddenCount === 1 ? 'project' : 'projects'}`}
                    </span>
                </div>
            )}

            <AnimatePresence>
                {openEntry && (
                    <ProjectWindow
                        key={open.slug}
                        project={openEntry}
                        slug={open.slug}
                        origin={open.origin}
                        onClose={closeProject}
                    />
                )}
            </AnimatePresence>
        </div>
    );
});

export default ProjectsSection;