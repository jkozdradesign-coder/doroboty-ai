import { z } from "zod";

export const PROJECT_LIMITS = {
  cards: 20,
  attached: 3,
  name: 200,
  before: 4000,
  tasks: 20,
  task: 300,
  roles: 20,
  role: 200,
  duties: 1000,
  result: 4000,
  usage: 2000,
} as const;

export const taskCategories = ["build", "apply", "lead"] as const;
export type TaskCategory = (typeof taskCategories)[number];

// A full stop after these abbreviations does not end a sentence.
const abbreviations = /(?<!\p{L})(m\.in|np|itp|itd|tzw|tj|dot|ds|wg|ok|ul|dr|prof)\./giu;

export function isOneSentence(value: string) {
  const text = value.trim().replace(abbreviations, "$1");
  return !/[\r\n]/.test(text) && !/[.!?…]["”')\]]*\s+["„“(]*\p{Lu}/u.test(text);
}

const required = (message: string, max: number) =>
  z
    .string({ error: message })
    .trim()
    .min(1, message)
    .max(max, `Maksymalna długość: ${max} znaków.`);

const taskSchema = z.object({
  description: required("Opisz zadanie jednym zdaniem.", PROJECT_LIMITS.task).refine(
    isOneSentence,
    "Zadanie opisz jednym zdaniem.",
  ),
  category: z.enum(taskCategories, { error: "Wybierz oznaczenie: Build, Apply albo Lead." }),
});

const roleSchema = z.object({
  role: required("Podaj nazwę roli.", PROJECT_LIMITS.role),
  duties: required("Opisz, za co odpowiadała ta rola.", PROJECT_LIMITS.duties),
});

export const projectSchema = z.object({
  name: required("Podaj nazwę projektu.", PROJECT_LIMITS.name),
  before: required("Opisz sytuację przed zmianą.", PROJECT_LIMITS.before),
  tasks: z
    .array(taskSchema)
    .min(1, "Dodaj co najmniej jedno zadanie.")
    .max(PROJECT_LIMITS.tasks, `Maksymalna liczba zadań: ${PROJECT_LIMITS.tasks}.`),
  roles: z
    .array(roleSchema)
    .min(1, "Dodaj co najmniej jedną rolę.")
    .max(PROJECT_LIMITS.roles, `Maksymalna liczba ról: ${PROJECT_LIMITS.roles}.`),
  result: required("Opisz rezultat.", PROJECT_LIMITS.result),
  usage: required("Napisz, czy ktoś korzystał z produktu.", PROJECT_LIMITS.usage),
});

export type ProjectInput = z.infer<typeof projectSchema>;

/** First message for every invalid field, keyed by its dotted path. */
export function projectErrors(error: z.ZodError) {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) errors[issue.path.join(".")] ??= issue.message;
  return errors;
}
