"use client";

import { useEffect, useState } from 'react';
import { ACHIEVEMENTS_CHANGED, nextUntold, tell } from '../../utils/achievements';
import { play } from '../../utils/sound';
import './AchievementNews.css';

const SHOW_MS = 7000;

// ALFRED, from his door, announces each completed achievement once (even one reached on another page); quiet while the panel is open
const AchievementNews = ({ hidden, onOpen }) => {
    const [news, setNews] = useState(null);

    useEffect(() => {
        if (hidden) return undefined;
        const check = () => setNews((shown) => shown ?? nextUntold());
        const id = setTimeout(check, 0);
        window.addEventListener(ACHIEVEMENTS_CHANGED, check);
        return () => {
            clearTimeout(id);
            window.removeEventListener(ACHIEVEMENTS_CHANGED, check);
        };
    }, [hidden]);

    useEffect(() => {
        if (!news) return undefined;
        tell(news.id);
        play('unlock');
        const id = setTimeout(() => setNews(nextUntold()), SHOW_MS);
        return () => clearTimeout(id);
    }, [news]);

    return (
        <div className="achievement-news" role="status">
            {news && !hidden && (
                <button
                    key={news.id}
                    type="button"
                    className="achievement-toast"
                    onClick={() => {
                        setNews(null);
                        onOpen();
                    }}
                    title="See all your achievements"
                >
                    <span className="achievement-toast-from">unlocked:</span>
                    <span className="achievement-toast-what">{news.label} · {news.value}</span>
                    <svg className="achievement-toast-go" viewBox="0 0 16 16" role="img" aria-label="See all your achievements">
                        <path d="M9 3h4v4M13 3 7 9M11 9.5V13H3V5h3.5" />
                    </svg>
                </button>
            )}
        </div>
    );
};

export default AchievementNews;
