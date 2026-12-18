# Build Steps — GoSCORP Bulgaria website

> Lives at `docs/BUILD_STEPS.md`. One step = one feature branch = one PR. Do not start a step until the previous one is merged and reviewed.

## How each step works

1. Create the branch (`git switch -c step-N-name`).
2. Open Copilot Chat in **Agent mode** and paste the step's prompt. Start a **new chat per step** and tell it: "Read `.github/copilot-instructions.md` and `docs/DECISIONS.md` first."
3. Run the verification commands yourself. Do not trust "it works" without them.
4. Push the branch. In Claude's project knowledge, press **Sync now** on the repo (select this branch), then ask for a review of the step. For diff-level review, paste the output of `git diff main...HEAD`.
5. Fix review findings, merge the PR to `main`, delete the branch.

If Copilot's free credits run out mid-step, finish by hand or wait for the monthly reset. Small steps keep that cheap.

---

## Step 0 — Accounts, repo and tooling (you, no Copilot)

1. Create the GitHub Organization (free), e.g. `goscorp-bulgaria`. Make at least two people **owners**.
2. Create a **private** repo (e.g. `goscorp-bulgaria-website`). Leave it empty: no README, no .gitignore.
3. Install Node LTS and Git. In VS Code install: Astro (`astro-build.astro-vscode`), YAML (Red Hat), Prettier, ESLint (optional). Sign in to GitHub Copilot.
4. Clone the repo. Create `docs/` and `.github/`, then copy in:
   - `DECISIONS.md` → `docs/DECISIONS.md`
   - `BUILD_STEPS.md` → `docs/BUILD_STEPS.md`
   - `GoSCORP_Bulgaria_Website_Brief.md` → `docs/GoSCORP_Bulgaria_Website_Brief.md`
   - `copilot-instructions.md` → `.github/copilot-instructions.md`
5. Commit and push these straight to `main` as the first commit.
6. Create a Netlify account by signing up with GitHub (no card). Do not connect the repo yet.

**Done when:** `main` contains only those four files and the clone opens cleanly in VS Code.

---

## Step 1 — Astro scaffold, content schemas, seed data

**Prompt:**

> Read `.github/copilot-instructions.md`, `docs/DECISIONS.md` and the brief in `docs/`. Scaffold an Astro project in the repo root (minimal template, TypeScript strict, static output). Then set up content collections with Zod schemas for: `evergreen` (org, eligibility, visa, cancellation policy), `editions` (one file per year), `team` (one file per year), `pastEditions` (schema only, no entries yet) and a `settings` file with `currentEdition`. The `editions` schema must include the `applicationData` block (`sheetId`, `relayEndpoint`, `accessList` of `{name, email, role}`, `dataRetentionNote`) as described in DECISIONS.md section 5. Seed the 2026 edition and team from the brief. Where DECISIONS.md section 8 lists a gap (dates, agenda, Co-Head name, ambiguous name/role pairings, "Boarding" fee line), use visible `TODO(confirm)` placeholders; do not guess. Use placeholder values (not real emails) for `accessList`. Add a small helper that returns the current edition and team from `settings`. Add `.env.example`. Do not build pages yet.

**Verify:** `npm install`, `npm run build`, `npx astro check` all pass. Deliberately break a field in the 2026 YAML and confirm the build **fails** with a clear schema error, then undo.

**Review focus:** no 2026 facts outside the data files, schemas match DECISIONS.md, placeholders are explicit.

---

## Step 2 — Layout and pages (neutral baseline)

**Prompt:**

> Read the instruction files first. Build a base layout and the pages from the sitemap in the brief: Home, About, Program, Team, Eligibility & Fees, Practical Guide, Apply (heading and eligibility/fee summary only for now, no form yet), Past Editions (index and `[year]` route, empty state), Contact. All edition facts must come from the current-edition helper, never hardcoded. Footer on every page links to Instagram `@goscorp_bulgaria`. Include per-page title and meta description and a default Open Graph image slot. Use neutral, minimal CSS only (no design system, no invented branding). Responsive, semantic HTML, accessible navigation. Render `TODO(confirm)` values visibly so gaps are obvious. No client-side JavaScript unless strictly needed.

