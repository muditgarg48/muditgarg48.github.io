import dynamic from 'next/dynamic';
import './SkillsSection.css';

import SectionHeading from "../../components/SectionHeading/SectionHeading";

// WebGL graph: client-only, and kept out of the main bundle.
const SkillGraph = dynamic(() => import("../../components/SkillGraph/SkillGraph"), { ssr: false });

const SkillsSection = ({ skills }) => (
    <div id="skills-section">
        <div id="skills-section-content">
            <SectionHeading section_name="SKILL GRAPH" />
            <SkillGraph graph={skills} />
        </div>
    </div>
);

export default SkillsSection;
