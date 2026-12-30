"use client";

import { useEffect, useState } from 'react';
import { ACHIEVEMENTS_CHANGED, nextUntold, tell } from '../../utils/achievements';
import { ALFRED_SAYS, GET_UP_MS, SAY_MS } from '../../utils/alfredSays';
import { play } from '../../utils/sound';
import { useBotStatus } from '../../hooks/useBotStatus';
import './AchievementNews.css';

// ALFRED's speech bubble, at his door. He announces each completed achievement once (even one reached on another page),
// quiet while the panel is open; and says whatever he's given to say (alfredSays), which goes first.
const AchievementNews = ({ hidden, onOpen }) => {
    const [news, setNews] = useState(null); // an achievement, or { said: a line }
    const awake = useBotStatus() === 'online';

    useEffect(() => {
        let id;
        const say = ({ detail }) => {
            clearTimeout(id);
            id = setTimeout(() => setNews({ said: detail }), awake ? 0 : GET_UP_MS);
        };
        window.addEventListener(ALFRED_SAYS, say);
        return () => window.removeEventListener(ALFRED_SAYS, say);
    }, [awake]);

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
        if (news.said) {
            play('cheer');
        } else {
            tell(news.id);
            play('unlock');
        }
        const id = setTimeout(() => setNews(nextUntold()), SAY_MS);
        return () => clearTimeout(id);
    }, [news]);

    return (
        <div className="achievement-news" role="status">
            {news?.said && <p className="achievement-toast is-said">{news.said}</p>}
            {news && !news.said && !hidden && (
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