**Verify:** build and `astro check` pass. Change `currentEdition` to a second dummy edition file and confirm every page updates with no template edits; remove the dummy afterwards. Check mobile width in browser dev tools.

**Then deploy (you):** in Netlify, "Add new site → Import from Git", choose the repo, build command `npm run build`, publish directory `dist`. Confirm the live `*.netlify.app` site renders.

---

## Step 3 — Apply page, Netlify Forms, Apps Script relay

**Prompt:**

> Read the instruction files first. On the Apply page, below the eligibility and fee summary, add the native application form as plain static HTML with `data-netlify="true"`, `name="apply"`, a honeypot field (`netlify-honeypot`), and labelled fields drawn from the brief's draft list (full name, email, phone, country of residence, date of birth, university, country of study, applicant type, year of study or graduation date, SCORP/human-rights experience (optional), motivation, visa requirement, dietary restrictions, emergency contact) plus required checkboxes for fee understood, cancellation policy read, eligibility met, and **consent to data processing** with a short privacy notice linking to a placeholder privacy section. Mark the field list as a draft to confirm with the organizing committee. Add a thank-you page. Then add `apps-script/relay.gs`: a `doPost(e)` that checks a shared secret (from Script Properties vs a `secret` query parameter), parses the Netlify webhook JSON, reads the submission from its `data` object, and appends one row to the active sheet (create the header row on first use). Also add `netlify/functions/apply-relay.mjs` as a Netlify Function that validates the webhook secret, forwards the JSON to the Apps Script Web App while following Google's response redirect, and only acknowledges success after Apps Script confirms it. Store the shared secret as `APPS_SCRIPT_SECRET` and the Apps Script `/exec` URL (without query parameters) as `APPS_SCRIPT_URL` in Netlify environment variables. Apps Script must use the Netlify submission ID to make retries idempotent. Add `apps-script/README.md` with the deployment steps (bind to the Sheet, set the secret, deploy as Web App: execute as me, access anyone) and configure the Netlify `apply` outgoing webhook to call `/.netlify/functions/apply-relay?secret=...`.

**Verify:** build and `astro check` pass. Unit tests confirm the Function follows Apps Script redirects and does not acknowledge upstream failures, and repeated delivery of the same Netlify submission ID creates only one Sheet row. After merging and deploying, configure the Netlify `apply` outgoing webhook to call the Function URL. Submit a clearly fake test application and confirm exactly one row appears in the Sheet. Delete the test data from both the Sheet and the Netlify Forms dashboard.

**Review focus:** no secret in the repo, honeypot present, consent checkbox, the Function only forwards to the configured Apps Script host, retries are idempotent, and neither component logs applicant data.

---

## Step 4 — Decap CMS config (local only)

**Prompt:**

> Read the instruction files first. Add Decap CMS at `/admin` (`public/admin/index.html` and `config.yml`) using the `github` backend with `repo`, `branch: main`, `base_url` and `auth_endpoint` as placeholders for now, and `local_backend: true` for development. Define collections that exactly mirror the Zod schemas: evergreen files, editions (folder collection, YAML), team (per year), the `settings` singleton with `currentEdition`, and an `admins` collection backed by `admins.yaml` (fields `email`, `name`, `role` with options `admin` and `editor`). Use clear labels and hints written for non-technical student leaders. Add `admins.yaml` with placeholder entries and make sure the Zod config validates it. Document in a short README section how to run `npx decap-server` locally.

**Verify:** run the site plus `npx decap-server`, open `/admin`, edit a 2026 field, confirm the YAML changes on disk and the build still passes. Confirm a deliberately invalid value is rejected by the build.

---

## Step 5 — Google-login OAuth proxy (SPIKE first)

**Your prerequisites (before prompting):**

