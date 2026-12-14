import { categoryLabels } from "@/features/jobs/presentation";
import { taskCategories, type ProjectInput } from "./schema";

/** Who did what: the author's own tasks and the roles around them. */
export function ProjectContribution({
  project,
  heading: Heading = "h4",
}: {
  project: ProjectInput;
  heading?: "h4" | "h5";
}) {
  return (
    <>
      <Heading>Zadania wykonane samodzielnie</Heading>
      <ul className="project-tasks">
        {project.tasks.map((task, index) => (
          <li key={index}>
            <span className="project-tag">{categoryLabels[task.category]}</span>
            <span>{task.description}</span>
          </li>
        ))}
      </ul>
      <Heading>Kto za co odpowiadał</Heading>
      <dl className="project-roles">
        {project.roles.map((role, index) => (
          <div key={index}>
            <dt>{role.role}</dt>
            <dd>{role.duties}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

/** Build / Apply / Lead task counts, in the offer card tag style. */
export function ProjectTags({ project }: { project: ProjectInput }) {
  return (
    <span className="pp-job-tags">
      {taskCategories.map((category) => {
        const count = project.tasks.filter((task) => task.category === category).length;
        return count ? (
          <span key={category}>
            {categoryLabels[category]} · {count}
          </span>
        ) : null;
      })}
    </span>
  );
}
