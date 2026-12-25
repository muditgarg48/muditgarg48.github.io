"use client";

import { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import '../../components/SectionHeading/SectionHeading.css';
import './BlogWall.css';
import { fetchAllBlogs, fetchAuthorById, getAuthorId, getAuthorDisplayName, formatBlogDate, isBlogLiked, toggleBlogLike, shareBlog } from '../../services/blogUtils';
import { totalOf } from '../../utils/achievements';
import { LikeButton, ShareButton } from '../../components/PostActions/PostActions';
import { useLoadingHold, usePageReady } from '../../components/LoadingScreen/loadingStore';
import Modal from '../../components/Modal/Modal';
import AuthorVerificationModal from '../../components/AuthorVerificationModal/AuthorVerificationModal';
import AddBlogModal from '../../components/AddBlogModal/AddBlogModal';
import useFiltering from '../../hooks/useFiltering';

// The blog list, /blogs (design.md §20.1): `ls -lt` of ~/mudit/blogs. An opening like the case study's (path, name,
// one line, facts), a grep prompt, then one row per post whose column keys are the sort.

const toTime = (value) => (value?.toDate ? value.toDate().getTime() : value ? new Date(value).getTime() : 0);
// "Mar 14, 2026" in the visitor's own time zone
const isoDate = (time) => (time ? new Date(time).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '—');
const minutes = (timeToRead) => parseInt(timeToRead) || 0;

// The sortable columns: key → the value it sorts by. Clicking a key sorts by it; clicking it again flips it.
const COLUMNS = [
    { key: 'date', label: 'Date', value: (blog) => blog.rawDate },
    { key: 'read', label: 'Read', value: (blog) => minutes(blog.timeToRead) },
    { key: 'views', label: 'Views', value: (blog) => blog.views || 0 },
    { key: 'likes', label: 'Likes', value: (blog) => blog.likes || 0 },
];
const SORT_LOGIC = Object.fromEntries(COLUMNS.flatMap(({ key, value }) => [
    [`${key}:desc`, (a, b) => value(b) - value(a)],
    [`${key}:asc`, (a, b) => value(a) - value(b)],
]));
// useFiltering starts at "Newest"
SORT_LOGIC.Newest = SORT_LOGIC['date:desc'];

const BlogWall = () => {
    usePageReady();
    const [blogs, setBlogs] = useState([]);
    const [authors, setAuthors] = useState({});
    const [loading, setLoading] = useState(true);
    useLoadingHold(loading);
    const [error, setError] = useState(null);
    const [copiedId, setCopiedId] = useState(null);
    const copiedTimer = useRef(null);
    // id → liked, once toggled here (else what this browser has stored)
    const [likedNow, setLikedNow] = useState({});
    const liking = useRef(new Set());
    const isLiked = (id) => likedNow[id] ?? isBlogLiked(id);
    const [showAuthorVerificationModal, setShowAuthorVerificationModal] = useState(false);
    const [showAddBlogModal, setShowAddBlogModal] = useState(false);

    useEffect(() => {
        const loadBlogs = async () => {
            try {
                setLoading(true);
                setError(null);
                const fetchedBlogs = await fetchAllBlogs();
                setBlogs(fetchedBlogs);
                totalOf('blogsRead', fetchedBlogs.length);
                totalOf('blogsLiked', fetchedBlogs.length);

                const authorsMap = {};
                await Promise.all(fetchedBlogs.map(async (blog) => {
                    const authorId = getAuthorId(blog);
                    if (authorId) {
                        try {
                            const author = await fetchAuthorById(authorId);
                            if (author) {
                                authorsMap[blog.id] = author;
                            }
                        } catch (err) {
                            console.error(`Error fetching author for blog ${blog.id}:`, err);
                        }
                    }
                }));
                setAuthors(authorsMap);
            } catch (err) {
                console.error('Error loading blogs:', err);
                setError('Failed to load blogs. Please try again later.');
            } finally {
                setLoading(false);
            }
        };

        loadBlogs();
    }, []);

    // Open AddBlogModal after the author's email verification brought them back here
    useEffect(() => {
        if (sessionStorage.getItem('openAddBlogModal') === 'true') {
            setShowAddBlogModal(true);
            // Clear the flag so it doesn't open again on refresh
            sessionStorage.removeItem('openAddBlogModal');
        }
    }, []);

    useEffect(() => () => clearTimeout(copiedTimer.current), []);

    const enrichedBlogs = useMemo(() => blogs.map((blog) => ({
        ...blog,
        authorDisplayName: getAuthorDisplayName(authors[blog.id]) || null,
        // For search: "Mar 14, 2026" matches what people type
        formattedDate: formatBlogDate(blog.createdAt, { year: 'numeric', month: 'short', day: 'numeric' }, false),
        rawDate: toTime(blog.createdAt),
    })), [blogs, authors]);

    const authorNames = useMemo(
        () => [...new Set(enrichedBlogs.map((blog) => blog.authorDisplayName).filter(Boolean))],
        [enrichedBlogs],
    );
    const manyAuthors = authorNames.length > 1;

    const filteringConfig = useMemo(() => ({
        searchFields: ['title', 'authorDisplayName', 'subtitle', 'timeToRead', 'tags', 'formattedDate'],
        filterLogic: Object.fromEntries(authorNames.map((name) => [name, (blog) => blog.authorDisplayName === name])),
        sortLogic: SORT_LOGIC,
    }), [authorNames]);

    const { searchTerm, setSearchTerm, sortBy, setSortBy, filter, setFilter, filteredData } =
        useFiltering(enrichedBlogs, filteringConfig);

    const [sortKey, sortDir] = (sortBy === 'Newest' ? 'date:desc' : sortBy).split(':');
    const sortOn = (key) => setSortBy(`${key}:${key === sortKey && sortDir === 'desc' ? 'asc' : 'desc'}`);

    const handleShare = async (blogId) => {
        try {
            await shareBlog(blogId);
            setCopiedId(blogId);
            clearTimeout(copiedTimer.current);
            copiedTimer.current = setTimeout(() => setCopiedId(null), 2000);
        } catch (err) {
            console.error('Failed to share blog:', err);
        }
    };

    // Optimistic, like the post page: flip the heart and count now, put both back if the write fails
    const handleLike = async (blogId) => {
        if (liking.current.has(blogId)) return;
        liking.current.add(blogId);
        const was = isLiked(blogId);
        const bump = (delta) => setBlogs((prev) => prev.map((blog) => (
            blog.id === blogId ? { ...blog, likes: Math.max(0, (blog.likes || 0) + delta) } : blog
        )));
        setLikedNow((prev) => ({ ...prev, [blogId]: !was }));
        bump(was ? -1 : 1);
        try {
            await toggleBlogLike(blogId);
        } catch (err) {
            console.error('Error toggling like:', err);
            setLikedNow((prev) => ({ ...prev, [blogId]: was }));
            bump(was ? 1 : -1);
        } finally {
            liking.current.delete(blogId);
        }
    };

    // Nothing until the posts are in; the site's loading screen covers it (held by useLoadingHold above)
    if (loading) {
        return null;
    }

    const latest = Math.max(0, ...enrichedBlogs.map((blog) => blog.rawDate));
    const reads = enrichedBlogs.reduce((sum, blog) => sum + (blog.views || 0), 0);

    return (
        <div className="blog-wall">
            <div className="bw-column">
                <header className="bw-hero">
                    <Link href="/#blogs-section" className="bw-back">
                        <span aria-hidden="true">←</span> Home
                    </Link>
                    <span className="section-path" aria-hidden="true">
                        ~/mudit/<span className="section-path-leaf">blogs</span>
                    </span>
                    <h1 className="bw-name">Blog wall</h1>
                    <p className="bw-desc">Written end-to-end by a human. No AI rewriting, paraphrasing, or polishing.</p>

                    {!error && (
                        <dl className="bw-facts">
                            <div>
                                <dt>Posts</dt>
                                <dd>{enrichedBlogs.length}</dd>
                            </div>
                            {latest > 0 && (
                                <div>
                                    <dt>Latest</dt>
                                    <dd>{isoDate(latest)}</dd>
                                </div>
                            )}
                            <div>
                                <dt>Reads</dt>
                                <dd>{reads.toLocaleString('en-US')}</dd>
                            </div>
                            <div className="bw-facts-wide">
                                <dt>Written by</dt>
                                <dd>A human · no AI</dd>
                            </div>
                        </dl>
                    )}
                </header>

                {error ? (
                    <p className="bw-empty">{error}</p>
                ) : (
                    <>
                        <div className="bw-controls">
                            <label className="bw-grep">
                                <span className="bw-grep-cmd" aria-hidden="true"><span>&gt;</span> grep</span>
                                <input
                                    type="search"
                                    className="bw-grep-input"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    placeholder="title, tag, date…"
                                    aria-label="Search posts"
                                    spellCheck={false}
                                />
                            </label>
                            <button type="button" className="bw-write" onClick={() => setShowAuthorVerificationModal(true)}>
                                <span aria-hidden="true">+</span> Write a post
                            </button>
                        </div>

                        {manyAuthors && (
                            <div className="bw-authors" role="group" aria-label="Filter by author">
                                {['All', ...authorNames].map((name) => (
                                    <button
                                        key={name}
                                        type="button"
                                        className={`bw-author${filter === name ? ' is-on' : ''}`}
                                        aria-pressed={filter === name}
                                        onClick={() => setFilter(name)}
                                    >
                                        {name.toLowerCase()}
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* The column keys: the sort. On narrow screens the same keys wrap as a sort row. */}
                        <div className="bw-keys" role="group" aria-label="Sort posts">
                            <span className="bw-keys-label" aria-hidden="true">Sort</span>
                            {COLUMNS.map(({ key, label }) => (
                                <button
                                    key={key}
                                    type="button"
                                    className={`bw-key bw-key--${key}${sortKey === key ? ' is-on' : ''}`}
                                    aria-pressed={sortKey === key}
                                    aria-label={`Sort by ${label.toLowerCase()}${sortKey === key ? (sortDir === 'desc' ? ', highest first' : ', lowest first') : ''}`}
                                    onClick={() => sortOn(key)}
                                >
                                    {label}
                                    <span className="bw-key-dir" aria-hidden="true">{sortKey === key ? (sortDir === 'desc' ? '↓' : '↑') : ''}</span>
                                </button>
                            ))}
                            <span className="bw-key bw-key--post" aria-hidden="true">Post</span>
                        </div>

                        {filteredData.length === 0 ? (
                            <p className="bw-empty">
                                {searchTerm ? `No posts match "${searchTerm}".` : 'No posts yet.'}
                            </p>
                        ) : (
                            <ol className="bw-list">
                                {filteredData.map((blog) => {
                                    const liked = isLiked(blog.id);
                                    const copied = copiedId === blog.id;
                                    return (
                                        <li key={blog.id} className="bw-row">
                                            {/* The date with its byline under it, down the left */}
                                            <div className="bw-when">
                                                <span className="bw-date">{isoDate(blog.rawDate)}</span>
                                                {blog.authorDisplayName && <span className="bw-author-line">by {blog.authorDisplayName}</span>}
                                            </div>
                                            {/* The title on one line with the numbers and actions; the subtitle under it, across
                                                the whole row, under the numbers too (no dead space) */}
                                            <Link href={`/blogs/${blog.id}`} className="bw-title">
                                                {blog.title || 'Untitled'}
                                                <span className="bw-go" aria-hidden="true">→</span>
                                            </Link>
                                            {/* Tags stay searchable but aren't listed: the list stays lean, the post shows them */}
                                            {blog.subtitle && <p className="bw-sub">{blog.subtitle}</p>}
                                            {/* The number columns; on narrow screens one meta line */}
                                            <span className="bw-num bw-read">{blog.timeToRead || '—'}</span>
                                            <span className="bw-num bw-views">{(blog.views || 0).toLocaleString('en-US')}<span className="bw-unit"> views</span></span>
                                            {/* The actions, where apps put them: a heart you can press (outline until you like it), then share */}
                                            {blog.likes != null ? (
                                                <LikeButton
                                                    className="bw-like"
                                                    liked={liked}
                                                    popped={!!likedNow[blog.id]}
                                                    count={blog.likes}
                                                    onClick={() => handleLike(blog.id)}
                                                    title={blog.title || undefined}
                                                />
                                            ) : (
                                                <span className="bw-num bw-likes">—</span>
                                            )}
                                            <ShareButton
                                                className="bw-share"
                                                copied={copied}
                                                onClick={() => handleShare(blog.id)}
                                                title={blog.title || undefined}
                                            />
                                        </li>
                                    );
                                })}
                            </ol>
                        )}
                    </>
                )}
            </div>

            <Modal isOpen={showAuthorVerificationModal} onClose={() => setShowAuthorVerificationModal(false)}>
                <AuthorVerificationModal onClose={() => setShowAuthorVerificationModal(false)} />
            </Modal>
            <Modal isOpen={showAddBlogModal} onClose={() => setShowAddBlogModal(false)}>
                <AddBlogModal onClose={() => setShowAddBlogModal(false)} />
            </Modal>
        </div>
    );
};

export default BlogWall;
