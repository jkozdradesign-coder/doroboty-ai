import { useState } from "react";
import { Link } from "react-router";
import { Button, buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import type { Project } from "@/features/prototype/model";
import { ProjectCard } from "./project-card";
import { ProjectTags } from "./project-contribution";
import { PROJECT_LIMITS } from "./schema";

/** Application form section: choose which profile cards go to the employer. */
export function ProjectPicker({
  projects,
  selected,
  disabled,
  onChange,
  onLeave,
}: {
  projects: Project[];
  selected: string[];
  disabled: boolean;
  onChange: (ids: string[]) => void;
  /** Runs before navigating to the profile, so the draft is not lost. */
  onLeave: () => void;
}) {
  const [open, setOpen] = useState<string[]>([]);
  const full = selected.length >= PROJECT_LIMITS.attached;

  return (
    <section className="application-form-section" aria-labelledby="application-projects-title">
      <h3 id="application-projects-title">Projekty z AI</h3>
      <p id="application-projects-help" className="application-help">
        Opcjonalnie, najwyżej {PROJECT_LIMITS.attached}. Pracodawca zobaczy tylko wybrane.
      </p>
      {projects.length ? (
        <>
          <p role="status" className="application-help">
            Wybrane: {selected.length} z {PROJECT_LIMITS.attached}.
            {full && projects.length > selected.length && " Odznacz jeden, aby wybrać inny."}
          </p>
          <ul className="project-pick-list">
            {projects.map((project) => {
              const checked = selected.includes(project.id);
              const expanded = open.includes(project.id);
              const previewId = `project-preview-${project.id}`;
              return (
                <li key={project.id}>
                  <div className="project-pick-head">
                    <label className="application-consent">
                      <Checkbox
                        checked={checked}
                        disabled={disabled || (full && !checked)}
                        onCheckedChange={(value) =>
                          onChange(
                            value
                              ? [...selected, project.id]
                              : selected.filter((id) => id !== project.id),
                          )
                        }
                        aria-label={`Dołącz projekt: ${project.name}`}
                        aria-describedby="application-projects-help"
                      />
                      <span>
                        <strong>{project.name}</strong>
                        <ProjectTags project={project} />
                      </span>
                    </label>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-expanded={expanded}
                      aria-controls={expanded ? previewId : undefined}
                      aria-label={`Podgląd projektu: ${project.name}`}
                      onClick={() =>
                        setOpen(
                          expanded ? open.filter((id) => id !== project.id) : [...open, project.id],
                        )
                      }
                    >
                      {expanded ? "Zwiń" : "Podgląd"}
                    </Button>
                  </div>
                  {expanded && (
                    <div id={previewId} className="project-preview">
                      <ProjectCard project={project} titleHidden />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        <p className="project-empty">Nie masz jeszcze projektów w profilu.</p>
      )}
      <Link
        to="/app/profil"
        className={buttonVariants({ variant: "outline", className: "project-add" })}
        onClick={onLeave}
      >
        Zapisz szkic i przejdź do profilu
      </Link>
    </section>
  );
}
