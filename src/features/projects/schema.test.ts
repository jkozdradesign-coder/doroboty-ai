import { describe, expect, it } from "vitest";
import { initialState, stateSchema, transition } from "../prototype/model";
import { parseState, serializeState } from "../prototype/storage";
import {
  isOneSentence,
  projectErrors,
  projectSchema,
  PROJECT_LIMITS,
  type ProjectInput,
} from "./schema";

const card: ProjectInput = {
  name: "Asystent zgłoszeń",
  before: "Zgłoszenia trafiały do jednej skrzynki. Odpowiedź trwała dwa dni.",
  tasks: [{ description: "Zbudowałam klasyfikator zgłoszeń.", category: "build" }],
  roles: [{ role: "Kierownik projektu", duties: "Priorytety i kontakt z działem obsługi." }],
  result: "Odpowiedź w ciągu czterech godzin.",
  usage: "Korzystało z niego ośmiu konsultantów.",
};
const anna = () => transition(initialState(), { type: "select_person", id: "candidate-anna" });
const added = () =>
  transition(anna(), { type: "save_project", value: card }, undefined, "project-1");
const projectsOf = (state: ReturnType<typeof anna>) =>
  state.people.find((x) => x.id === "candidate-anna")!.projects;

describe("project card validation", () => {
  it("accepts a complete card and trims text", () => {
    expect(projectSchema.parse({ ...card, name: "  Asystent  " }).name).toBe("Asystent");
  });
  it("reports every missing field with a Polish message", () => {
    const parsed = projectSchema.safeParse({
      name: " ",
      before: "",
      tasks: [{ description: "", category: "" }],
      roles: [{ role: "", duties: "" }],
      result: "",
      usage: "",
    });
    expect(parsed.success).toBe(false);
    const errors = projectErrors(parsed.error!);
    expect(Object.keys(errors).sort()).toEqual([
      "before",
      "name",
      "result",
      "roles.0.duties",
      "roles.0.role",
      "tasks.0.category",
      "tasks.0.description",
      "usage",
    ]);
    expect(errors["tasks.0.category"]).toBe("Wybierz oznaczenie: Build, Apply albo Lead.");
  });
  it("requires at least one task and one role", () => {
    expect(projectSchema.safeParse({ ...card, tasks: [] }).success).toBe(false);
    expect(projectSchema.safeParse({ ...card, roles: [] }).success).toBe(false);
  });
  it.each([
    "Zbudowałem prototyp.",
    "Połączyłam narzędzia, np. Slacka i arkusz.",
    "Wdrożyłem model m.in. w dziale obsługi.",
    "Skróciłam czas z 2.5 dnia do 4 godzin!",
    "Zbudowałem integrację z Node.js i API",
  ])("treats %s as one sentence", (value) => {
    expect(isOneSentence(value)).toBe(true);
  });
  it.each([
    "Zbudowałem prototyp. Potem go wdrożyłem.",
    "Zbadałam potrzeby? Tak",
    "Zbudowałem prototyp\nWdrożyłem go",
  ])("rejects more than one sentence: %s", (value) => {
    expect(isOneSentence(value)).toBe(false);
  });
});

describe("project cards in the browser scenario", () => {
  it("adds, edits and removes a card of the selected candidate only", () => {
    let state = added();
    expect(projectsOf(state)).toEqual([{ ...card, id: "project-1" }]);
    expect(state.people.filter((x) => x.projects.length)).toHaveLength(1);
    state = transition(state, {
      type: "save_project",
      projectId: "project-1",
      value: { ...card, name: "Nowa nazwa" },
    });
    expect(projectsOf(state).map((x) => x.name)).toEqual(["Nowa nazwa"]);
    state = transition(state, { type: "remove_project", projectId: "project-1" });
    expect(projectsOf(state)).toEqual([]);
  });
  it("survives serialization", () => {
    expect(projectsOf(parseState(serializeState(added())))).toEqual([{ ...card, id: "project-1" }]);
  });
  it("loads a version 1 save made before project cards existed", () => {
    const legacy = JSON.parse(serializeState(anna())) as { people: { projects?: unknown }[] };
    for (const person of legacy.people) delete person.projects;
    expect(projectsOf(parseState(JSON.stringify(legacy)))).toEqual([]);
  });
  it("rejects employers, unknown cards, the limit and duplicate identifiers", () => {
    const employer = transition(initialState(), {
      type: "select_person",
      id: "employer-brightlabs",
    });
    expect(() => transition(employer, { type: "save_project", value: card })).toThrow("kandydata");
    expect(() => transition(anna(), { type: "remove_project", projectId: "missing" })).toThrow(
      "Nie znaleziono",
    );
    let state = anna();
    for (let i = 0; i < PROJECT_LIMITS.cards; i++)
      state = transition(state, { type: "save_project", value: card });
    expect(() => transition(state, { type: "save_project", value: card })).toThrow("najwyżej");
    const duplicated = added();
    projectsOf(duplicated).push({ ...card, id: "project-1" });
    expect(stateSchema.safeParse(duplicated).success).toBe(false);
  });
});
