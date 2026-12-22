import React from 'react';
import './SectionHeading.css';

// base: the folder the section sits in (a case-study page's sections live in ~/mudit/works/<id>)
function SectionHeading({section_name, base = '~/mudit'}) {
  const slug = section_name.toLowerCase().trim().replace(/\s+/g, '-');

  return (
    <div className="section-heading" data-path={`${base}/${slug}`}>
      <span className="section-path" aria-hidden="true">
        {base}/<span className="section-path-leaf">{slug}</span>
      </span>
      <h2 id="heading">
          {section_name}
      </h2>
    </div>
  )
}

export default SectionHeading;
