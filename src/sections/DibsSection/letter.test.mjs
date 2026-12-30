// node --test src/sections/DibsSection/letter.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { emailOf, problemWith, whatsappDigits } from './letter.js';

const BLANKS = [
    { name: 'need', label: 'Need', required: true },
    { name: 'email', label: 'Email', either: true },
    { name: 'whatsapp', label: 'WhatsApp', either: true },
];

test('a WhatsApp number needs its country code', () => {
    assert.equal(whatsappDigits('+91 (98765) 432-10'), '919876543210');
    assert.equal(whatsappDigits('00353 87 123 4567'), '353871234567');
    for (const bad of ['98765 43210', '+0 123 456 789', '+91', '+91 call me', '']) assert.equal(whatsappDigits(bad), '');
});

test('either contact is enough, but one is needed and both must be right', () => {
    assert.equal(problemWith(BLANKS, { need: 'x' }).name, 'email');
    assert.equal(problemWith(BLANKS, { need: 'x', email: 'a@b.co' }), null);
    assert.equal(problemWith(BLANKS, { need: 'x', whatsapp: '+919876543210' }), null);
    assert.equal(problemWith(BLANKS, { need: 'x', email: 'a@b.co', whatsapp: '98765 43210' }).name, 'whatsapp');
    assert.equal(problemWith(BLANKS, { need: 'x', email: 'nope', whatsapp: '+919876543210' }).name, 'email');
    assert.equal(problemWith(BLANKS, { email: 'a@b.co' }).name, 'need');
});

test("a recruiter's email, urgent, with everything filled in", () => {
    const answers = { name: 'Jane', company: 'Acme', role: 'Engineer', when: 'right now', email: 'a@b.co', whatsapp: '+91 98765 43210', note: 'Hello!' };
    assert.deepEqual(emailOf('recruiter', answers, 'Sent now.'), {
        from_name: 'Jane (Acme)',
        subject: 'Jane from Acme wants you as Engineer, right now',
        'ALFRED says': 'Mudit, this one is in a hurry: Jane from Acme would love to have you as their Engineer, starting right now. You can reach them at a@b.co or on WhatsApp at +91 98765 43210. They also added: “Hello!”',
        'Reply on WhatsApp': 'https://wa.me/919876543210?text=Hi%20Jane%2C%20Mudit%20here.%20Thanks%20for%20calling%20dibs!',
        email: 'a@b.co',
        Footnote: 'Sent now.',
    });
});

test("a client's email, not urgent, with only an email address and a long need", () => {
    const need = 'a website for my bakery,\nwith online orders and a page for each of our shops.';
    const email = emailOf('freelance', { name: 'Jane', need, when: 'this month', budget: '500 euro.', email: 'a@b.co', whatsapp: '' }, 'Sent now.');
    assert.equal(email.subject, 'Jane needs help with a website for my bakery, with online orders and a page for…, this month');
    assert.equal(email['ALFRED says'], 'Mudit, Jane needs help with a website for my bakery,\nwith online orders and a page for each of our shops, and would like it this month. Their budget is around 500 euro. You can reach them at a@b.co.');
    assert.equal('Reply on WhatsApp' in email, false);
});
