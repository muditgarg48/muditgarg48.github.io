import './AchievementList.css';

const Tick = () => (
    <svg className="achievement-tick" viewBox="0 0 16 16" role="img" aria-label="done">
        <circle cx="8" cy="8" r="7" />
        <path d="M4.8 8.3l2.1 2.1 4.3-4.5" />
    </svg>
);

// rows: achievementReport().rows
const AchievementList = ({ rows, className = '' }) => (
    <dl className={`achievement-list ${className}`}>
        {rows.map(({ id, label, hint, started, done, value }) => (
            <div key={id} className={done ? 'is-done' : undefined}>
                <dt>{started ? label : <><span aria-hidden="true">??? </span><span className="achievement-hint">{hint}</span></>}</dt>
                <dd>{started ? value : '?'}</dd>
                {done && <dd className="achievement-done"><Tick /></dd>}
            </div>
        ))}
    </dl>
);

export default AchievementList;
