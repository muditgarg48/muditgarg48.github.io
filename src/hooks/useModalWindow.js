import { useLayoutEffect } from 'react';
import { SITE_SCROLL_ID } from './sitePane';

// Opens a window <dialog> as a modal: grows out of `origin` (the clicked thing's centre), locks the site pane's
// scroll, and hands focus back on unmount. Shared by the project and certificate windows.
export default function useModalWindow(dialogRef, windowRef, origin) {
    useLayoutEffect(() => {
        const returnFocus = document.activeElement;
        dialogRef.current.showModal();
        if (origin) {
            const box = windowRef.current.getBoundingClientRect();
            windowRef.current.style.transformOrigin = `${origin.x - box.left}px ${origin.y - box.top}px`;
        }
        // The page scrolls inside the site pane, not the document; the gutter keeps the scrollbar's space so nothing shifts
        const pane = document.getElementById(SITE_SCROLL_ID);
        const paneStyle = pane && { overflowY: pane.style.overflowY, scrollbarGutter: pane.style.scrollbarGutter };
        if (pane) Object.assign(pane.style, { overflowY: 'hidden', scrollbarGutter: 'stable' });
        return () => {
            if (pane) Object.assign(pane.style, paneStyle);
            // The dialog is removed (after its exit animation) rather than closed, so focus is handed back by hand
            returnFocus?.focus?.({ preventScroll: true });
        };
    }, [dialogRef, windowRef, origin]);
}