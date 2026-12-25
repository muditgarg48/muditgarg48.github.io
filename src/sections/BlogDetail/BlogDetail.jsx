"use client";

import { useState, useEffect, useRef, useCallback } from 'react';
import { usePageReady } from '../../components/LoadingScreen/loadingStore';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import '../../components/SectionHeading/SectionHeading.css';
import './BlogDetail.css';
import { fetchBlogById, getAuthorDisplayName, formatBlogDate, trackBlogView, isBlogLiked, toggleBlogLike, shareBlog } from '../../services/blogUtils';
import Modal from '../../components/Modal/Modal';
import EditVerificationModal from '../../components/EditVerificationModal/EditVerificationModal';
import AddBlogModal from '../../components/AddBlogModal/AddBlogModal';
import BlogSectionNav from '../../components/BlogSectionNav/BlogSectionNav';
import { LikeButton, ShareButton } from '../../components/PostActions/PostActions';

// The post, /blogs/<id> (design.md §20.2): a magazine page. A bar pinned while you read (the way back; past the title,
// the title, the sections strip and a reading-progress hairline), a cover (the post's first picture) with the title over it, the byline and
// the actions row, the text with its pictures wider, then the end: tags, the heart and share again, older and newer.

const toDate = (value) => (value?.toDate ? value.toDate() : value ? new Date(value) : null);

// "https://www.cnbc.com/..." → "cnbc.com"
const hostOf = (url) => {
    try {
        return new URL(url).hostname.replace(/^www\./, '');
    } catch {
        return null;
    }
};

const AllPosts = () => (
    <Link href="/blogs" className="bd-back">
        <span aria-hidden="true">←</span> All posts
    </Link>
);

