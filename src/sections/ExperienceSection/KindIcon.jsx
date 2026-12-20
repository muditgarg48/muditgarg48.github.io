// An entry's kind, in the log and on the globe's pins: a mortarboard for education, a briefcase for experience
export const KIND = {
    study: { label: 'education', d: 'M22 10 12 5 2 10l10 5 10-5zM6 12v5c3 3 9 3 12 0v-5' },
    work: { label: 'experience', d: 'M10 6V4h4v2M5 6h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z' },
};

const KindIcon = ({ kind, size = 12 }) => (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={KIND[kind].d} />
    </svg>
);

export default KindIcon;
