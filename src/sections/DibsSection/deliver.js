// To Mudit's inbox through Web3Forms, no server. The key is public by design: it can only send to that inbox.
const ACCESS_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;
const TIMEOUT_MS = 15000;

export const canDeliver = Boolean(ACCESS_KEY);

// When, from what and from where it was sent, as far as the browser says without asking
export const footnote = () => {
    const now = new Date().toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    const { timeZone } = Intl.DateTimeFormat().resolvedOptions();
    const device = window.matchMedia('(pointer: coarse)').matches ? 'phone or tablet' : 'computer';
    const cameFrom = document.referrer && new URL(document.referrer).host;
    return `Sent ${now} their time (${timeZone}), from a ${device} set to ${navigator.language}${cameFrom && cameFrom !== window.location.host ? `, after coming from ${cameFrom}` : ''}.`;
};

export const deliver = async (email) => {
    const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: ACCESS_KEY, ...email }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok || !(await res.json()).success) throw new Error(`Web3Forms answered ${res.status}`);
};
