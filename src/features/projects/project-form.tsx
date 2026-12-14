import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { categoryLabels } from "@/features/jobs/presentation";
import {
  PROJECT_LIMITS,
  projectErrors,
  projectSchema,
  taskCategories,
  type ProjectInput,
  type TaskCategory,
} from "./schema";

// Row keys keep inputs and focus stable while earlier rows are removed.
type TaskRow = { key: number; description: string; category: TaskCategory | "" };
type RoleRow = { key: number; role: string; duties: string };

function ProjectField({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: (props: {
    id: string;
    "aria-invalid": true | undefined;
    "aria-describedby": string | undefined;
    "data-invalid": true | undefined;
  }) => ReactNode;
}) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {hint && (
        <p id={`${id}-hint`} className="project-hint">
          {hint}
        </p>
      )}
      {children({
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby":
          [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined,
        "data-invalid": error ? true : undefined,
      })}
      {error && (
        <p id={`${id}-error`} className="error-message">
          {error}
        </p>
      )}
    </div>
  );
}

export function ProjectForm({
  project,
  onSave,
  onCancel,
}: {
  project?: ProjectInput;
  onSave: (value: ProjectInput) => void;
  onCancel: () => void;
}) {
  const nextKey = useRef(0);
  const key = () => nextKey.current++;
  const [name, setName] = useState(project?.name ?? "");
  const [before, setBefore] = useState(project?.before ?? "");
  const [result, setResult] = useState(project?.result ?? "");
  const [usage, setUsage] = useState(project?.usage ?? "");
  const [tasks, setTasks] = useState<TaskRow[]>(() =>
    (project?.tasks ?? [{ description: "", category: "" as const }]).map((task, index) => ({
      ...task,
      key: -1 - index,
    })),
  );
  const [roles, setRoles] = useState<RoleRow[]>(() =>
    (project?.roles ?? [{ role: "", duties: "" }]).map((role, index) => ({
      ...role,
      key: -1 - index,
    })),
  );
  // Fields reported by the last submit; a message disappears as soon as its field is fixed.
  const [flagged, setFlagged] = useState<string[]>([]);
  const [attempt, setAttempt] = useState(0);
  const form = useRef<HTMLFormElement>(null);
  const focusId = useRef<string | null>("project-name");

  const parsed = projectSchema.safeParse({ name, before, tasks, roles, result, usage });
  const current = parsed.success ? {} : projectErrors(parsed.error);
  const errors: Record<string, string | undefined> = Object.fromEntries(
    flagged.filter((path) => path in current).map((path) => [path, current[path]]),
  );

  useEffect(() => {
    if (!focusId.current) return;
    document.getElementById(focusId.current)?.focus();
    focusId.current = null;
  });
  useEffect(() => {
    if (attempt) form.current?.querySelector<HTMLElement>("[data-invalid]")?.focus();
  }, [attempt]);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!parsed.success) {
      setFlagged(Object.keys(current));
      setAttempt((value) => value + 1);
      return;
    }
    onSave(parsed.data);
  }

  // Errors are keyed by row position, so they are stale once rows move.
  function removeTask(index: number) {
    const next = tasks.filter((_, i) => i !== index);
    setTasks(next);
    setFlagged([]);
    focusId.current = `project-task-${next[Math.min(index, next.length - 1)].key}`;
  }
  function removeRole(index: number) {
    const next = roles.filter((_, i) => i !== index);
    setRoles(next);
    setFlagged([]);
    focusId.current = `project-role-${next[Math.min(index, next.length - 1)].key}`;
  }
  const setTask = (index: number, change: Partial<TaskRow>) =>
    setTasks(tasks.map((task, i) => (i === index ? { ...task, ...change } : task)));
  const setRole = (index: number, change: Partial<RoleRow>) =>
    setRoles(roles.map((role, i) => (i === index ? { ...role, ...change } : role)));

  return (
    <form
      ref={form}
      noValidate
      onSubmit={submit}
      className="prototype-form project-form"
      aria-labelledby="project-form-title"
    >
      <h3 id="project-form-title">{project ? "Edytuj kartę produktu" : "Nowa karta produktu"}</h3>
      <p className="project-hint">Wszystkie pola są wymagane.</p>
      <ProjectField id="project-name" label="Nazwa projektu" error={errors.name}>
        {(field) => (
          <Input
            {...field}
            maxLength={PROJECT_LIMITS.name}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        )}
      </ProjectField>
      <ProjectField
        id="project-before"
        label="Opis projektu — sytuacja przed zmianą"
        error={errors.before}
      >
        {(field) => (
          <Textarea
            {...field}
            maxLength={PROJECT_LIMITS.before}
            value={before}
            onChange={(e) => setBefore(e.target.value)}
          />
        )}
      </ProjectField>

      <fieldset className="project-group">
        <legend>Zadania wykonane samodzielnie</legend>
        <p className="project-hint">
          Tylko to, co należało do Ciebie. Każde zadanie opisz jednym zdaniem i oznacz.
        </p>
        {tasks.map((task, index) => {
          const categoryError = errors[`tasks.${index}.category`];
          return (
            <div className="project-row" key={task.key}>
              <ProjectField
                id={`project-task-${task.key}`}
                label={`Zadanie ${index + 1}`}
                error={errors[`tasks.${index}.description`]}
              >
                {(field) => (
                  <Input
                    {...field}
                    maxLength={PROJECT_LIMITS.task}
                    value={task.description}
                    onChange={(e) => setTask(index, { description: e.target.value })}
                  />
                )}
              </ProjectField>
              <fieldset
                className="project-categories"
                aria-describedby={categoryError ? `project-category-${task.key}-error` : undefined}
              >
                <legend>Oznaczenie zadania {index + 1}</legend>
                <div>
                  {taskCategories.map((category) => (
                    <label key={category}>
                      <input
                        type="radio"
                        name={`project-category-${task.key}`}
                        checked={task.category === category}
                        data-invalid={categoryError ? true : undefined}
                        onChange={() => setTask(index, { category })}
                      />
                      {categoryLabels[category]}
                    </label>
                  ))}
                </div>
                {categoryError && (
                  <p id={`project-category-${task.key}-error`} className="error-message">
                    {categoryError}
                  </p>
                )}
              </fieldset>
              {tasks.length > 1 && (
                <Button type="button" variant="ghost" size="sm" onClick={() => removeTask(index)}>
                  <Trash2 aria-hidden="true" />
                  Usuń zadanie {index + 1}
                </Button>
              )}
            </div>
          );
        })}
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={tasks.length >= PROJECT_LIMITS.tasks}
          onClick={() => {
            const row = { key: key(), description: "", category: "" as const };
            setTasks([...tasks, row]);
            focusId.current = `project-task-${row.key}`;
          }}
        >
          <Plus aria-hidden="true" />
          Dodaj zadanie
        </Button>
      </fieldset>

      <fieldset className="project-group">
        <legend>Kto za co odpowiadał</legend>
        <p className="project-hint">
          Role w projekcie i ich zadania. Przy pracy w pojedynkę wpisz swoją rolę.
        </p>
        {roles.map((role, index) => (
          <div className="project-row" key={role.key}>
            <ProjectField
              id={`project-role-${role.key}`}
              label={`Rola ${index + 1}`}
              error={errors[`roles.${index}.role`]}
            >
              {(field) => (
                <Input
                  {...field}
                  maxLength={PROJECT_LIMITS.role}
                  value={role.role}
                  onChange={(e) => setRole(index, { role: e.target.value })}
                />
              )}
            </ProjectField>
            <ProjectField
              id={`project-duties-${role.key}`}
              label={`Zadania roli ${index + 1}`}
              error={errors[`roles.${index}.duties`]}
            >
              {(field) => (
                <Textarea
                  {...field}
                  maxLength={PROJECT_LIMITS.duties}
                  value={role.duties}
                  onChange={(e) => setRole(index, { duties: e.target.value })}
                />
              )}
            </ProjectField>
            {roles.length > 1 && (
              <Button type="button" variant="ghost" size="sm" onClick={() => removeRole(index)}>
                <Trash2 aria-hidden="true" />
                Usuń rolę {index + 1}
              </Button>
            )}
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={roles.length >= PROJECT_LIMITS.roles}
          onClick={() => {
            const row = { key: key(), role: "", duties: "" };
            setRoles([...roles, row]);
            focusId.current = `project-role-${row.key}`;
          }}
        >
          <Plus aria-hidden="true" />
          Dodaj rolę
        </Button>
      </fieldset>

      <ProjectField id="project-result" label="Rezultat" error={errors.result}>
        {(field) => (
          <Textarea
            {...field}
            maxLength={PROJECT_LIMITS.result}
            value={result}
            onChange={(e) => setResult(e.target.value)}
          />
        )}
      </ProjectField>
      <ProjectField
        id="project-usage"
        label="Użycie — czy ktoś korzystał z produktu?"
        hint="Kto i jak korzystał. Jeśli nikt, napisz to wprost."
        error={errors.usage}
      >
        {(field) => (
          <Textarea
            {...field}
            maxLength={PROJECT_LIMITS.usage}
            value={usage}
            onChange={(e) => setUsage(e.target.value)}
          />
        )}
      </ProjectField>
      {Object.keys(errors).length > 0 && (
        <p role="alert" className="error-message">
          Nie zapisano karty. Popraw zaznaczone pola.
        </p>
      )}
      <div className="project-actions">
        <Button type="submit">Zapisz kartę</Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Anuluj
        </Button>
      </div>
    </form>
  );
}
