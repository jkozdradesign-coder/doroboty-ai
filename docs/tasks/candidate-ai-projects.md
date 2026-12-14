# Candidate profile: AI project cards

## Intent

Let a candidate describe products they worked on with AI, separating their own work from the team's.

## Route, families and consumers

- Routes: `/#/app/profil` (add, edit, remove) and `/#/app/profil/podglad` (read only).
- Families: C01 actions, C02 inputs, C05 selected-ink treatment for the Build/Apply/Lead radios, C07 noninteractive tags, C22 reading blocks. The kit has no repeatable-field form or project card, so this is a documented host composition inside the existing `prototype-panel` and `prototype-form` recipes.
- Data: `person.projects` in the version-1 browser state. Older saves and imports default to an empty list.

## Acceptance criteria

- The "Projekty z AI" section adds a product card with: project name; description of the situation before the change; the author's own tasks, each one sentence and marked Build, Apply or Lead; roles and their duties without categories; result; usage.
- A saved card is visible, survives reload, and can be edited or removed with confirmation.
- A shared Zod schema validates the form and the stored state, with Polish field errors.
- Keyboard: every control is reachable; focus moves to the first invalid field, to the saved card, and to a logical successor after cancel or removal.
- No horizontal overflow at 1280, 390 and 320px.

## Decisions

- "One sentence" is a heuristic: one line, and no sentence-ending punctuation followed by a capital letter (common Polish abbreviations are ignored).
- At least one own task and one role are required.
- Usage is free text, so "nobody used it" can be stated plainly.
- Cards are not copied into application snapshots and are not shown to the employer.
- The open form is not autosaved, matching the profile form.

## Evidence

Run on Windows with portable Node 24.24.0 on 2026-12-14.

- `npm test`: 42 passed. `npm run lint` and `npm run build`: passed.
- Browser journeys in the installed Microsoft Edge (temporary config, not committed): 35 passed, including the new project card journey (keyboard, validation focus, reload, preview, edit, removal, overflow at 1280/390/320px, Axe on the section). Screenshots were inspected by eye; one stale-error defect was found, fixed and covered.
- `npm run design-system:check` and `./scripts/verify` up to and including the build: passed on a temporary LF copy. In the working tree both fail before these changes matter, because Git checked files out with CRLF (`core.autocrlf=true`).
- Not run: the final `test:e2e` step with Playwright's own Chromium, which is not installed. No comparison against the kit reference pages, no screen reader check, no human testing.
- No separate reviewer: the diff was reviewed by the implementing session.
