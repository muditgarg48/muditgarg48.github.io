import React from 'react';
import './SectionHeading.css';

function SectionHeading({section_name}) {
  const slug = section_name.toLowerCase().trim().replace(/\s+/g, '-');

  return (
    <div className="section-heading" data-path={`~/mudit/${slug}`}>
      <span className="section-path" aria-hidden="true">
        ~/mudit/<span className="section-path-leaf">{slug}</span>
      </span>
      <h2 id="heading">
          {section_name}
      </h2>
    </div>
  )
}

export default SectionHeading;
