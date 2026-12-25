"use client";

import { useEffect, useRef, useState } from 'react';
import { ACHIEVEMENTS_CHANGED, achievementReport } from '../../utils/achievements';
import AchievementList from '../AchievementList/AchievementList';
import './AchievementPanel.css';

// Everyone's progress, docked on the right like ALFRED's chat (HomePage lays both out)
const AchievementPanel = ({ open, onClose }) => {
    const [report, setReport] = useState(null);
    const exitRef = useRef(null);

    useEffect(() => {
        if (!open) return undefined;
        const refresh = () => setReport(achievementReport());
        const onKeyDown = (e) => e.key === 'Escape' && onClose();
        const id = setTimeout(refresh, 0);
        exitRef.current.focus({ preventScroll: true });
        window.addEventListener(ACHIEVEMENTS_CHANGED, refresh);
        document.addEventListener('keydown', onKeyDown);
        return () => {
            clearTimeout(id);
            window.removeEventListener(ACHIEVEMENTS_CHANGED, refresh);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [open, onClose]);

    return (
        <aside className="side-panel achievement-panel" role="dialog" aria-label="Your achievements" inert={!open}>
            <header className="achievement-panel-head">
                <div>
                    <p className="achievement-panel-path" aria-hidden="true">
                        ~/mudit/alfred/<span>achievements</span>
                    </p>
                    <button type="button" ref={exitRef} className="achievement-panel-exit" onClick={onClose} aria-label="Close achievements">
                        exit
                    </button>
                </div>
                <div>
                    <h2>Achievements</h2>
                    {report && <p>{report.done} of {report.rows.length} done</p>}
                </div>
            </header>
            {report && (
                <div className="achievement-panel-body">
                    <AchievementList rows={report.rows} />
                    <p className="achievement-panel-foot">
                        Kept on this device for {report.daysLeft} more {report.daysLeft === 1 ? 'day' : 'days'}
                    </p>
                </div>
            )}
        </aside>
    );
};

export default AchievementPanel;
