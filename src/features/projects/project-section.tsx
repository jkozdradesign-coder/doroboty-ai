import { useEffect, useRef, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Project } from "@/features/prototype/model";
import { usePrototype } from "@/features/prototype/store";
import { ProjectCard } from "./project-card";
import { ProjectForm } from "./project-form";
import { PROJECT_LIMITS, type ProjectInput } from "./schema";

const NEW = "new";

export function ProjectSection({
  projects,
  readOnly = false,
}: {
  projects: Project[];
  readOnly?: boolean;
}) {
  const { run } = usePrototype();
  // Id of the card being edited, "new" for the add form.
  const [editing, setEditing] = useState<string | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const targets = useRef(new Map<string, HTMLElement>());
  const focusTarget = useRef<string | null>(null);
  const target = (name: string) => (element: HTMLElement | null) => {
    if (element) targets.current.set(name, element);
    else targets.current.delete(name);
  };

  useEffect(() => {
    if (!focusTarget.current) return;
    targets.current.get(focusTarget.current)?.focus();
    focusTarget.current = null;
  });

  function save(value: ProjectInput) {
    const projectId = editing === NEW ? undefined : (editing ?? undefined);
    if (!run({ type: "save_project", projectId, value })) return;
    // A new card is appended, so its position is the previous count.
    const index = projectId ? projects.findIndex((x) => x.id === projectId) : projects.length;
    focusTarget.current = `heading-${index}`;
    setMessage("Karta produktu została zapisana.");
    setEditing(null);
  }
  function cancel() {
    focusTarget.current = editing === NEW ? "add" : `edit-${editing}`;
    setEditing(null);
  }
  function remove(index: number) {
    if (!run({ type: "remove_project", projectId: projects[index].id })) return;
    const left = projects.length - 1;
    focusTarget.current = left ? `heading-${Math.min(index, left - 1)}` : "add";
    setRemoving(null);
    setMessage("Karta produktu została usunięta.");
  }

  return (
    <section className="prototype-panel project-section mt-6" aria-labelledby="projects-title">
      <h2 id="projects-title">Projekty z AI</h2>
      {!readOnly && (
        <p className="project-hint">
          Pokaż, przy jakich produktach z AI masz swój udział i co dokładnie należało do Ciebie.
        </p>
      )}
      {!projects.length && editing !== NEW && (
        <p className="project-empty">
          {readOnly ? "Brak kart produktu." : "Nie masz jeszcze żadnej karty produktu."}
        </p>
      )}
      {projects.map((project, index) =>
        editing === project.id ? (
          <div className="project-card" key={project.id}>
            <ProjectForm project={project} onSave={save} onCancel={cancel} />
          </div>
        ) : (
          <ProjectCard key={project.id} project={project} headingRef={target(`heading-${index}`)}>
            {!readOnly && editing === null && (
              <div className="project-actions">
                {removing === project.id ? (
                  <>
                    <p>Czy na pewno chcesz usunąć kartę „{project.name}”?</p>
                    <Button
                      ref={target("confirm")}
                      variant="destructive"
                      onClick={() => remove(index)}
                    >
                      Potwierdź usunięcie
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        focusTarget.current = `remove-${project.id}`;
                        setRemoving(null);
                      }}
                    >
                      Anuluj
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      ref={target(`edit-${project.id}`)}
                      variant="outline"
                      size="sm"
                      aria-label={`Edytuj kartę: ${project.name}`}
                      onClick={() => {
                        setMessage("");
                        setRemoving(null);
                        setEditing(project.id);
                      }}
                    >
                      Edytuj
                    </Button>
                    <Button
                      ref={target(`remove-${project.id}`)}
                      variant="ghost"
                      size="sm"
                      aria-label={`Usuń kartę: ${project.name}`}
                      onClick={() => {
                        setMessage("");
                        focusTarget.current = "confirm";
                        setRemoving(project.id);
                      }}
                    >
                      Usuń
                    </Button>
                  </>
                )}
              </div>
            )}
          </ProjectCard>
        ),
      )}
      {editing === NEW && (
        <div className="project-card">
          <ProjectForm onSave={save} onCancel={cancel} />
        </div>
      )}
      {!readOnly && editing === null && (
        <Button
          ref={target("add")}
          variant="outline"
          className="project-add"
          disabled={projects.length >= PROJECT_LIMITS.cards}
          onClick={() => {
            setMessage("");
            setRemoving(null);
            setEditing(NEW);
          }}
        >
          <Plus aria-hidden="true" />
          Dodaj kartę produktu
        </Button>
      )}
      <p role="status" className="project-status">
        {message}
      </p>
    </section>
  );
}
