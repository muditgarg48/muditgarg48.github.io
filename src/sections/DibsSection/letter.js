// What was written in the blanks: is it enough, and the email ALFRED makes of it. Checked by letter.test.mjs.

const EMAIL = /^\S+@\S+\.\S+$/;

// WhatsApp needs the full international number: its digits, country code first, or '' if this isn't one
export const whatsappDigits = (phone = '') => {
    const number = phone.replace(/[\s().-]/g, '').replace(/^00/, '+');
    return /^\+[1-9]\d{7,14}$/.test(number) ? number.slice(1) : '';
};

// The first thing to put right, as { name, message }, or null
export const problemWith = (blanks, answers) => {
    for (const { name, label, required, either, options } of blanks) {
        const answer = answers[name];
        if (required && !answer) return { name, message: `${options ? 'Pick one' : 'Still blank'}: ${label}` };
        if (either && !answers.email && !answers.whatsapp) return { name, message: 'Leave an email or a WhatsApp number, so I can get back to you.' };
        if (name === 'email' && answer && !EMAIL.test(answer)) return { name, message: "That email doesn't look right." };
        if (name === 'whatsapp' && answer && !whatsappDigits(answer)) return { name, message: 'Start the WhatsApp number with + and its country code, like +353 or +91.' };
    }
    return null;
};

const URGENT = ['right now', 'as soon as possible'];

const line = (text, max = 60) => {
    const flat = text.replace(/\s+/g, ' ');
    return flat.length > max ? `${flat.slice(0, max - 1).trimEnd()}…` : flat;
};
const unstopped = (text) => text.replace(/[.\s]+$/, ''); // the sentence has its own full stop

// from: who the inbox shows; subject: what they want; says: the same, told by ALFRED; hello: the WhatsApp chat's first line
const EMAILS = {
    recruiter: ({ name, company, role, when }) => ({
        from: `${name} (${company})`,
        subject: `${line(name)} from ${line(company)} wants you as ${line(role)}, ${when}`,
        says: `${name} from ${unstopped(company)} would love to have you as their ${role}, starting ${when}.`,
        hello: 'Thanks for calling dibs!',
    }),
    freelance: ({ name, need, when, budget }) => ({
        from: name,
        subject: `${line(name)} needs help with ${line(unstopped(need))}, ${when}`,
        says: `${unstopped(name)} needs help with ${unstopped(need)}, and would like it ${when}.${budget ? ` Their budget is around ${unstopped(budget)}.` : ''}`,
        hello: 'Your spot is saved!',
    }),
};

// Web3Forms lists the fields in this order, each under its name. footnote: what the browser knows (deliver.js).
export const emailOf = (mode, answers, footnote) => {
    const { from, subject, says, hello } = EMAILS[mode](answers);
    const { name, when, email, whatsapp, note } = answers;
    const isUrgent = URGENT.includes(when);
    const reach = [email && `at ${email}`, whatsapp && `on WhatsApp at ${whatsapp}`].filter(Boolean).join(' or ');
    return {
        from_name: line(from),
        subject,
        'ALFRED says': `Mudit, ${isUrgent ? 'this one is in a hurry: ' : ''}${says} You can reach them ${reach}.${note ? ` They also added: “${note}”` : ''}`,
        ...(whatsapp && { 'Reply on WhatsApp': `https://wa.me/${whatsappDigits(whatsapp)}?text=${encodeURIComponent(`Hi ${name}, Mudit here. ${hello}`)}` }),
        ...(email && { email }), // also its Reply-To, so it has to be called this
        Footnote: footnote,
    };
};
