import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { CompanyLogo } from "@/features/jobs/company-logo";
import type { Project } from "@/features/prototype/model";
import { ProjectContribution, ProjectTags } from "./project-contribution";

/** Cards sent with an application, stacked, using the offer card anatomy. */
export function ApplicationProjects({ projects }: { projects: Project[] }) {
  return (
    <>
      <h3>Projekty z momentu aplikowania</h3>
      <ul className="pp-job-list">
        {projects.map((project, index) => (
          <li key={project.id}>
            <ProjectSummary project={project} position={`${index + 1} z ${projects.length}`} />
          </li>
        ))}
      </ul>
    </>
  );
}

function ProjectSummary({ project, position }: { project: Project; position: string }) {
  const [open, setOpen] = useState(false);
  const titleId = `sent-project-${project.id}`;
  const detailsId = `${titleId}-details`;
  const Chevron = open ? ChevronUp : ChevronDown;
  return (
    <article className="pp-job-card project-summary" aria-labelledby={titleId}>
      <CompanyLogo company={{ name: project.name, slug: `project-${project.id}` }} />
      <div className="pp-job-main">
        <p className="pp-job-topline">
          <span className="pp-job-category">Projekt {position}</span>
        </p>
        <h4 id={titleId} className="pp-job-title">
          {project.name}
        </h4>
        <ProjectTags project={project} />
        <p className="project-before">{project.before}</p>
      </div>
      <div className="pp-job-side">
        <div>
          <p className="pp-salary-tag project-fact">
            <strong>Rezultat:</strong> {project.result}
          </p>
          <p className="project-usage">
            <strong>Użycie:</strong> {project.usage}
          </p>
        </div>
        {open && (
          <div id={detailsId} className="project-card project-details">
            <ProjectContribution project={project} heading="h5" />
          </div>
        )}
        <button
          type="button"
          className="pp-detail-button"
          aria-expanded={open}
          aria-controls={open ? detailsId : undefined}
          onClick={() => setOpen(!open)}
        >
          {open ? "Ukryj zadania i role" : "Zadania i role"}
          <Chevron className="pp-icon" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
