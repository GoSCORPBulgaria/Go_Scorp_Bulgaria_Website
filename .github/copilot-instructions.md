# Copilot instructions — GoSCORP Bulgaria website

Read `docs/DECISIONS.md` before making any change. It is the source of truth for architecture. If a task needs a decision that is not recorded there, **stop and ask** instead of choosing yourself.

## Stack and hard rules

- Astro with **static output only**. Do not add an SSR adapter or server runtime to pages.
- Content lives in Astro Content Collections (YAML/Markdown) validated with Zod. Put the collection config where the installed Astro version's docs say it belongs (check the docs; do not assume the older `src/content/config.ts` path).
- **Never hardcode edition facts** (year, dates, cities, fee, team, theme, agenda, application link) in pages or components. Read them from the current edition via `settings.yaml → currentEdition`.
- **No secrets in the repo.** Tokens, client secrets and the Apps Script secret go in Netlify environment variables. Provide `.env.example` with names only.
- **No third-party auth or credential brokers.** No DecapBridge, no Netlify Identity (deprecated).
- Keep dependencies minimal. Prefer Astro built-ins (`astro:content`, `astro:assets`) over extra packages. Justify any new dependency in the PR description.
- TypeScript strict. Netlify Functions go in `netlify/functions/`.

## Content integrity

- Do not invent names, roles, dates, prices or agenda items. Where `docs/DECISIONS.md` section 8 lists a gap, use an explicit `TODO(confirm)` placeholder and keep it visible in the data, not buried in a template.
- Edition data and evergreen data are separate collections. A new edition must be addable by creating one new data file plus changing `currentEdition`.

## Quality bar for every change

- `npm run build` and `npx astro check` must pass before you call work done. Report the result.
- Semantic HTML, alt text on every image, labelled form fields, visible focus states.
- Responsive and mobile-first. Use neutral, minimal styling until the project owner supplies a design direction. Do not invent a visual identity.
- Optimise images with `astro:assets`. Do not commit large originals.

## Working style

- Work on one step at a time from `docs/BUILD_STEPS.md`, on its own feature branch. Do not start the next step.
- Make small commits with clear messages. Summarise what changed, what you verified, and what you were unsure about.
- When unsure whether something is a decision or a detail, say so and ask.
- Never log or print tokens, secrets or applicant data.