1. Create the **machine-user** GitHub account (owned by the org) and add it as a collaborator on this repo only.
2. In the org settings (Personal access tokens), relax the fine-grained token maximum lifetime. Check that no limit is allowed; if not, use a classic token on the machine user instead.
3. As the machine user, create a **fine-grained PAT**: this repo only, contents read/write only, no expiry.
4. In Google Cloud Console create a project and an **OAuth client (Web)** with scopes `openid email`. Set the consent screen to **In production**. Note: if Google asks you to enable billing or add a card at any point, stop and tell Claude; that breaks a hard constraint.
5. Add Netlify env vars: `GITHUB_TOKEN`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `SESSION_SECRET`, `ROOT_ADMINS` (comma-separated emails), `SITE_URL`. Register the redirect URIs for both the Netlify site and `http://localhost:8888`.

**Prompt:**

> Read the instruction files first. Implement the Google-login OAuth proxy for Decap as Netlify Functions, following Decap's "External OAuth Clients" documentation for the `/auth` and `/callback` protocol (including the postMessage handshake). Flow: `/auth` creates a signed `state` and redirects to Google. `/callback` validates `state`, exchanges the code, verifies the ID token (`iss`, `aud`, `exp`, `email_verified`), checks the email against `admins.yaml` (bundled with the function via `included_files`) **or** the `ROOT_ADMINS` env var, and on success returns the `GITHUB_TOKEN` to Decap. On failure return a clear "not authorized" page. Never log tokens or emails beyond a minimal login audit line. Add `netlify.toml` redirects so `/api/auth` and `/api/callback` map to the functions, set `base_url` and `auth_endpoint` in `config.yml`, and remove `local_backend` for production use while keeping a documented way to use it locally. Add a short README with the env var table and how to test with `netlify dev`. Do not add dependencies unless unavoidable.

**Spike acceptance:** an allowlisted Google account can log in to `/admin` on the deploy preview, edit a field, and the commit lands on `main` authored by the machine user. A non-allowlisted account is refused. If Decap rejects the machine-user token, **stop and report**; do not switch to a different design without a decision.

---

## Step 6 — Session cookie and roles (future-proofing)

**Prompt:**

> Read the instruction files first. Extend the OAuth callback to also set a signed, HTTP-only, SameSite session cookie containing email and role (from `admins.yaml`, or `admin` for `ROOT_ADMINS`). Add a small shared helper (`netlify/functions/_lib/session.ts`) to verify the cookie and require a role, with unit tests. Do not build any new admin UI. Document in the README how a future function (for example applicant review) would use the helper. Make sure removing the last admin through the CMS cannot lock everyone out because `ROOT_ADMINS` always works.

**Verify:** tests pass, build passes, cookie flags confirmed in browser dev tools.

---

## Step 7 — Handoff documentation

**Prompt:**

> Read the instruction files first. Write, in plain language for non-technical student leaders: `docs/CONTENT_GUIDE.md` (how to log in at `/admin`, edit dates, team, fee, theme; what the red build error means and how to fix it), `docs/NEW_EDITION_CHECKLIST.md` (the annual ritual from DECISIONS.md section 7, including sharing the new Sheet with the `accessList`, redeploying the Apps Script Web App, updating the Netlify webhook field, creating the new edition file and switching `currentEdition`, and deciding what to do with the previous year's applicant data and recording it in `dataRetentionNote`), and `docs/KEEPER.md` (who the keepers are, what only they can do: Netlify and GitHub owners, `ROOT_ADMINS`, revoking and regenerating the token, relaxing/checking the org PAT policy). Do not include any secrets or real emails.

---

## Step 8 — Pre-launch pass

1. Resolve every `TODO(confirm)` with the organizing committee (DECISIONS.md section 8). Search the repo for `TODO(confirm)`.
2. Supply the real design direction and brand assets, then restyle in a separate step.
3. Confirm the privacy notice and consent wording with IFMSA/OC.
4. Add analytics (privacy-friendly, free, no card), an Open Graph image, and a sitemap.
5. Accessibility check (contrast on text over photos, keyboard navigation) and Lighthouse pass.
6. Replace placeholder emails with real ones in `admins.yaml` and the edition `accessList`, share the real Sheet, and run a full end-to-end test (apply → Sheet row, edit → deploy).
7. Decide the custom domain and Bulgarian-language scope.
