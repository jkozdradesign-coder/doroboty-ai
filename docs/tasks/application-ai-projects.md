# Application: attach AI project cards

## Intent

A candidate attaches profile project cards to an application; the recruiter reads them in the application record.

## Route, families and consumers

- Candidate form: `/#/aplikuj/:slug`, a list with checkboxes and an expandable preview (mockup direction A, chosen by the user).
- Sent record: `/#/app/aplikacje/:id`, a "Projekty z AI" tab with offer-style cards stacked one under another (direction B layout). The recruiter and the candidate share this record.
- Families: C02 inputs, C07 noninteractive tags, C10 offer card anatomy (`pp-job-card`), C22 reading blocks.

## Acceptance criteria

- The section is optional and allows at most 3 projects; further checkboxes are disabled with an explanation.
- A saved draft keeps the selection. Changing the selection clears the consent.
- Sending copies the chosen cards into the application; later profile edits or removals do not change it.
- The model rejects more than 3 projects and projects the candidate does not own. Older saves load with none.
- Keyboard reachable; no horizontal overflow at 1280, 390 and 320px.

## Decisions

- This replaces the earlier decision in `candidate-ai-projects.md` that cards are not shown to employers.
- The empty state links to the profile and saves the draft first, so a typed answer is not lost.
- The record tab appears only when cards were attached.

## Evidence

- Typecheck, lint, 43 unit tests and the static build passed.
- 36 of 36 browser tests passed in installed Edge through a temporary config (Playwright Chromium is not installed), including selection, the limit, draft reload, widths 1280, 390 and 320px and Axe on both views.
- Screenshots were reviewed at 1280 and 390px.
- Not done: `./scripts/verify` as a whole, a screen reader pass, a comparison against the kit references, a separate review pass.
