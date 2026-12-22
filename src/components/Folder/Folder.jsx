import { memo } from 'react';
import './Folder.css';

// The folder drawing (design.md §13), shared by Projects and Works. The caller owns the wrapper:
// a `.project-folder` button or link, which drives the fan-out on hover, focus and `.is-open`.

// The status dot: colour only, so it's decorative. Projects: building / active / recent / archived.
export const StatusDot = ({ status }) => <span className={`projects-dot is-${status}`} aria-hidden="true" />;

// A ruled sheet, titled; sheets step down so each title peeks out. Redacted: its lines are blacked out
const LinedPaper = ({ className, label, redacted }) => (
    <span className={`folder-paper ${className}`}>
        {label && <span className="folder-paper-label">{label}</span>}
        <span className={`folder-paper-lines${redacted ? ' is-redacted' : ''}`} />
    </span>
);

/**
 * papers: [back sheet title, middle sheet title] (either may be null).
 * image: the top sheet's screenshot; without one, `stackLabel` over `stack` stands in.
 * stamp: a rubber stamp across the front's top edge (e.g. "Confidential"); redacted: blacked-out sheets.
 */
const FolderScene = memo(function FolderScene({ papers = [], image, stackLabel, stack, icon, name, caption, status, statusTitle, stamp, redacted }) {
    return (
        <span className="folder-scene" aria-hidden="true">
            <span className="folder-back" />
            <LinedPaper className="folder-paper-back" label={papers[0]} redacted={redacted} />
            <LinedPaper className="folder-paper-front" label={papers[1]} redacted={redacted} />
            {/* Top sheet, so it's the one you see */}
            <span className={`folder-paper folder-paper-preview${image ? ' has-image' : ''}`}>
                {image ? (
                    // eslint-disable-next-line @next/next/no-img-element -- static export, remote screenshot
                    <img src={image} alt="" loading="lazy" />
                ) : (
                    <>
                        <span className="folder-paper-label">{stackLabel}</span>
                        <span className="folder-paper-stack">{stack}</span>
                    </>
                )}
            </span>
            {/* Frosted front: the papers show through it, blurred. Icon on the left, name and caption on the right */}
            <span className="folder-front">
                {stamp && <span className="folder-stamp">{stamp}</span>}
                {icon && (
                    <span className="folder-icon-slot">
                        {/* eslint-disable-next-line @next/next/no-img-element -- static export, remote icon of unknown size */}
                        <img
                            src={icon}
                            alt=""
                            className="folder-favicon"
                            loading="lazy"
                            onError={(event) => { event.currentTarget.parentElement.style.display = 'none'; }}
                        />
                    </span>
                )}
                <span className="folder-label">
                    <span className="folder-name">{name}</span>
                    <span className="folder-caption" title={statusTitle}>
                        {status && <StatusDot status={status} />}
                        {caption}
                    </span>
                </span>
            </span>
        </span>
    );
});

export default FolderScene;
