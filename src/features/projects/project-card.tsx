import type { ReactNode, Ref } from "react";
import { ProjectContribution } from "./project-contribution";
import type { ProjectInput } from "./schema";

export function ProjectCard({
  project,
  headingRef,
  titleHidden = false,
  children,
}: {
  project: ProjectInput;
  headingRef?: Ref<HTMLHeadingElement>;
  titleHidden?: boolean;
  children?: ReactNode;
}) {
  return (
    <article className="project-card">
      {!titleHidden && (
        <h3 ref={headingRef} tabIndex={-1}>
          {project.name}
        </h3>
      )}
      <h4>Sytuacja przed zmianą</h4>
      <p>{project.before}</p>
      <ProjectContribution project={project} />
      <h4>Rezultat</h4>
      <p>{project.result}</p>
      <h4>Użycie</h4>
      <p>{project.usage}</p>
      {children}
    </article>
  );
}
