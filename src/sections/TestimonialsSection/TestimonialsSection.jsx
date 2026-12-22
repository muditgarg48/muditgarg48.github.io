import SectionHeading from "../../components/SectionHeading/SectionHeading";
import TestimonialNotes from '../../components/TestimonialNotes/TestimonialNotes';
import './TestimonialsSection.css';

// Testimonials as notes pinned to the desk (design.md §18.4).
// A note's `project_ref` names what it's about: a work (home page passes `works`: link to its case study, its logo)
// or else an employer in `experience` (its logo). Either logo is stamped on the note, by the signature.

const byRef = (ref) => {
    const key = ref?.trim().toLowerCase();
    return (item) => Boolean(key) && (item.id === key || item.name?.trim().toLowerCase() === key);
};

// caseStudy: on a work's case-study page, the work every note is about (its logo, no link to the page you're on);
// base: the heading's folder there
const TestimonialsSection = ({ testimonials, works, experience, caseStudy, base }) => {
    const notes = (testimonials ?? []).filter((t) => t.quote?.trim()).map((t, i) => {
        const work = caseStudy ?? works?.find(byRef(t.project_ref));
        return {
            key: `${i}-${t.name}`,
            quote: t.quote,
            name: t.name,
            role: [t.designation, t.business].filter(Boolean).join(' · '),
            avatar: t.avatar,
            date: t.date,
            logo: work?.project_logo || experience?.find(byRef(t.project_ref))?.logo,
            links: work && !caseStudy ? [{ href: `/works/${work.id}`, label: `Read the ${work.name} case study` }] : [],
            // a shared note links to its case study (the home page opens in either mode, so it can't point at the note)
            path: work ? `/works/${work.id}/` : '/',
        };
    });

    if (notes.length === 0) return null;

    return (
        <section id="testimonials-section" aria-label="What clients say">
            <div className="testimonials-column">
                <SectionHeading section_name="TESTIMONIALS" base={base} />
                <TestimonialNotes notes={notes} />
            </div>
        </section>
    );
};

export default TestimonialsSection;
