"use client";

import { useEffect } from 'react';
import { bump } from '../../utils/achievements';

const TICK_S = 15;

const AchievementClock = () => {
    useEffect(() => {
        const id = setInterval(() => {
            if (document.visibilityState === 'visible') bump('time', TICK_S);
        }, TICK_S * 1000);
        return () => clearInterval(id);
    }, []);
    return null;
};

export default AchievementClock;
