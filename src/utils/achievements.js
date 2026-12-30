import { SHENANIGANS } from '../sections/ChatbotSection/ChatWindow/mascot/actions';

// Kept in the visitor's browser only; progress starts over DAYS after the first thing found
const KEY = 'mudit.achievements';
export const DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

export const ACHIEVEMENTS_CHANGED = 'achievements-changed';

// told: completed achievements ALFRED has already announced
const fresh = () => ({ since: Date.now(), found: {}, totals: {}, counts: {}, told: [] });

export const loadAchievements = () => {
    try {
        const saved = JSON.parse(localStorage.getItem(KEY));
        if (saved && Date.now() - saved.since < DAYS * DAY_MS) return saved;
    } catch {
        // unreadable or blocked storage: start over
    }
    return fresh();
};

const update = (change) => {
    const state = loadAchievements();
    if (change(state) === false) return;
    try {
        localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
        // storage full or blocked: progress just isn't kept
    }
    if (typeof window !== 'undefined') window.dispatchEvent(new Event(ACHIEVEMENTS_CHANGED));
};

export const found = (id, item, total) => update((state) => {
    const list = (state.found[id] ??= []);
    if (list.includes(item) && (!total || state.totals[id] === total)) return false;
    if (!list.includes(item)) list.push(item);
    if (total) state.totals[id] = total;
});

export const lost = (id, item) => update((state) => {
    if (!state.found[id]?.includes(item)) return false;
    state.found[id] = state.found[id].filter((i) => i !== item);
});

export const totalOf = (id, total) => update((state) => {
    if (state.totals[id] === total) return false;
    state.totals[id] = total;
});

export const bump = (id, by = 1) => update((state) => {
    state.counts[id] = (state.counts[id] ?? 0) + by;
});

// cd: any section · mode: story/idea · open: any contact link
export const TERMINAL_COMMANDS = ['help', 'tree', 'cd', 'open', 'mode', 'alfred', 'whoami', 'whereami', 'uptime', 'sudo', 'clear'];
export const CONTACTS = ['resume', 'whatsapp', 'github', 'linkedin', 'email', 'dibs'];

const minutes = (s) => `${Math.floor(s / 60)} min`;

// A set counts items against a fixed or page-reported total; tiers are done at the last goal
export const ACHIEVEMENTS = [
    { id: 'time', label: "Wandered in Mudit's world", tiers: [5 * 60, 15 * 60, 30 * 60], show: minutes, hint: 'Just stick around' },
    { id: 'universes', label: '404 universes explored', hint: "Somewhere that doesn't exist" },
    { id: 'projects', label: 'Project files opened', hint: 'Folders are meant to be opened' },
    { id: 'certificates', label: 'Certificates looked through', hint: 'A whole cabinet of them' },
    { id: 'blogsRead', label: 'Blog posts read', hint: 'Mudit writes now and then' },
    { id: 'blogsLiked', label: 'Blog posts liked', hint: 'Show a post some love' },
    { id: 'testimonials', label: 'Testimonials shared', hint: 'Pass a kind word along' },
    { id: 'contacts', label: 'Ways to reach Mudit tried', total: CONTACTS.length, hint: "He's reachable more ways than one" },
    { id: 'shenanigans', label: "ALFRED's shenanigans seen", total: SHENANIGANS.length, hint: "Watch the butler when he's bored" },
    { id: 'questions', label: 'Times you grilled ALFRED', tiers: [3, 10, 25], hint: 'ALFRED knows things. Ask him.' },
    { id: 'pokes', label: 'Times you poked ALFRED', tiers: [5, 20, 50], hint: 'Say hello to the butler' },
    { id: 'doze', label: 'Left ALFRED alone till he napped', total: 1, hint: 'Sometimes he just needs quiet' },
    { id: 'commands', label: 'Terminal commands tried', total: TERMINAL_COMMANDS.length, hint: 'Type help, up top' },
    { id: 'fortunes', label: "Mudit's fortune cookies cracked", hint: 'Did you know…?' },
];

export const progressOf = ({ id, tiers, total: fixed, show = String }, state) => {
    if (tiers) {
        const count = state.counts[id] ?? 0;
        const goal = tiers.find((t) => count < t) ?? tiers.at(-1);
        return { started: count > 0, done: count >= tiers.at(-1), value: `${show(count)} of ${show(goal)}` };
    }
    const count = state.found[id]?.length ?? 0;
    const total = fixed ?? state.totals[id];
    return { started: count > 0, done: Boolean(total) && count >= total, value: total ? `${count} of ${total}` : String(count) };
};

const daysLeft = (state) => Math.max(1, Math.ceil((state.since + DAYS * DAY_MS - Date.now()) / DAY_MS));

const rowsOf = (state) => ACHIEVEMENTS.map((a) => ({ ...a, ...progressOf(a, state) }));

export const achievementReport = () => {
    const state = loadAchievements();
    const rows = rowsOf(state);
    return { rows, done: rows.filter((r) => r.done).length, daysLeft: daysLeft(state) };
};

export const nextUntold = () => {
    const state = loadAchievements();
    return rowsOf(state).find((r) => r.done && !state.told?.includes(r.id)) ?? null;
};

export const tell = (id) => update((state) => {
    if (state.told?.includes(id)) return false;
    state.told = [...(state.told ?? []), id];
});
