import Link from 'next/link';
import SectionHeading from "../../components/SectionHeading/SectionHeading";
import FolderScene from "../../components/Folder/Folder";
import './WorksSection.css';

// Client work as folders (design.md §18.1), drawn like the project folders. Plain words: clients read this.
// A folder opens its case-study page, /works/<id>.

const WorkFolder = ({ project }) => {
    const { id, name, status, hero_image, project_logo, phases, kpi_wins } = project;
    const hasProposal = phases.some((phase) => phase.proposal?.url);
    const ongoing = phases.some((phase) => phase.status === 'ACTIVE');
    const statusWord = status === 'LIVE' ? 'Live' : status.charAt(0) + status.slice(1).toLowerCase();
    const caption = phases.length ? `${statusWord} · ${phases.length} ${phases.length === 1 ? 'phase' : 'phases'}` : statusWord;

    return (
        <Link href={`/works/${id}`} className="project-folder" aria-label={`${name}: read the case study`}>
            <FolderScene
                papers={['Case study', hasProposal ? 'Proposal' : kpi_wins.length ? 'Results' : null]}
                image={hero_image}
                stackLabel="Case study"
                stack={name}
                icon={project_logo}
                name={name}
                caption={caption}
                // Green while the work is still going on (e.g. a care retainer); amber while it's being built
                status={ongoing ? 'active' : status === 'LIVE' ? 'recent' : 'building'}
                statusTitle={ongoing ? 'Still working together' : undefined}
                // Client work is shared with care (proposals are published redacted), so the folder looks like a confidential file
                stamp="Confidential"
                redacted
            />
        </Link>
    );
};

const WorksSection = ({ projects }) => {
    if (!projects || projects.length === 0) {
        return null;
    }

    return (
        <div id="works-section">
            <div className="works-column">
                <SectionHeading section_name="WORKS" />
            </div>
            <div className="works-grid">
                {projects.map((project) => <WorkFolder key={project.id} project={project} />)}
            </div>
        </div>
    );
};

export default WorksSection;
