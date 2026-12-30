// A line for ALFRED to say from his door by the chat button: he steps out (FloatingButton), even if his server is down,
// and it's in his speech bubble (AchievementNews)
export const ALFRED_SAYS = 'alfred-says';
export const SAY_MS = 7000;
export const GET_UP_MS = 1000; // asleep, he shuts his laptop and stows it first

export const alfredSays = (text) => window.dispatchEvent(new CustomEvent(ALFRED_SAYS, { detail: text }));
