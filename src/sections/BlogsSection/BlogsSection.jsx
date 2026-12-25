"use client";

import { useState } from 'react';
import { createPortal } from 'react-dom';
import Link, { useLinkStatus } from 'next/link';
import './BlogsSection.css';

import SectionHeading from '../../components/SectionHeading/SectionHeading';
import LoadingScreen from '../../components/LoadingScreen/LoadingScreen';
import FooterScene from './FooterScene';

// The moment the strip is clicked, the site's loading screen covers the page until the blog wall arrives (it shows the
// same screen while it fetches the posts, so the two read as one). Without it the click seemed to do nothing.
const LeavingForBlogs = () => {
    const { pending } = useLinkStatus();
    return pending ? createPortal(<div className="blogs-leaving"><LoadingScreen /></div>, document.body) : null;
};

const LINES = [
    'Wanna read what I think?',
    'Still wanna explore my mind?',
    'Thoughts too long for a commit message.',
    "Some things don't fit on a résumé.",
];

// The page's last section: a heading (so the section rail lists it), one full-width strip that opens the blog,
// then the sign-off over the ASCII city
const BlogsSection = () => {
    // Safe to randomise in render: HomePage shows the loader until hydrated, so sections never render on the server
    const [line] = useState(() => LINES[Math.floor(Math.random() * LINES.length)]);

    return (
        <section id="blogs-section">
            <div className="blogs-section-heading">
                <SectionHeading section_name="BLOG WALL" />
            </div>
            <Link href="/blogs" className="blogs-strip">
                <span className="blogs-strip-inner">
                    <span className="blogs-strip-command" aria-hidden="true">
                        <span className="blogs-strip-prompt">&gt;</span> cd blogs
                    </span>
                    <span className="blogs-strip-line">{line}</span>
                    <span className="blogs-strip-arrow" aria-hidden="true">↗</span>
                </span>
                <LeavingForBlogs />
            </Link>
            {/* The page signs off over the city; its small aside lives in the footer bar under it */}
            <p className="blogs-signoff">Each lit window is a brain cell drafting a blog.</p>
            <FooterScene />
        </section>
    );
};

export default BlogsSection;
