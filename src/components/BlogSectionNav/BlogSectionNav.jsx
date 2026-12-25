"use client";

import { useEffect, useRef, useState } from 'react';
import './BlogSectionNav.css';

const SCROLL_GAP = 16;

// "On this page" in the post's pinned bar (design.md §20.2): every section in a row that scrolls sideways, the one
// you're in grown bigger and bolder and kept in view.
const BlogSectionNav = ({ sections }) => {
  const [activeId, setActiveId] = useState(null);
  const stripRef = useRef(null);

  // You're in the last section whose heading has passed the top fifth of the screen (none above the first)
  useEffect(() => {
    if (sections.length === 0) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const passed = sections.filter(({ id }) =>
        (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < window.innerHeight * 0.2);
      setActiveId(passed.at(-1)?.id ?? null);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [sections]);

  // Keep the section you're in in view (scrolling the strip, never the page)
  useEffect(() => {
    const strip = stripRef.current;
    const item = strip?.querySelector('.is-active');
    if (!item) return;
    strip.scrollTo({ left: item.offsetLeft - strip.clientWidth / 3, behavior: 'smooth' });
  }, [activeId]);

  const getTargetScrollTop = (element) => {
    // below the bar and what hangs under it (the strip, the progress hairline)
    const offset = (document.querySelector('.bd-bar-under')?.getBoundingClientRect().bottom ?? 0) + SCROLL_GAP;
    return Math.max(0, window.scrollY + element.getBoundingClientRect().top - offset);
  };

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (!element) return;

    window.scrollTo({ top: getTargetScrollTop(element), behavior: 'smooth' });

    // the strip may open on the way down: land again once the scroll ends
    const correctPosition = () => {
      const correctedTop = getTargetScrollTop(element);
      if (Math.abs(window.scrollY - correctedTop) > 2) {
        window.scrollTo({ top: correctedTop, behavior: 'auto' });
      }
    };

    if ('onscrollend' in window) {
      window.addEventListener('scrollend', correctPosition, { once: true });
    } else {
      setTimeout(correctPosition, 500);
    }
  };

  if (sections.length === 0) return null;

  return (
    <nav className="blog-section-strip" aria-label="On this page">
      <ol className="blog-section-strip-list" ref={stripRef}>
        {sections.map(({ id, label }, index) => (
          <li key={id}>
            <button
              type="button"
              className={`blog-section-strip-item${activeId === id ? ' is-active' : ''}`}
              onClick={() => scrollToSection(id)}
              aria-current={activeId === id ? 'true' : undefined}
            >
              <span className="blog-section-strip-num" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              {label}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
};

export default BlogSectionNav;
