// blanks: the note, in order. before/after: the words round a blank; hint: what's in it while empty; label: its accessible name.
// A blank with a type or autoComplete is an input (one word or so); any other is text that wraps with the paragraph.

const reachMe = (emailLabel) => [
    { before: ' You can reach me' },
    { before: ' at ', name: 'email', label: emailLabel, hint: emailLabel.toLowerCase(), type: 'email', autoComplete: 'email', either: true },
    { or: ' or', before: ' on WhatsApp at ', name: 'whatsapp', label: 'WhatsApp number, with country code', hint: '+ country code and number', type: 'tel', autoComplete: 'tel', either: true },
    { before: '.', aside: ' (either one is enough)' },
];

export const FORMS = {
    recruiter: {
        heading: 'CALL DIBS',
        intro: "Hiring now, or want the first call next time I'm free? Fill in the blanks and I'll get back to you.",
        blanks: [
            { before: "Hi Mudit, I'm ", name: 'name', label: 'Your name', hint: 'your name', autoComplete: 'name', required: true },
            { before: ' from ', name: 'company', label: 'Company', hint: 'company', required: true, after: '.' },
            { before: " We'd love to have you as our ", name: 'role', label: 'Role you have in mind', hint: 'role', required: true, after: ',' },
            { before: ' starting ', name: 'when', label: 'When would you want me?', options: ['right now', 'in a few months', "whenever you're free"], required: true, after: '.' },
            ...reachMe('Work email'),
            { before: 'P.S. ', name: 'note', label: 'Anything else (optional)', hint: 'anything else, if you like', multiline: true },
        ],
        button: 'Call dibs',
        stamp: 'Reserved',
        alfredSays: 'Delivered. Dibs called! Mudit will be in touch.',
    },
    freelance: {
        heading: 'SAVE YOUR SPOT',
        intro: "Not ready to talk today, or caught me in the middle of a project? Fill in the blanks. Saved spots are the first ones I get back to when I'm free.",
        blanks: [
            { before: "Hi Mudit, I'm ", name: 'name', label: 'Your name', hint: 'your name', autoComplete: 'name', required: true, after: '.' },
            { before: ' I need help with ', name: 'need', label: 'What do you need done?', hint: 'what you need done, in your own words', multiline: true, required: true, after: '.' },
            { before: " I'd like it ", name: 'when', label: 'How soon?', options: ['as soon as possible', 'this month', 'whenever you can'], required: true, after: '.' },
            { before: ' My budget is around ', name: 'budget', label: 'Rough budget (optional)', hint: 'skip if unsure', after: '.' },
            ...reachMe('Email'),
        ],
        button: 'Save my spot',
        stamp: 'Spot saved',
        alfredSays: "Delivered. Your spot is saved, and you'll be among the first Mudit gets back to.",
    },
};
