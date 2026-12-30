import { Fragment } from 'react';

const Choices = ({ name, options, ...field }) => (
    <span className="dibs-options" role="radiogroup" {...field}>
        {options.map((option, i) => (
            <Fragment key={option}>
                {i > 0 && ' '}
                <label>
                    <input type="radio" name={name} value={option} />
                    {option}
                </label>
            </Fragment>
        ))}
    </span>
);

// Not a textarea: that's a box, and its second line would start under the box instead of under the paragraph
const WrappingText = ({ name, hint, multiline, ...field }) => {
    // Browsers leave a line break behind in an emptied one, which would hide the hint
    const clearIfEmpty = ({ currentTarget }) => {
        if (!currentTarget.innerText.trim()) currentTarget.textContent = '';
    };
    const submitOnEnter = (event) => {
        if (event.key !== 'Enter' || multiline || event.nativeEvent.isComposing) return;
        event.preventDefault();
        event.currentTarget.closest('form').requestSubmit();
    };
    return (
        <span
            className="dibs-field"
            contentEditable="plaintext-only"
            role="textbox"
            tabIndex={0}
            data-name={name}
            data-hint={hint}
            aria-placeholder={hint}
            aria-multiline={Boolean(multiline)}
            onInput={clearIfEmpty}
            onKeyDown={submitOnEnter}
            {...field}
        />
    );
};

const Field = ({ name, label, hint, options, multiline, type, autoComplete, required, isWrong }) => {
    const aria = { 'aria-label': label, 'aria-invalid': isWrong || undefined, 'aria-required': required };
    if (options) return <Choices name={name} options={options} {...aria} />;
    if (type || autoComplete) {
        return <input className="dibs-field" type={type ?? 'text'} name={name} size={hint.length} placeholder={hint} autoComplete={autoComplete} {...aria} />;
    }
    return <WrappingText name={name} hint={hint} multiline={multiline} {...aria} />;
};

const Blank = ({ or, before, after, aside, ...field }) => (
    <span className={field.name === 'note' ? 'dibs-ps' : undefined}>
        {or}{before}
        {field.name && <Field {...field} />}
        {after}
        {aside && <span className="dibs-aside">{aside}</span>}
    </span>
);

export default Blank;

const fieldNamed = (form, name) => form.querySelector(`[name="${name}"], [data-name="${name}"]`);

export const focusBlank = (form, name) => fieldNamed(form, name).focus();

export const answersIn = (form) => {
    const answers = Object.fromEntries(new FormData(form));
    form.querySelectorAll('[data-name]').forEach((el) => { answers[el.dataset.name] = el.innerText; });
    return Object.fromEntries(Object.entries(answers).map(([name, answer]) => [name, answer.trim()]));
};
