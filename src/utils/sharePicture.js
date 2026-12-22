// Sharing a picture of something on the page, with words and a link: the testimonial notes and the receipt easter egg.

// A picture of `node` as it looks on the page: a copy of it in a frame (`frameClass`, styled by the caller: padding,
// page colour, anything to undo such as a tilt), placed out of sight inside `host` so it keeps the same styles.
// Elements with `skipClass` (the share button) are left out. html-to-image loads on first use; the fonts' CSS is
// worked out once and reused.
let fontCSS;
export const pictureOf = async (node, { host, frameClass, skipClass }) => {
    const { toBlob, getFontEmbedCSS } = await import('html-to-image');
    const frame = document.createElement('div');
    frame.className = frameClass;
    const copy = node.cloneNode(true);
    copy.style.width = `${node.offsetWidth}px`;
    frame.appendChild(copy);
    host.appendChild(frame);
    try {
        fontCSS ??= getFontEmbedCSS(frame).catch(() => '');
        return await toBlob(frame, {
            pixelRatio: 2,
            style: { opacity: '1' }, // the frame is see-through on the page, not in the picture
            fontEmbedCSS: await fontCSS,
            filter: (el) => !el.classList?.contains(skipClass),
        });
    } finally {
        frame.remove();
    }
};

// The device's own share sheet where there is one (with the picture when it takes files), else the picture and the
// words copied together (apps paste whichever they take), else just the words.
// image: a promise of the picture (may fail). Resolves true when copied (to say so), false when shared or cancelled.
export const sharePicture = async ({ image, title, text, url, filename }) => {
    image.catch(() => {}); // a failed picture falls back to words below, not an unhandled rejection

    if (navigator.share) {
        const blob = await image.catch(() => null);
        const files = blob ? [new File([blob], filename, { type: 'image/png' })] : [];
        const data = { title, text, url };
        try {
            await navigator.share(files.length && navigator.canShare?.({ ...data, files }) ? { ...data, files } : data);
        } catch (err) {
            if (err.name !== 'AbortError') throw err; // AbortError: closed the share sheet
        }
        return false;
    }

    try {
        // the picture goes in as a promise so the copy starts inside the click (Safari requires it)
        await navigator.clipboard.write([new ClipboardItem({
            'image/png': image.then((blob) => blob ?? Promise.reject(new Error('no image'))),
            'text/plain': new Blob([`${text}\n${url}`], { type: 'text/plain' }),
        })]);
    } catch {
        await navigator.clipboard.writeText(`${text}\n${url}`);
    }
    return true;
};
