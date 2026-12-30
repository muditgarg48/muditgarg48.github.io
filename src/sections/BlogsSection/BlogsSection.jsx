"use client";

import { useState } from 'react';
import Link from 'next/link';
import './BlogsSection.css';

import SectionHeading from '../../components/SectionHeading/SectionHeading';
import DibsSection from '../DibsSection/DibsSection';
import FooterScene from './FooterScene';

const LINES = [
    'Wanna read what I think?',
    'Still wanna explore my mind?',
    'Thoughts too long for a commit message.',
    "Some things don't fit on a résumé.",
];

// The page's last section: a heading (so the section rail lists it), one full-width strip that opens the blog,
// the "call dibs" form, then the sign-off over the ASCII city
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
            </Link>
            <DibsSection mode="recruiter" />
            {/* The page signs off over the city; its small aside lives in the footer bar under it */}
            <p className="blogs-signoff">Each lit window is a brain cell drafting a blog.</p>
            <FooterScene />
        </section>
    );
};

export default BlogsSection;