const BlogDetail = ({
    initialBlog = null,
    initialAuthor = null,
    initialPrevBlog = null,
    initialNextBlog = null,
    notFound = false,
}) => {
    usePageReady();
    const { id } = useParams();
    const [blog, setBlog] = useState(initialBlog);
    const author = initialAuthor;
    const [isLiked, setIsLiked] = useState(false);
    const [popped, setPopped] = useState(false);
    const [isLiking, setIsLiking] = useState(false);
    const [copied, setCopied] = useState(false);
    const copiedTimer = useRef(null);
    // fetchAdjacentBlogs: prev is the newer post, next the older one
    const newer = initialPrevBlog;
    const older = initialNextBlog;
    const [showEditVerificationModal, setShowEditVerificationModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const viewCountedRef = useRef(false);
    const barRef = useRef(null);
    const underRef = useRef(null);
    const articleRef = useRef(null);

    useEffect(() => {
        if (id) {
            setIsLiked(isBlogLiked(id));
        }
    }, [id]);

    // The page is static: refresh the counts once it's open
    useEffect(() => {
        if (!id || !initialBlog) return;

        let cancelled = false;
        fetchBlogById(id)
            .then((freshBlog) => {
                if (cancelled || !freshBlog) return;
                setBlog((prev) => (
                    prev ? { ...prev, views: freshBlog.views, likes: freshBlog.likes } : prev
                ));
            })
            .catch((err) => {
                console.error('Error refreshing blog stats:', err);
            });

        return () => {
            cancelled = true;
        };
    }, [id, initialBlog]);

    useEffect(() => {
        const trackView = async () => {
            if (!id || viewCountedRef.current || !blog) return;

            try {
                const tracked = await trackBlogView(id);
                if (tracked) {
                    setBlog((prev) => (
                        prev ? { ...prev, views: (prev.views || 0) + 1 } : prev
                    ));
                }
                viewCountedRef.current = true;
            } catch (err) {
                console.error('Error tracking view:', err);
            }
        };

        if (blog && !viewCountedRef.current) {
            trackView();
        }
    }, [id, blog]);

    // The bar's hairline fills as you read: how far the article has scrolled past, written straight to the bar
    useEffect(() => {
        const bar = barRef.current;
        const article = articleRef.current;
        if (!bar || !article) return;

        let frame = 0;
        const update = () => {
            frame = 0;
            const rect = article.getBoundingClientRect();
            const travel = rect.height - window.innerHeight + bar.offsetHeight;
            const read = travel > 0 ? (bar.offsetHeight - rect.top) / travel : 1;
            bar.style.setProperty('--bd-read', Math.min(1, Math.max(0, read)).toFixed(4));
        };
        const onScroll = () => {
            if (!frame) frame = requestAnimationFrame(update);
        };

        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
        };
    }, [blog]);

    // The bar shows the post's title once the big one has scrolled under it
    useEffect(() => {
        const bar = barRef.current;
        const title = document.querySelector('.bd-hero .bd-title');
        if (!bar || !title) return;
        const observer = new IntersectionObserver(
            ([entry]) => bar.classList.toggle('is-past-title', !entry.isIntersecting && entry.boundingClientRect.top < 0),
            { rootMargin: `-${bar.offsetHeight}px 0px 0px 0px` }
        );
        observer.observe(title);
        return () => observer.disconnect();
    }, [blog]);

    // The pinned bar's height with what hangs under it, for a jumped-to heading to stop below both
    useEffect(() => {
        const bar = barRef.current;
        const under = underRef.current;
        if (!bar || !under) return;
        const observer = new ResizeObserver(() =>
            bar.parentElement.style.setProperty('--bd-bar-h', `${bar.offsetHeight + under.offsetHeight}px`));
        observer.observe(bar);
        observer.observe(under);
        return () => observer.disconnect();
    }, [blog]);

    useEffect(() => () => clearTimeout(copiedTimer.current), []);

    const sectionNavItems = blog?.content
        ?.map((block, index) =>
            block.type === 'subheading'
                ? { id: `blog-section-${index}`, label: block.value }
                : null
        )
        .filter(Boolean) ?? [];

    // Optimistic: flip the heart and count now, put both back if the write fails
    const handleToggleLike = useCallback(async () => {
        if (isLiking || blog?.likes == null) return;

        setIsLiking(true);
        const previousLiked = isLiked;
        const previousLikes = blog.likes || 0;

        setIsLiked(!previousLiked);
        setPopped(!previousLiked);
        setBlog((prev) => ({
            ...prev,
            likes: previousLiked ? previousLikes - 1 : previousLikes + 1,
        }));

        try {
            await toggleBlogLike(id);
        } catch (err) {
            console.error('Error toggling like:', err);
            setIsLiked(previousLiked);
            setBlog((prev) => ({
                ...prev,
                likes: previousLikes,
            }));
        } finally {
            setIsLiking(false);
        }
    }, [blog, id, isLiked, isLiking]);

    const handleShare = async () => {
        try {
            await shareBlog(id);
            setCopied(true);
            clearTimeout(copiedTimer.current);
            copiedTimer.current = setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Failed to share blog:', err);
        }
    };

    // The post's first picture: the cover (and left out of the text)
    const coverIndex = blog?.content?.findIndex((block) => block.type === 'image') ?? -1;
    const cover = coverIndex >= 0 ? blog.content[coverIndex].value : null;

    const renderContentBlock = (block, index) => {
        switch (block.type) {
            case 'text':
                return <p key={index} className="bd-text">{block.value}</p>;

            case 'image':
                if (index === coverIndex) return null;
                return (
                    <figure key={index} className="bd-image">
                        {/* The same picture, blurred, filling the column's width behind it: a narrow or tall picture
                            leaves no empty sides (the cover's treatment) */}
                        {/* eslint-disable-next-line @next/next/no-img-element -- static export, remote image */}
                        <img className="bd-image-fill" src={block.value} alt="" aria-hidden="true" loading="lazy" />
                        {/* eslint-disable-next-line @next/next/no-img-element -- static export, remote image */}
                        <img
                            className="bd-image-main"
                            src={block.value}
                            alt=""
                            loading="lazy"
                            onError={(e) => {
                                e.currentTarget.parentElement.style.display = 'none';
                            }}
                        />
                    </figure>
                );

            // The author's callout to a source: the words, where they lead
            case 'link': {
                const host = hostOf(block.value);
                return (
                    <p key={index} className="bd-link">
                        <a href={block.value} target="_blank" rel="noopener noreferrer">
                            {block.placeholder || block.value}
                            <span className="bd-link-arrow" aria-hidden="true">↗</span>
                        </a>
                        {host && block.placeholder && <span className="bd-link-host">{host}</span>}
                    </p>
                );
            }

            case 'code':
                return (
                    <figure key={index} className="bd-code">
                        {(block.title || block.language) && (
                            <figcaption className="bd-code-head">
                                <span>{block.title}</span>
                                {block.language && <span>{block.language}</span>}
                            </figcaption>
                        )}
                        <pre><code>{block.value}</code></pre>
                    </figure>
                );

            case 'quote':
                return (
                    <blockquote key={index} className="bd-quote">
                        <span className="bd-quote-mark" aria-hidden="true">“</span>
                        <p>{block.value}</p>
                    </blockquote>
                );

            case 'subheading':
                return (
                    <h2 key={index} id={`blog-section-${index}`} className="bd-subheading">
                        {block.value}
                    </h2>
                );

            default:
                return null;
        }
    };

    if (notFound || !blog) {
        return (
            <div className="blog-detail-page">
                <div className="bd-column bd-missing">
                    <AllPosts />
                    <span className="section-path" aria-hidden="true">
                        ~/mudit/blogs/<span className="section-path-leaf">not-found</span>
                    </span>
                    <h1 className="bd-title">Not found</h1>
                    <p className="bd-sub">This post doesn&apos;t exist, or it has moved. Every post is on the blog wall.</p>
                </div>
            </div>
        );
    }

    const published = toDate(blog.createdAt);
    const authorName = getAuthorDisplayName(author);
    const actions = (
        <>
            {blog.likes != null && (
                <LikeButton liked={isLiked} popped={popped} count={blog.likes} onClick={handleToggleLike} title={blog.title || undefined} />
            )}
            <ShareButton copied={copied} onClick={handleShare} title={blog.title || undefined} />
        </>
    );

    return (
        <div className="blog-detail-page">
            {/* Pinned while you read: the way back; past the big title, the title, the sections and how far you've read */}
            <header className="bd-bar" ref={barRef}>
                <div className="bd-column bd-bar-inner">
                    <AllPosts />
                    {/* the post's title, once the big one has scrolled away */}
                    <p className="bd-bar-title" aria-hidden="true">{blog.title || 'Untitled'}</p>
                </div>
                {/* Opens with the bar's title, hanging under the bar over the page so it never pushes the page down */}
                <div className="bd-bar-under" ref={underRef}>
                    {sectionNavItems.length > 0 && (
                        <div className="bd-column bd-bar-strip">
                            <BlogSectionNav sections={sectionNavItems} />
                        </div>
                    )}
                    <div className="bd-column" aria-hidden="true">
                        <span className="bd-progress" />
                    </div>
                </div>
            </header>

            {/* The cover: the post's first picture, full width and softened, the title over it */}
            <div className="bd-hero">
                <div className="bd-cover" aria-hidden="true">
                    {cover && (
                        // eslint-disable-next-line @next/next/no-img-element -- static export, remote image
                        <img src={cover} alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                    )}
                </div>
                <div className="bd-column bd-hero-words">
                    <h1 className="bd-title">{blog.title || 'Untitled'}</h1>
                    {blog.subtitle && <p className="bd-sub">{blog.subtitle}</p>}
                    {/* One plain line, the way blogs say it */}
                    <p className="bd-meta">
                        {[
                            authorName && <span key="by">By <strong>{authorName}</strong></span>,
                            published && <span key="on">{formatBlogDate(blog.createdAt, { year: 'numeric', month: 'short', day: 'numeric' }, false)}</span>,
                            blog.timeToRead && <span key="read">{blog.timeToRead} read</span>,
                            <span key="views">{(blog.views || 0).toLocaleString('en-US')} views</span>,
                        ].filter(Boolean)}
                    </p>
                    {/* The actions where every blog puts them, under the byline; Edit (for the author) at the far end */}
                    <div className="bd-hero-actions">
                        {actions}
                        <button type="button" className="bd-edit" onClick={() => setShowEditVerificationModal(true)}>
                            <span aria-hidden="true">✎</span> Edit
                        </button>
                    </div>
                </div>
            </div>

            <div className="bd-column">
                <article className="bd-body" ref={articleRef}>
                    {blog.content?.length > 0 ? (
                        blog.content.map((block, index) => renderContentBlock(block, index))
                    ) : (
                        <p className="bd-text">No content available.</p>
                    )}
                </article>

                {/* The end: what it was about, then the heart and share again, where a reader decides */}
                <footer className="bd-end">
                    {blog.tags?.length > 0 && (
                        <p className="bd-tags">
                            {blog.tags.map((tag) => <span key={tag}>#{tag}</span>)}
                        </p>
                    )}
                    <p className="bd-end-ask">Enjoyed it? Leave a heart, or pass it on.</p>
                    <div className="bd-end-actions">{actions}</div>
                </footer>
            </div>

            {(older || newer) && (
                <nav className="bd-adjacent" aria-label="More posts">
                    <div className="bd-column bd-adjacent-inner">
                        {older ? (
                            <Link href={`/blogs/${older.id}`} className="bd-adjacent-link is-older">
                                <span className="bd-adjacent-key"><span aria-hidden="true">←</span> Older</span>
                                <span className="bd-adjacent-title">{older.title}</span>
                            </Link>
                        ) : <span />}
                        {newer && (
                            <Link href={`/blogs/${newer.id}`} className="bd-adjacent-link is-newer">
                                <span className="bd-adjacent-key">Newer <span aria-hidden="true">→</span></span>
                                <span className="bd-adjacent-title">{newer.title}</span>
                            </Link>
                        )}
                    </div>
                </nav>
            )}

            <div className="bd-column bd-final">
                <AllPosts />
            </div>

            <Modal
                isOpen={showEditVerificationModal}
                onClose={() => setShowEditVerificationModal(false)}
            >
                <EditVerificationModal
                    onClose={() => setShowEditVerificationModal(false)}
                    onSuccess={() => {
                        setShowEditVerificationModal(false);
                        setShowEditModal(true);
                    }}
                    authorId={author?.id}
                    authorName={authorName}
                />
            </Modal>

            <Modal
                isOpen={showEditModal}
                onClose={() => setShowEditModal(false)}
            >
                <AddBlogModal
                    onClose={() => setShowEditModal(false)}
                    editMode={true}
                    blogData={blog}
                />
            </Modal>
        </div>
    );
};

export default BlogDetail;
